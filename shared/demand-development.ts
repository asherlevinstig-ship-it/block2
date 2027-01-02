import {automaticStewardPlacement} from './steward-siting-model';
import {stewardPlacementReason} from './steward-siting';
import {hallBuilt,type IslandDevelopment,type ResidentJob} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {kingdomCashPosition} from './kingdom-finance';
import {kingdomPopulation} from './kingdom-population';
import {builderSites} from './resident-building';
import {hasIslandBuilding,placementReason,islandBuildingTypes} from './island-planning';
import {requiredHallTier,townHallTier} from './island-hall-upgrades';
import {mealCapacity,vegetableCapacity} from './island-food';
import {essentialInfrastructurePending} from './steward-essentials';
import {queueConstructionRoad} from './construction-roads';
import {retailAutomatic,activeShopHolds} from './retail-stock-model';
import {shopReplenishment,retailProductionTargets} from './shop-replenishment';
import {businessForStore} from './resident-business-model';
import {shopkeeperShortage} from './shopkeepers';
import {commissionTownUpgrade} from './town-upgrades';
import {townUpgradeRecipe,townUpgradeComplete} from './town-upgrades-model';
import type {VisitorStore} from './capital-visitors';
import type {KingdomFocusId} from './kingdom-focus-model';
export const demandDevelopmentInterval=15*60000;
const values:Record<VisitorStore,KingdomFocusId[]>={potions:['knowledge-is-wealth','our-island-our-future'],blacksmith:['earn-your-place','strength-protects','fortune-favours-bold'],tailor:['trade-builds-bridges','earn-your-place'],kitchen:['no-one-left-behind','our-island-our-future','everyone-has-a-home'],tavern:['trade-builds-bridges','no-one-left-behind'],bakery:['our-island-our-future','no-one-left-behind','trade-builds-bridges']};
/** Repeated real transactions over several minutes, never a single crowded wave. */
export function sustainedShopDemand(d:IslandDevelopment,at:number){return (Object.keys(values) as VisitorStore[]).flatMap(store=>{
 const shelf=d.visitors.shelves[store],card=values[store].find(c=>d.steward.cards?.includes(c));if(!card||!hasIslandBuilding(d,store)||!d.projects.some(p=>p.id===store&&p.builtAt<=at)||!shelf.target||!retailAutomatic(shelf)||businessForStore(d,store))return [];
 const signals=(d.visitors.demand??[]).filter(v=>v.store===store&&!v.good&&v.at<=at&&v.at>at-600000),sales=signals.filter(v=>v.kind==='sale'),paid=sales.reduce((n,s)=>n+s.quantity,0),missed=signals.filter(v=>v.kind==='missed'),rounds=new Set(sales.map(s=>Math.floor(s.at/60000))).size,span=sales.length?Math.max(...sales.map(s=>s.at))-Math.min(...sales.map(s=>s.at)):0;
 const held=activeShopHolds(d,at).filter(h=>h.store===store&&!h.good).length;
 return paid>=4&&rounds>=3&&span>=120000&&(paid>=8||new Set(missed.map(s=>Math.floor(s.at/60000))).size>=2)&&shelf.stock<=held+1?[{store,card,paid,missed:missed.length}]:[];
 }).sort((a,b)=>b.paid-a.paid||a.store.localeCompare(b.store));}
/** One extra upstream worker is enough to respond; ordinary staffing preserves locks,
 * shifts, food/defence priorities and payroll affordability. */
export function demandStaffing(d:IslandDevelopment,at:number){const retail=retailProductionTargets(d,at),jobs:ResidentJob[]=[];for(const need of sustainedShopDemand(d,at)){if(need.store==='potions'&&d.potions<retail.potions){if(d.herbs>=4)jobs.push('alchemist');else if(hasIslandBuilding(d,'herb-garden'))jobs.push('gardener');}if(['kitchen','tavern'].includes(need.store)&&hasIslandBuilding(d,'kitchen')&&d.meals<retail.meals){if(d.vegetables>=4||d.survey.grain>=4)jobs.push('cook');else if(hasIslandBuilding(d,'vegetable-patch'))jobs.push('farmer');}}return [...new Set(jobs)].slice(0,2);}
/** One safe blueprint or paid upgrade at a time. Ordinary builders still gather,
 * carry and spend every material; no approval modal or extra simulation loop. */
