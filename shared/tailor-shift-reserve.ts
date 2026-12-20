import type {IslandDevelopment} from './island-development';
import {activeShopHolds,capitalShopClaim,retailDemandWindow} from './retail-stock-model';
import {routinePhase,type ResidentShift} from './resident-schedules';
import {kingdomCashPosition} from './kingdom-finance';

const checkBeforeClose=5*60000;
const sewingTime=30000;

function nextWork(shift:ResidentShift,at:number){
 let phase=routinePhase(shift,at);
 while(phase.phase!=='work'){
  at=phase.next;
  phase=routinePhase(shift,at);
 }
 return at;
}

function incomingCloakCustomers(d:IslandDevelopment,at:number,until:number){
 const price=d.visitors.shelves.tailor.price;
 const holds=new Set(activeShopHolds(d,at).filter(h=>h.store==='tailor'&&!h.good).map(h=>h.id));
 const inTime=(time:number)=>time>=at&&time<until;
 return d.visitors.active.filter(v=>{
  if(v.store==='tailor')return v.outcome==='pending'&&v.budget>=price&&inTime(v.buyAt)&&!holds.has(capitalShopClaim(v.id,v.arrivalAt));
  return v.tailor?.outcome==='pending'&&v.budget-v.paid>=price&&inTime(v.tailor.buyAt);
 }).length;
}

/** One extra cloak per shift, using only leather that actually reaches the kingdom. */
export function tailorShiftReserve(d:IslandDevelopment,at:number,reserve:number,available:number){
 if(!reserve||!d.schedulesStartedAt||d.schedulesStartedAt>at)return;
 const keeper=d.residents.find(w=>w.present&&w.job==='shopkeeper'&&w.shopStore==='tailor');
 const shift=keeper?.shift??'day',phase=routinePhase(shift,at),endsAt=phase.next;
 if(phase.phase!=='work'||endsAt-at>checkBeforeClose||endsAt-at<sewingTime||
    d.visitors.tailorShiftStock?.endsAt===endsAt||available>reserve||kingdomCashPosition(d).low)return;
 const nextShiftAt=nextWork(shift,endsAt),cargo=d.steward.contracts?.cargo;
 const leatherArrival=cargo?.good==='leather'&&cargo.state==='flying'&&cargo.arriveAt>at?cargo.arriveAt:undefined;
 const arriving=incomingCloakCustomers(d,at,nextShiftAt);
 const recent=(d.visitors.demand??[]).filter(s=>s.store==='tailor'&&!s.good&&s.at<=at&&s.at>at-retailDemandWindow)
  .reduce((sum,s)=>sum+s.quantity,0);
 const forecast=Math.max(arriving,Math.min(reserve,recent));
 if(!forecast||forecast<available)return;
 // If leather reaches the shop in time and known shoppers can be covered, check again after delivery.
 const coveredUntilDelivery=leatherArrival!==undefined&&leatherArrival+2*sewingTime<=endsAt&&
  available>=reserve&&incomingCloakCustomers(d,at,leatherArrival+sewingTime)<available;
 if(coveredUntilDelivery)return;
 return {endsAt,nextShiftAt};
}
