import type {IslandDevelopment} from './island-development';
import type {VisitorStore} from './capital-visitors';
import {retailDemandTarget,activeShopHolds,retailAutomatic,marketDayTailorGoal} from './retail-stock-model';
import {kingdomPopulation} from './kingdom-population';
import {hasIslandBuilding} from './island-planning';
import {mealCapacity} from './island-food';
import {tailorShiftReserve} from './tailor-shift-reserve';
import {tailorTradingPlan,tailorCloakReserve} from './tailor-trading';

export function shopReplenishment(d:IslandDevelopment,store:VisitorStore,at:number){
 const shelf=d.visitors.shelves[store],business=d.businesses?.find(b=>b.store===store&&b.state==='active'),cap=business?.trading?.stockTarget;
 const tailor=store==='tailor'?tailorTradingPlan(d,at):undefined;
 const base=retailDemandTarget(d,store,at);
 const standardTarget=cap&&business?.trading?.enabled&&retailAutomatic(shelf)?Math.min(base,cap):tailor?.target??base;
 const reserved=activeShopHolds(d,at).filter(h=>h.store===store&&!h.good).length;
 const available=Math.max(0,shelf.stock-reserved),reserve=tailor?tailorCloakReserve(d,standardTarget,at):0;
 const shiftExtra=reserve&&hasIslandBuilding(d,'tailor')?tailorShiftReserve(d,at,reserve,available):undefined;
 const target=shiftExtra?Math.min(20,Math.max(standardTarget,reserved+reserve+1)):store==='tailor'&&marketDayTailorGoal(d,at)?Math.min(20,Math.max(standardTarget,reserved+reserve)):standardTarget;
 const missing=Math.max(0,target-shelf.stock);
 const threshold=Math.min(standardTarget,Math.max(1,Math.ceil(standardTarget*.6)));
 const priority=missing?Math.min(99,70+Math.min(20,missing*3)+(shelf.stock<=reserved?9:0)):0;
 const needsReserve=reserve>available;
 const reorder=!!target&&missing>0&&(!!shiftExtra||needsReserve||(!reserve||tailor?.mode==='growing')&&(shelf.stock<=threshold||reserved>0));
 return {store,target,standardTarget,missing,reserved,available,reserve,shiftExtra,reorder,priority,automatic:retailAutomatic(shelf)};
}
/** Paid recipes still consume physical inputs; these are only bounded planning targets. */
export function retailProductionTargets(d:IslandDevelopment,at:number){
 const inn=hasIslandBuilding(d,'inn')?(d.inn?.rooms.filter(r=>!r.ready&&!r.guest).length??2):0;
 const tavern=hasIslandBuilding(d,'tavern')?shopReplenishment(d,'tavern',at):undefined;
 const potion=hasIslandBuilding(d,'potions')?shopReplenishment(d,'potions',at):undefined,kitchen=hasIslandBuilding(d,'kitchen')?shopReplenishment(d,'kitchen',at):undefined;
 return {potions:Math.min(999,d.potionTarget+(potion?.missing??0)),herbs:Math.min(30,Math.max(d.trade.reserves.herbs,(potion?.missing??0)*2,d.trade.reserves.herbs+(tavern?.missing??0)+inn)),meals:Math.min(mealCapacity(d),kingdomPopulation(d).foodPerBreak*2+(kitchen?.missing??0)+(tavern?.missing??0)+inn)};
}