export function planDemandDevelopment(h:{wood:number;combatLoot?:string},d:IslandDevelopment,at:number){
 const s=d.steward,workers=d.residents.filter((w,i)=>residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration)),cash=kingdomCashPosition(d),food=kingdomPopulation(d).foodPerBreak;
 if(!s.enabled||!automaticStewardPlacement(d)||!s.initializedAt||at<s.initializedAt||!s.enterprise?.startedAt||at<s.enterprise.startedAt||!d.kingdom.startedAt||!d.economy.startedAt||!hallBuilt(d)||essentialInfrastructurePending(d)||d.kingdom.founding?.opening&&!d.kingdom.founding.opening.ack||workers.length<3||workers.some(w=>w.hunger<60||w.rest<25)||!workers.some(w=>!s.locks.includes(w.id)&&w.job!=='guard')||builderSites(d).length||at<(s.demandDevelopment?.nextAt??0)||cash.low||cash.arrears||cash.available<Math.max(120,cash.payroll*6+36)||d.meals+d.bread*2<Math.max(food+1,Math.min(mealCapacity(d),food*2)))return;
 for(const need of sustainedShopDemand(d,at)){
  const buildings:string[]=[];if(need.store==='potions'&&d.herbs<4)buildings.push('herb-garden');if(['kitchen','bakery','tavern'].includes(need.store)&&(d.meals>=mealCapacity(d)-1||d.vegetables>=vegetableCapacity(d)-2)&&(retailProductionTargets(d,at).meals>=mealCapacity(d)||kingdomPopulation(d).foodPerBreak*4>=mealCapacity(d)))buildings.push('granary');if(need.store==='bakery'){if(!hasIslandBuilding(d,'farmhouse'))buildings.push('farmhouse');if(!hasIslandBuilding(d,'mill'))buildings.push('mill');}
  for(const id of buildings){const t=islandBuildingTypes.find(t=>t.id===id);if(!t||d.projects.some(p=>p.id===id)||s.demandDevelopment?.declined.includes(id)||s.philosophyDevelopment?.declined.includes(t.id)||requiredHallTier(t.id)>townHallTier(d))continue;
   const points=[];for(let x=-34;x<=38;x+=6)for(let z=670;z<=730;z+=6)points.push({x,z});points.sort((a,b)=>Math.hypot(a.x-8,a.z-700)-Math.hypot(b.x-8,b.z-700));
   for(const point of points)for(const rotation of [0,1])if(!d.decor.some(v=>Math.abs(v.x-point.x)<8&&Math.abs(v.z-point.z)<8)&&!stewardPlacementReason(d,t.id,point.x,point.z,rotation)){d.projects.push({id:t.id,...point,rotation,wood:0,stone:0,builtAt:0,placedAt:at});queueConstructionRoad(d,t.id,at);return record(d,need,t.id,false,at);}
  }
  const target=['kitchen','tavern'].includes(need.store)?'kitchen':need.store,kind=target==='kitchen'?'cookhouse':'workshop-annex',recipe=townUpgradeRecipe(kind);
  if(!['kitchen','blacksmith','tailor','potions'].includes(target)||!recipe||townHallTier(d)<recipe.hall||d.townUpgrades?.some(u=>u.target===target)||!d.projects.some(p=>p.id===target&&p.builtAt>0&&p.builtAt<=at)||!d.residents.some((w,i)=>residentPresent(d,i)&&w.job==='shopkeeper'&&w.shopStore===need.store)||shopkeeperShortage(h,d,need.store)||cash.available-recipe.gold<Math.max(120,cash.payroll*6+36))continue;
  if(commissionTownUpgrade(d,target,at).ok)return record(d,need,target,true,at);
 }
}
function record(d:IslandDevelopment,need:ReturnType<typeof sustainedShopDemand>[number],target:string,upgrade:boolean,at:number){const state=d.steward.demandDevelopment??={nextAt:0,declined:[],plans:[]},p={at,store:need.store,target,upgrade,card:need.card};state.nextAt=at+demandDevelopmentInterval;state.plans=[...state.plans,p].slice(-16);return p;}
export function demandDevelopmentLine(d:IslandDevelopment){const p=d.steward.demandDevelopment?.plans.at(-1);if(!p)return '';const done=p.upgrade?townUpgradeComplete(d,p.target):hasIslandBuilding(d,p.target);return (done?'Ready: ':'Preparing ')+(p.upgrade?(p.target==='kitchen'?'Cookhouse':'Workshop Annex'):islandBuildingTypes.find(t=>t.id===p.target)!.name)+' for '+p.store+' demand.';}
