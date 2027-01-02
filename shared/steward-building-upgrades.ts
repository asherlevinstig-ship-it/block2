import type {IslandDevelopment} from './island-development';
import {hallBuilt} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {kingdomFinance} from './kingdom-finance';
import {kingdomPopulation} from './kingdom-population';
import {mealCapacity} from './island-food';
import {builderSites} from './resident-building';
import {essentialInfrastructurePending} from './steward-essentials';
import {sustainedShopDemand} from './demand-development';
import {homeOccupants} from './citizen-residence';
import {citizenHomePlaces} from './citizen-housing';
import {townUpgradeTargets,commissionTownUpgrade} from './town-upgrades';
import {townUpgradeRecipe,townUpgradeComplete,type TownUpgradeKind} from './town-upgrades-model';
import {hasIslandBuilding} from './island-planning';
import {flourReserve} from './breadworks';

/** Existing review cadence, treasury and builders. One paid project, never free capacity or settlers. */
export function planStewardBuildingUpgrade(d:IslandDevelopment,at:number){
 const s=d.steward,workers=d.residents.filter((w,i)=>residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration));
 if(!s.enabled||!s.initializedAt||at<s.initializedAt||!hallBuilt(d)||d.hall.tier<3||!d.kingdom.startedAt||!d.economy.startedAt||workers.length<3||essentialInfrastructurePending(d)||builderSites(d).length||d.kingdom.founding?.opening&&!d.kingdom.founding.opening.ack||!workers.some(w=>!s.locks.includes(w.id)&&w.job!=='guard'))return;
 if(at<(s.demandDevelopment?.nextAt??0)||(d.townUpgrades??[]).some(u=>u.startedAt>at-900000))return;
 const cash=kingdomFinance(d,at),food=kingdomPopulation(d).foodPerBreak;
 if(cash.low||cash.arrears||cash.externalIncome<=cash.wages+cash.imports||d.population.happiness<55||d.population.unhappyTicks||workers.some(w=>w.hunger<60||w.rest<25)||d.meals+d.bread*2<Math.max(food+1,Math.min(food*2,mealCapacity(d))))return;
 const cards=s.cards??[],housing=cards.includes('everyone-has-a-home')||cards.includes('no-one-left-behind'),trade=cards.includes('trade-builds-bridges'),craft=cards.includes('earn-your-place'),green=cards.includes('our-island-our-future');
 const demand=sustainedShopDemand(d,at).some(n=>n.store==='bakery');
 const staffing=(job:string)=>workers.some(w=>w.job===job)||(d.population.citizens??[]).some(c=>c.work?.task?.job===job);
 const candidates=townUpgradeTargets(d).flatMap<{target:string;kind:TownUpgradeKind;score:number}>(t=>{
  if(d.townUpgrades?.some(u=>u.target===t.target))return [];
  if(t.kind==='townhouse'&&homeOccupants(d,t.target)>=citizenHomePlaces(d,t.target)&&citizenHomePlaces(d,t.target)===3)return [{...t,score:70+(housing?60:0)}];
  if(!demand)return [];
  if(t.kind==='grain-house'&&d.flour<flourReserve(d)&&d.survey.grain>=4&&staffing('miller'))return [{...t,score:90+(trade?50:0)+(craft||green?20:0)}];
  if(t.kind==='bakehouse'&&hasIslandBuilding(d,'mill')&&d.flour>=4&&staffing('baker'))return [{...t,score:75+(trade?50:0)+(green?20:0)}];
  return [];
 }).sort((a,b)=>b.score-a.score||a.target.localeCompare(b.target));
 for(const t of candidates){const recipe=townUpgradeRecipe(t.kind)!;if(cash.available-recipe.gold<Math.max(120,(cash.payroll+6)*6+36))continue;if(commissionTownUpgrade(d,t.target,at).ok){
  d.townUpgrades!.at(-1)!.stewardReason=t.kind==='townhouse'?'housing':t.kind==='grain-house'?'flour':'bread';
  return {target:t.target,kind:t.kind,name:recipe.name};
 }}
}

/** Brief start card for a newly commissioned, active Steward project. */
export function stewardUpgradeStartNotice(d:IslandDevelopment,at:number){
 const upgrade=d.townUpgrades?.find(u=>u.stewardReason&&at>=u.startedAt&&at<u.startedAt+12000&&!townUpgradeComplete(d,u.target));
 if(!upgrade)return;
 const target=townUpgradeTargets(d).find(t=>t.target===upgrade.target),recipe=townUpgradeRecipe(upgrade.kind);
 if(!target||!recipe)return;
 return {id:'steward-upgrade-start:'+(d.worldSlot??'solo')+':'+upgrade.target+':'+upgrade.startedAt,text:target.name+' → '+recipe.name+'. Builders will bring the supplies.'};
}

/** A small completion event, based only on finished, still-present buildings. */
export function buildingUpgradeNotice(d:IslandDevelopment,at:number){
 const targets=townUpgradeTargets(d),u=(d.townUpgrades??[]).filter(u=>townUpgradeComplete(d,u.target)&&targets.some(t=>t.target===u.target)&&at>=u.completedAt&&at<u.completedAt+8000).sort((a,b)=>b.completedAt-a.completedAt||a.target.localeCompare(b.target))[0];
 if(!u)return;const recipe=townUpgradeRecipe(u.kind)!;
 return {id:'building-upgrade:'+(d.worldSlot??'solo')+':'+u.target+':'+u.completedAt,text:(targets.find(t=>t.target===u.target)?.name??recipe.name)+' upgraded to '+recipe.name+'. '+(u.kind==='townhouse'?'Room for three more neighbours.':u.kind==='grain-house'?'Your Mill can handle bigger batches.':u.kind==='bakehouse'?'Your Bakery can handle bigger batches.':'Your village has more capacity.')};
}

/** A funded demonstration queues only the two food workshops. Ordinary builders do all work. */
export function planFoodworksPreview(d:IslandDevelopment,at:number){
 const start=d.steward.foodworksDemoAt;
 if(!start||start===1||at<start||!d.steward.enabled||builderSites(d).some(site=>site.key!=='airship-dock'))return false;
 const target=['mill','bakery'].find(id=>!d.townUpgrades?.some(u=>u.target===id));
 if(!target){delete d.steward.foodworksDemoAt;return false;}
 const previous=d.townUpgrades?.find(u=>u.target==='mill');
 if(previous&&at<previous.completedAt+120000)return false;
 const cash=kingdomFinance(d,at),recipe=townUpgradeRecipe(target==='mill'?'grain-house':'bakehouse')!;
 if(cash.arrears||cash.available-recipe.gold<Math.max(120,cash.payroll*6+36))return false;
 if(d.meals+d.bread*2<kingdomPopulation(d).foodPerBreak)return false;
 return commissionTownUpgrade(d,target,at).ok;
}
