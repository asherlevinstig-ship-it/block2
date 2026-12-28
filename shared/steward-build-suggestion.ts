import {householdBuildingIdeas} from './household-building-ideas';
import {hallBuildingLock} from './hall-growth-model';
import {townUpgradeComplete} from './town-upgrades-model';
import {lumberyardOutcome} from './lumberyard-production';
import {cottageBuilt,cottagePlaced,cottageUnlocked,hallBuilt,islandCottageSites,type IslandDevelopment} from './island-development';
import {islandBuildingTypes,hasIslandBuilding,projectComplete} from './island-planning';
import {kingdomPopulation} from './kingdom-population';
import {kingdomCashPosition} from './kingdom-finance';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {builderSites} from './resident-building';
import {requiredHallTier} from './island-hall-upgrades';
import {canPlanStartingCottage,startingCottageSupplies} from './starting-cottage';
import {settlerHome} from './household-settlement';
import {startingIslandProject} from './starting-island-landmark';
import {farmhouseReady} from './farmhouse';
import {discoveredDeposit} from './island-deposits';
import {citizenHouseComplete,citizenHouseLimit} from './citizen-housing-model';
import {directionFromCards,directionBuildings,directionDetails} from './kingdom-direction';
import {localSpecialistJob} from './kingdom-specialities';

const benefits:Record<string,string>={
 kitchen:'Cooks prepare meals for your neighbours.',
 'vegetable-patch':'Farmers grow vegetables for the Kitchen.',
 lumberyard:'Resident woodcutters bring back 8 timber instead of 6.',
 stoneworks:'Resident quarry workers bring back 3 stone instead of 2.',
 granary:'Store up to 60 vegetables and 24 meals.',
 farmhouse:'Farmers grow grain for food and flour.',
 mill:'Millers turn grain into flour.',
 bakery:'Bakers turn flour into bread.',
 tavern:'A place to meet neighbours and serve paying customers.',
 tailor:'Make and sell clothing to visiting shoppers.',
 inn:'Host paying travellers in two guest rooms.',
 'hunting-lodge':'Hunters supply hides and cured leather.',
 'trading-house':'Earn 25% more gold from merchant sales.',
 blacksmith:'Craft tools and equipment from your ore.',
 'herb-garden':'Grow herbs for medicine and brewing.',
 potions:'Brew potions from your herb supply.',
 school:'Teachers help residents learn practical skills.'
};
export type StewardBuildSuggestion={id:string;name:string;benefit:string;reason:string;wood:number;stone:number;state:'suggested'|'building';households?:{support:number;people:string[]};delivered?:number;total?:number};

