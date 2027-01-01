import {farmhouseCapacity} from './farmhouse';
import {citizenFamiliarHelp} from './familiar-help';
import {prepareFirstMeal} from './starting-meal';
import {cookhouseActiveAt,recordHospitality,recordHospitalityMeal} from './hospitality-finance';
import {supplyBreadMeals} from './breadworks';
import {farmhousePreferred,farmhousePoint,advanceWheatWork,farmhouseReady,kitchenIngredient,consumeKitchenIngredients,wheatFieldView} from './farmhouse';
import {townUpgradeComplete} from './town-upgrades-model';
import {improvementWorkRate} from './citizen-improvements';
import {citizenWorkMagic} from './citizen-awakening';
import {foodStorageCapacity} from './food-storage-model';
import {citizenHouseComplete} from './citizen-housing-model';
import {specialistHarvestWanted} from './kingdom-enterprise-model';
import {residentTavernSeat} from './island-social';
import {residentJobPerks} from './resident-job-skills';
import {discoveredDeposit,recordExtraction} from './island-deposits';
import {resourceHarvest} from './island-resources';
import {residentRestRate,residentOnDuty} from './resident-schedules';
import {residentWorkBonus} from './resident-profiles';
import {residentPresent} from './kingdom';
import {personalIslandRegion} from './personal-island';
import {cottageBuilt,islandDevelopment,type IslandDevelopment} from './island-development';
import {projectComplete,islandProjectEntrance,hasIslandBuilding} from './island-planning';
export const mealInterval=300000,mealBreakDuration=30000;
export function foodWorkPoint(d:IslandDevelopment,job:'farmer'|'cook'){
 if(job==='farmer'&&farmhousePreferred(d))return farmhousePoint(d);const id=job==='farmer'?'vegetable-patch':'kitchen',p=d.projects.find(p=>p.id===id&&projectComplete(p));if(!p)return;
 const q=islandProjectEntrance(p),r=p.rotation*Math.PI/2;return {x:q.x+Math.cos(r)*2-(job==='cook'?Math.sin(r)*1.5:0),z:q.z+Math.sin(r)*2+(job==='cook'?Math.cos(r)*1.5:0),id};
}
export function kitchenSite(d:IslandDevelopment){return d.projects.find(p=>p.id==='kitchen'&&projectComplete(p))??d.projects.find(p=>p.id==='bakery'&&projectComplete(p));}
/** Shared break seats stay outside the kitchen collision footprint. */
export function mealSeat(d:IslandDevelopment,i:number){const social=residentTavernSeat(d,i);if(social)return social;const p=kitchenSite(d);if(!p)return;const q=islandProjectEntrance(p),r=p.rotation*Math.PI/2,t=i<3?(i-1)*1.8:(i-3-2)*1.4,offset=i<3?2.5:5;return {x:q.x+Math.cos(r)*t-Math.sin(r)*offset,z:q.z+Math.sin(r)*t+Math.cos(r)*offset,heading:-p.rotation*90+(i<3?0:180)};}
export function residentMealBreak(d:IslandDevelopment,i:number,now:number){const w=d.residents[i];return !!kitchenSite(d)&&w.mealAt>0&&now>=w.mealAt&&now<w.mealAt+mealBreakDuration;}
/** Advance needs on the same chronological clock as production, including resting residents. */
export function advanceResidentFood(d:IslandDevelopment,i:number,at:number){
 const kitchen=kitchenSite(d);if(!kitchen||!residentPresent(d,i))return false;const w=d.residents[i],origin=kitchen.builtAt;
 // Hunger starts when food service opens, never retroactively while it was
 // being built. A later resident likewise owes no meals before moving in.
 w.foodAt=Math.max(w.foodAt,origin,d.cottages[i].builtAt,w.migration==='arriving'?w.migrationAt:0);
 const due=origin+Math.floor((at-origin)/mealInterval)*mealInterval;
 if(due<=w.foodAt||due<=origin)return false;
 if(w.fedUntil>due){w.foodAt=due;recordHospitalityMeal(d,due,true);return true;}
 const missed=Math.floor((due-w.foodAt)/mealInterval)||1;w.foodAt=due;w.hunger=Math.max(0,w.hunger-20*missed);w.mealAt=due;
 supplyBreadMeals(d,1);if(d.meals>0){d.meals--;w.hunger=Math.min(100,w.hunger+60);w.fedUntil=due+mealInterval;}recordHospitalityMeal(d,due,w.fedUntil>due);return true;
}
export function residentWorkRate(d:IslandDevelopment,i:number,at:number){const w=d.residents[i],base=!kitchenSite(d)?1:w.fedUntil>at?1.1:w.hunger<=20?.75:1;return improvementWorkRate(d,w.job)*citizenWorkMagic(w.citizen?.life,w.job,at)*residentRestRate(d,i)*base*(w.goods.blacksmith>=3?1.15:w.goods.blacksmith>=2?1.1:w.goods.blacksmith?1.05:1)*(1+residentWorkBonus(d,i)/100);}
export function foodCondition(d:IslandDevelopment,i:number,now=Date.now()){const w=d.residents[i];if(!kitchenSite(d))return 'Food needs begin when your Kitchen is complete';return 'Hunger '+w.hunger+'/100 · '+(residentMealBreak(d,i,now)?'Meal break':w.fedUntil>now?'Well fed · +10% work':w.hunger<=20?'Hungry · 75% work speed':'Normal work speed');}
export function advanceFoodWork(d:IslandDevelopment,i:number,at=Date.now()){const w=d.residents[i],job=w.job;if(job!=='farmer'&&job!=='cook')return false;const id=job==='farmer'?'vegetable-patch':'kitchen';if(!hasIslandBuilding(d,id)&&!discoveredDeposit(d,job)&&!(job==='farmer'&&farmhouseReady(d))||!residentOnDuty(d,i,at))return false;
 if(job==='farmer'){if(farmhousePreferred(d)){const before=d.survey.grain,worked=advanceWheatWork(d,at);if(d.survey.grain>before){const point=foodWorkPoint(d,'farmer')??{x:0,z:700},extra=citizenFamiliarHelp(w.citizen?.life,'stag','harvest','grain:'+d.farmhouse!.harvestAt,at,farmhouseCapacity(d)-d.survey.grain,point);d.survey.grain+=extra;d.farmhouse!.harvestAmount+=extra;}return worked;}if(!hasIslandBuilding(d,'vegetable-patch')&&!discoveredDeposit(d,'farmer'))return false;if(d.vegetables>=vegetableCapacity(d)&&!(discoveredDeposit(d,'farmer')?.special&&specialistHarvestWanted(d,'grain',at)))return false;if(++d.cropGrowth>=3){d.cropGrowth=0;const amount=Math.max(0,Math.min(vegetableCapacity(d)-d.vegetables,resourceHarvest(d.resources,'fertility',3)));d.vegetables+=amount;d.cropHarvestAt=at;d.cropHarvestAmount=amount;const help=citizenFamiliarHelp(w.citizen?.life,'stag','harvest','crop:'+at,at,vegetableCapacity(d)-d.vegetables,foodWorkPoint(d,'farmer')??{x:0,z:700});d.vegetables+=help;d.cropHarvestAmount+=help;const deposit=discoveredDeposit(d,'farmer'),grain=deposit?.special?Math.max(1,Math.floor(resourceHarvest(d.resources,'fertility',3)/2)):0;d.survey.grain=Math.min(4294967295,d.survey.grain+grain);if(deposit)recordExtraction(d,'soil',w.id,at,'+'+amount+' vegetables'+(grain?' / +'+grain+' meadow grain':''));}}
 else {if((d.meals>=mealCapacity(d)||!kitchenIngredient(d))&&prepareFirstMeal(d,w.id,at,'pantry'))return true;
 if(d.meals>=mealCapacity(d)||!kitchenIngredient(d)){d.cookWork=0;return false;}if(++d.cookWork>=2){d.cookWork=0;cookMealBatch(d,residentJobPerks(d,i).meals,at,w.id);}}
 return true;
}
/** Count the extra portion only if the pantry actually received it. */
export function cookMealBatch(d:IslandDevelopment,base:number,at:number,cook?:string){
 const room=mealCapacity(d)-d.meals;
 if(room<=0||!kitchenIngredient(d))return 0;
 consumeKitchenIngredients(d);
 const amount=Math.min(room,base+(townUpgradeComplete(d,'kitchen')?1:0));
 const extra=amount-Math.min(room,base);
 d.meals+=amount;
 if(amount>0){d.mealCookedAt=at;d.mealCookedAmount=amount;if(cook)prepareFirstMeal(d,cook,at,'cooked');}
 if(extra>0&&cookhouseActiveAt(d,at))recordHospitality(d,at,{cookhouseExtraMeals:extra});
 return amount;
}
export function foodWorkStatus(d:IslandDevelopment,job:'farmer'|'cook',at=Date.now()){if(job==='farmer'&&farmhousePreferred(d)){const f=wheatFieldView(d);return 'Wheat · '+f.stage+' · '+f.work+'/4 work stages · '+f.grain+'/'+f.capacity+' grain';}if(job==='farmer')return !hasIslandBuilding(d,'vegetable-patch')&&!discoveredDeposit(d,'farmer')?'Waiting · Build a Vegetable Patch':d.vegetables>=vegetableCapacity(d)&&discoveredDeposit(d,'farmer')?.special&&specialistHarvestWanted(d,'grain',at)?'Gathering meadow grain · '+d.cropGrowth+'/3 cycles · Vegetable store full':d.vegetables>=vegetableCapacity(d)?'Waiting · Vegetable store full ('+d.vegetables+'/'+vegetableCapacity(d)+')':'Farming · Crops growing '+d.cropGrowth+'/3 cycles / '+resourceHarvest(d.resources,'fertility',3)+' per harvest';return !kitchenSite(d)?'Waiting · Build a Kitchen':d.meals>=mealCapacity(d)?'Waiting · Meal store full ('+d.meals+'/'+mealCapacity(d)+')':!kitchenIngredient(d)?'Waiting · Needs 2 vegetables or grain':'Cooking · '+d.cookWork+'/2 cycles · '+d.meals+'/'+mealCapacity(d)+' meals';}

export function nearFoodWork(h:{x:number;z:number;combatLoot?:string}){if(!personalIslandRegion(h.x,h.z))return false;const d=islandDevelopment(h);return d.projects.some(p=>['vegetable-patch','kitchen'].includes(p.id)&&projectComplete(p)&&Math.hypot(h.x-islandProjectEntrance(p).x,h.z-islandProjectEntrance(p).z)<=4);}

export const vegetableCapacity=(d:IslandDevelopment)=>foodStorageCapacity(d.cottages.filter(cottageBuilt).length,d.population.housing?.homes.filter(citizenHouseComplete).length??0,hasIslandBuilding(d,'granary'),hasIslandBuilding(d,'kitchen')&&townUpgradeComplete(d,'kitchen')).vegetables;
export const mealCapacity=(d:IslandDevelopment)=>foodStorageCapacity(d.cottages.filter(cottageBuilt).length,d.population.housing?.homes.filter(citizenHouseComplete).length??0,hasIslandBuilding(d,'granary'),hasIslandBuilding(d,'kitchen')&&townUpgradeComplete(d,'kitchen')).meals;
