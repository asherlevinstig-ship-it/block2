import type {IslandDevelopment} from './island-development';
import type {VisitorStore} from './capital-visitors';
import {retailDemandTarget,activeShopHolds,retailAutomatic} from './retail-stock-model';
import {kingdomPopulation} from './kingdom-population';
import {hasIslandBuilding} from './island-planning';
import {mealCapacity} from './island-food';
import {tailorVisitorTrade} from './hospitality-finance';
import {kingdomCashPosition} from './kingdom-finance';

export function shopReplenishment(d:IslandDevelopment,store:VisitorStore,at:number){
 const shelf=d.visitors.shelves[store],business=d.businesses?.find(b=>b.store===store&&b.state==='active'),cap=business?.trading?.stockTarget;
 const base=retailDemandTarget(d,store,at);
 const grow=store==='tailor'&&base>0&&retailAutomatic(shelf)&&!business&&d.steward.enabled&&d.steward.reinvestShops&&
  d.economy.treasury>d.steward.reserve&&!kingdomCashPosition(d).low&&tailorVisitorTrade(d,at).soldOut>0;
 const target=cap&&business?.trading?.enabled&&retailAutomatic(shelf)?Math.min(base,cap):grow?Math.min(20,base+2):base;
 const missing=Math.max(0,target-shelf.stock),reserved=activeShopHolds(d,at).filter(h=>h.store===store&&!h.good).length;
 const threshold=Math.min(target,Math.max(1,Math.ceil(target*.6))),priority=missing?Math.min(99,70+Math.min(20,missing*3)+(shelf.stock<=reserved?9:0)):0;
 return {store,target,missing,reserved,available:Math.max(0,shelf.stock-reserved),reorder:!!target&&shelf.stock<target&&(shelf.stock<=threshold||reserved>0),priority,automatic:retailAutomatic(shelf)};
}
/** Paid recipes still consume physical inputs; these are only bounded planning targets. */
export function retailProductionTargets(d:IslandDevelopment,at:number){
 const inn=hasIslandBuilding(d,'inn')?(d.inn?.rooms.filter(r=>!r.ready&&!r.guest).length??2):0;
 const tavern=hasIslandBuilding(d,'tavern')?shopReplenishment(d,'tavern',at):undefined;
 const potion=hasIslandBuilding(d,'potions')?shopReplenishment(d,'potions',at):undefined,kitchen=hasIslandBuilding(d,'kitchen')?shopReplenishment(d,'kitchen',at):undefined;
 return {potions:Math.min(999,d.potionTarget+(potion?.missing??0)),herbs:Math.min(30,Math.max(d.trade.reserves.herbs,(potion?.missing??0)*2,d.trade.reserves.herbs+(tavern?.missing??0)+inn)),meals:Math.min(mealCapacity(d),kingdomPopulation(d).foodPerBreak*2+(kitchen?.missing??0)+(tavern?.missing??0)+inn)};
}
