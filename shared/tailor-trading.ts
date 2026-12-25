import type {IslandDevelopment} from './island-development';
import {retailAutomatic,retailDemandTarget,activeShopHolds,marketDayTailorGoal} from './retail-stock-model';
import {tailorVisitorTrade,tailorProfit} from './hospitality-finance';
import {kingdomCashPosition} from './kingdom-finance';

const round=300000;

/** A ready-to-sell buffer. Checkout still uses the whole unclaimed shelf. */
export function tailorCloakReserve(d:IslandDevelopment,target:number,at=Date.now()){
 const shelf=d.visitors.shelves.tailor;
 const publicShop=!d.businesses?.some(b=>b.store==='tailor'&&(b.state==='active'||b.state==='paused'));
 return d.steward.enabled&&d.steward.reinvestShops&&retailAutomatic(shelf)&&publicShop?Math.min(marketDayTailorGoal(d,at)||2,target):0;
}

/** Review completed trading rounds before changing the public shop's stock goal. */
export function tailorTradingPlan(d:IslandDevelopment,at:number){
 const shelf=d.visitors.shelves.tailor,base=retailDemandTarget(d,'tailor',at);
 const held=activeShopHolds(d,at).filter(h=>h.store==='tailor'&&!h.good).length;
 const automated=d.steward.enabled&&retailAutomatic(shelf)&&!d.businesses?.some(b=>b.store==='tailor'&&(b.state==='active'||b.state==='paused'));
 if(!automated||!base)return {mode:'steady' as const,target:base,message:d.steward.enabled?'Using your chosen stock target.':'Steward help is paused.'};
 if(marketDayTailorGoal(d,at))return {mode:'steady' as const,target:Math.max(held,base,4),message:'Prepare four cloaks before Market Day. Leather orders still use the funded import budget.'};
 const current=Math.floor(at/round)*round;
 const rows=(d.economy.hospitality?.buckets??[]).filter(row=>row.at<=at&&row.at>=current-3*round);
 const sales=(row:typeof rows[number])=>row.tailorShopGold??row.tailorRouteTreasury??0;
 const net=(row:typeof rows[number])=>sales(row)-(row.tailorLeatherCost??0)-(row.tailorWages??0);
 const losing=[current-round,current-round*2].every(time=>{
  const row=rows.find(r=>r.at===time);
  return !!row&&(row.tailorWages??0)>0&&net(row)<-.005;
 });
 const latestSale=Math.max(0,...rows.filter(row=>sales(row)>0).map(row=>row.at+round));
 const quiet=shelf.stock>0&&shelf.stockedAt>0&&at-Math.max(shelf.stockedAt,latestSale)>=round*2;
 if(automated&&base>0&&(losing||quiet))return {
  mode:'saving' as const,target:Math.max(held,Math.min(base,2)),
  message:losing?'The Tailor has lost gold for two rounds. I’m keeping a smaller stock.':'Cloaks are selling slowly. I’m stocking fewer to save wages.'
 };
 const earned=rows.reduce((sum,row)=>sum+sales(row),0),profit=rows.reduce((sum,row)=>sum+net(row),0);
 const missingCustomers=tailorVisitorTrade(d,at).soldOut>0||
  (d.visitors.demand??[]).some(signal=>signal.store==='tailor'&&!signal.good&&signal.kind==='missed'&&signal.at<=at&&signal.at>at-round*3);
 const growing=automated&&base>0&&d.steward.reinvestShops&&tailorProfit(d,at).state==='profit'&&earned>0&&profit>=1&&missingCustomers&&
  d.economy.treasury>d.steward.reserve&&!kingdomCashPosition(d).low;
 if(growing)return {mode:'growing' as const,target:Math.max(held,Math.min(20,base+2)),message:'Cloaks are selling out at a profit. I’m preparing a little more.'};
 return {mode:'steady' as const,target:Math.max(held,base),message:'I’ll refill cloaks when needed and free workers when the shelves are stocked.'};
}