export function stewardBuildSuggestion(h:{wood?:number},d:IslandDevelopment,at:number):StewardBuildSuggestion|undefined{
 if(!hallBuilt(d)||!kingdomPopulation(d).total||d.kingdom.founding?.opening&&!d.kingdom.founding.opening.ack)return;
 const sites=builderSites(d),site=sites.find(s=>d.projects.some(p=>p.id===s.key)||s.key.startsWith('cottage:')||s.key.startsWith('home:'));
 if(site){
  const missingWood=Math.max(0,site.needWood-site.wood-(h.wood??0)),missingStone=Math.max(0,site.needStone-site.stone-d.stone);
  const missing=[missingWood?missingWood+' timber':'',missingStone?missingStone+' stone':''].filter(Boolean).join(' and ');
  const reason=!d.steward.enabled?'Steward paused.':missing?'Still needs '+missing+'.':'Supplies ready. The Steward will organise the builders.';
  return {id:site.key,name:site.name,benefit:benefits[site.key]??'A home for new neighbours.',reason,
   wood:site.needWood,stone:site.needStone,state:'building',delivered:site.wood+site.stone,total:site.needWood+site.needStone};
 }
 const cash=kingdomCashPosition(d);
 if(sites.length||!d.steward.enabled||cash.arrears||cash.available<Math.max(24,cash.payroll*2+12))return;
 function building(id:string,reason:string):StewardBuildSuggestion|undefined{
  const type=islandBuildingTypes.find(t=>t.id===id);
  if(!type||d.projects.some(p=>p.id===id)||d.hall.tier<requiredHallTier(id)||hallBuildingLock(d,id))return;
  return {id,name:type.name,benefit:benefits[id]??type.benefit,reason,wood:type.wood,stone:type.stone,state:'suggested'};
 }
 const population=kingdomPopulation(d),food=kingdomFoodPlan(d),portions=d.meals+d.bread*2;
 const kitchen=hasIslandBuilding(d,'kitchen')||hasIslandBuilding(d,'bakery');
 if(!kitchen)return building('kitchen','Your neighbours need a place to get meals.');
 if(!farmhouseReady(d)&&!hasIslandBuilding(d,'vegetable-patch')&&!discoveredDeposit(d,'farmer'))
  return building('vegetable-patch','The Kitchen needs a steady food supply.');
 if(portions<population.foodPerBreak)return;
 if(d.hall.tier>=2&&food.overnightDemand>=food.capacity&&!hasIslandBuilding(d,'granary'))
  return building('granary','More neighbours need a larger food store.');
 if(canPlanStartingCottage(d)&&startingCottageSupplies(h,d).ready)
  return {id:'home:new',name:'Neighbourhood Cottage',benefit:'Room for three neighbours.',reason:'Your first trade can help a new household settle here.',wood:30,stone:10,state:'suggested'};
 if(portions>=food.meals){const idea=householdBuildingIdeas(d,at)[0];if(idea){const suggestion=building(idea.id,idea.reason);if(suggestion)return {...suggestion,households:{support:idea.support,people:idea.people}};}}
 const direction=directionDetails(directionFromCards(d.steward.cards));
 let guided:StewardBuildSuggestion|undefined;
 if(direction&&portions>=food.meals)for(const id of directionBuildings(direction.id,d.resources)){
  if(id==='tailor'&&!hasIslandBuilding(d,'hunting-lodge')&&!d.steward.contracts?.enabled)continue;
  if(id==='blacksmith'&&d.survey.iron<2&&localSpecialistJob(d.resources,'ironOre')!=='stone'&&!d.steward.contracts?.enabled)continue;
  if(id==='tavern'&&d.herbs===0&&!hasIslandBuilding(d,'herb-garden')&&!discoveredDeposit(d,'gardener'))continue;
  guided=building(id,direction.name+' focus. '+direction.work);
  if(guided)break;
 }
 if(guided&&direction?.id!=='village')return guided;
 const incoming=d.population.visit&&d.population.visit.endAt>at||d.residents.some(w=>w.incoming||w.migration==='arriving'&&at<w.migrationAt+60000);
 const empty=d.cottages.some((c,i)=>cottageBuilt(c)&&!d.residents[i].present)||!!settlerHome(d,population.households);
 if(!incoming&&!empty&&portions>=Math.min(food.capacity,Math.max(3,population.foodPerBreak*2))){
  const i=d.cottages.findIndex((c,i)=>cottageUnlocked(d,i)&&!c.cancelled&&!cottageBuilt(c)&&!cottagePlaced(d,i));
  if(i>=0)return {id:'cottage:'+d.cottages[i].id,name:islandCottageSites(d)[i].name,benefit:'A home for new neighbours.',reason:'Your homes are occupied. Make room for the next arrival.',wood:20,stone:0,state:'suggested'};
  if(direction?.id==='village'&&d.hall.tier>=2&&(d.population.housing?.homes.length??0)<citizenHouseLimit&&(d.population.housing?.sequence??0)<999999)
   return {id:'home:new',name:'Neighbourhood Cottage',benefit:'Room for three neighbours.',reason:'Make room for another household.',wood:30,stone:10,state:'suggested'};
 }
 if(guided)return guided;
 const local=startingIslandProject(d);
 if(local)return building(local.building.id,local.landmark.advice);
 if(portions<food.meals)return;
 if((h.wood??0)<60&&!hasIslandBuilding(d,'lumberyard'))return building('lumberyard','Building and crafting use your timber supply.');
 if(d.stone<30&&!hasIslandBuilding(d,'stoneworks'))return building('stoneworks','Your next buildings will need more stone.');
}

/** Report a real completed building from its saved completion time. */
export function stewardBuildCompletion(d:IslandDevelopment,at:number){
 const completed=[
  ...d.projects.filter(p=>projectComplete(p)&&benefits[p.id]).map(p=>({id:p.id,name:islandBuildingTypes.find(t=>t.id===p.id)!.name,benefit:p.id==='stoneworks'&&townUpgradeComplete(d,'stoneworks')?'Quarry Yard adds +1 base stone per resident extraction.':benefits[p.id],at:p.builtAt})),
  ...d.cottages.flatMap((c,i)=>cottageBuilt(c)?[{id:'cottage:'+c.id,name:islandCottageSites(d)[i].name,benefit:'A home for new neighbours.',at:c.builtAt}]:[]),
  ...(d.population.housing?.homes??[]).filter(citizenHouseComplete).map(h=>({id:h.id,name:'Neighbourhood Cottage',benefit:'Room for three neighbours.',at:h.builtAt}))
 ].filter(p=>p.at<=at).sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id));
 const latest=completed[0];
 return latest?{...latest,outcome:latest.id==='lumberyard'?lumberyardOutcome(d):undefined}:undefined;
}
