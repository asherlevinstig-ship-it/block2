import type {IslandDevelopment} from './island-development';
import {foodSupplyPlan} from './kingdom-food-plan';
import {kingdomPopulation} from './kingdom-population';
import {hasIslandBuilding} from './island-planning';
import {citizenHomeSites,citizenHomeBuilt,citizenHomePlaces} from './citizen-housing';
import {homeOccupants,reservedHomeSpaces} from './citizen-residence';
import {kingdomQuality} from './kingdom';
import {farmhouseReady} from './farmhouse';
import {discoveredDeposit} from './island-deposits';
const ingredients=['vegetables','grain'] as const;
const foods=['vegetables','grain','meals','bread'] as const;
/** Read-only explanation; no food, settlement, money or reputation is granted by viewing it. */
export function foodChainView(d:IslandDevelopment,at:number){
 const plan=foodSupplyPlan(d,at),population=kingdomPopulation(d),cargo=d.steward.contracts?.cargo,history=(d.steward.contracts?.history??[]).filter(h=>h.at<=at),lastFood=[...history].reverse().find(h=>foods.includes(h.good as any)),lastCrop=[...history].reverse().find(h=>ingredients.includes(h.good as any)),cropComing=cargo&&ingredients.includes(cargo.good as any),mealComing=cargo&&['meals','bread'].includes(cargo.good),homes=citizenHomeSites(d).filter(h=>citizenHomeBuilt(d,h.id)),freeHomes=homes.filter(h=>citizenHomePlaces(d,h.id)-homeOccupants(d,h.id)-reservedHomeSpaces(d,h.id)>=2),foodForSettlers=plan.service&&plan.portions>=homes.length+2,prices=plan.service&&(hasIslandBuilding(d,'kitchen')?d.visitors.shelves.kitchen.price:d.visitors.shelves.bakery.price)<=7,quality=kingdomQuality(d,at),living=quality.appeal>=60&&d.kingdom.reputation>=50&&d.population.happiness>=55,visit=d.population.visit,activeVisit=visit&&visit.startAt<=at&&at<visit.endAt?visit:undefined,arrival=[...d.population.events].reverse().find(e=>e.kind==='arrival'&&e.at<=at),localFarm=farmhouseReady(d)||hasIslandBuilding(d,'vegetable-patch')||!!discoveredDeposit(d,'farmer');
 const checks=[{label:'A home with room',ok:freeHomes.length>0},{label:'Shared meals ready',ok:foodForSettlers},{label:'Affordable food',ok:prices},{label:'Happy, welcoming kingdom',ok:living}];
 let growth=!freeHomes.length?'Build a home with room':!foodForSettlers?'Prepare meals for another household':!prices?'Keep food prices at 7 gold or less':!living?'Improve happiness and reputation':'Food and homes ready · Settlers inspect before joining';
 if(activeVisit)growth=activeVisit.outcome==='accepted'?(activeVisit.guests?.join(' & ')??'New neighbours')+' are moving in':activeVisit.outcome==='visiting'?'A household is inspecting your kingdom':activeVisit.outcome==='declined'?'Settlers declined · '+activeVisit.reason:'A household is leaving';
 const latestFed=d.population.lastFedAt&&d.population.lastFedAt<=at?d.population.lastFedAt:undefined;
 return {visible:!!plan.service||localFarm||!!lastFood,enabled:!!d.steward.enabled&&!!d.steward.contracts?.enabled,steps:[
  {id:'crops',title:'Food',icon:'vegetables',value:d.vegetables+' vegetables · '+d.survey.grain+' grain',state:cropComing?'shipping':d.vegetables>=2||d.survey.grain>=2?'ready':'waiting',detail:cropComing?'Airship from '+cargo.supplierName:lastCrop?'Last delivery from '+lastCrop.supplierName:localFarm?'Farmers harvest real crops':'Buy surplus from a farming kingdom'},
  {id:'meals',title:'Meals',icon:'meals',value:plan.portions+' portions · '+plan.demand+' per break',state:mealComing?'shipping':plan.service&&plan.portions>=Math.max(1,plan.demand)?'ready':'waiting',detail:mealComing?'Airship from '+cargo.supplierName:!plan.service?'Build a Kitchen or Bakery':plan.shortage?(d.steward.enabled&&d.steward.contracts?.enabled?'Steward seeks meals within your import budget':'Meal supply low · Cook or enable Steward imports'):plan.needsIngredients?'Cooks need vegetables or grain':plan.kitchen?'Cooks use 2 vegetables or grain · Bread gives 2 portions':'Bakery loaves give 2 meal portions each'},
  {id:'neighbours',title:'New neighbours',icon:'people',value:population.total+' residents',state:activeVisit?.outcome==='accepted'?'ready':activeVisit?.outcome==='visiting'?'shipping':'waiting',detail:growth}
 ],checks,supplier:lastFood?'Last food delivery: '+lastFood.quantity+' '+lastFood.good+' from '+lastFood.supplierName:'',outcome:arrival?'Latest settlers: '+(arrival.guests?.join(' & ')??arrival.people+' people'):'',fed:latestFed?'Households ate at the last recorded meal break':'',inspection:activeVisit?.outcome==='declined'?activeVisit.reason:'Settlers also check safe routes and their own preferences.'};
}
