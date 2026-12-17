import type {IslandDevelopment} from './island-development';
import {supplierTierForDeliveries} from './kingdom-order-reputation';
import {tradeDiscipline,tradeDisciplines} from './kingdom-trade-reputation';
import {shopCustomerView} from './shop-loyalty-model';
/** Small earned preference, never a stock, budget, route or safety exemption.
 * Related trades are stronger; disappointed travelling customers can suspend it. */
export function supplierVisitorInterest(d:IslandDevelopment,store:string,at:number){
 const service=shopCustomerView(d.visitors.customers,store as Parameters<typeof shopCustomerView>[1],at);
 if(service.title==='Needs attention')return 0;
 const window=Math.floor(at/300000),tiers=tradeDisciplines.map(id=>{const t=d.tradeReputation?.tracks[id];return {id,tier:t&&t.lastWindow<=window?supplierTierForDeliveries(t.deliveries):0};}),best=Math.max(0,...tiers.map(t=>t.tier)),related=tiers.find(t=>t.id===tradeDiscipline(store))?.tier??0;
 return (best+related)/2;
}
/** Called with the existing trip inside the atomic source/host return commit.
 * Capital departure counters stay separate because they also drive the shuttle. */
export function completeTravellingVisitor(d:IslandDevelopment,trip:{endAt:number;returnedAt?:number;outcome:string;paid:number},at:number){
 if(trip.returnedAt||at<trip.endAt||trip.outcome==='pending'||trip.outcome==='cancelled')return;
 const c=d.visitors.travellingCompleted??={visitors:0,income:0,at:0};c.visitors=Math.min(1e9,c.visitors+1);c.income=Math.min(Number.MAX_SAFE_INTEGER,c.income+(trip.outcome==='bought'?trip.paid:0));c.at=Math.max(c.at,at);trip.returnedAt=at;
}
