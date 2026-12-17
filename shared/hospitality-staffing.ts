import type {IslandDevelopment} from './island-development';
import {bakeryWorkNeeded,millingWorkNeeded,breadWorkPossible} from './breadworks';
import {visitorDemand} from './capital-visitors';
import {hospitalityResponse} from './hospitality-response';
import {hasIslandBuilding} from './island-planning';
import {innSupplyBlock} from './kingdom-inn';

/** No timers or new save fields: decisions use the existing work clock and real bookings. */
export function hospitalityStaffing(d:IslandDevelopment,at:number){
 const response=hospitalityResponse(d,at);
 // A busy, fairly priced counter needs a Baker on call between purchases; repeated job travel loses sales.
 const tradingBakery=d.visitors.shelves.bakery.price<=6&&d.visitors.receipts.filter(r=>r.store==='bakery'&&r.outcome==='bought'&&r.at<=at&&at-r.at<=600000).length>=2;
 const bakery=bakeryWorkNeeded(d,at);
 const miller=millingWorkNeeded(d,at)&&breadWorkPossible(d,'miller',at);
 const rooms=d.inn?.rooms??[],occupied=rooms.some(r=>r.guest&&r.guest.until>=at);
 const incoming=d.visitors.active.some(v=>!v.lodging&&v.endAt>=at&&v.outcome!=='empty'&&v.outcome!=='expensive'&&v.outcome!=='closed'&&v.outcome!=='unreachable'&&(v.roomBudget??v.budget-v.paid)>=(d.inn?.price??6));
 const demand=hasIslandBuilding(d,'inn')?visitorDemand(d,at):undefined;
 const arrivals=!!d.visitors.startedAt&&d.visitors.nextWaveAt>0&&d.visitors.nextWaveAt<=at+120000&&!!demand?.size;
 // Keep reception discoverable for the shared hospitality traveller while shelves are trading.
 const trading=!!demand?.size&&d.visitors.shelves.bakery.stock>0&&d.visitors.shelves.bakery.price<=6;
 const reception=occupied||incoming||arrivals||trading||response.cover;
 const prepare=rooms.some(r=>!r.ready&&!r.guest)||!d.inn;
 const inn=hasIslandBuilding(d,'inn')&&(reception||prepare&&!innSupplyBlock(d));
 const losing=hospitalityLosing(d,at);
 const busyBakery=!losing&&d.visitors.shelves.bakery.target>0&&d.visitors.shelves.bakery.price<=6&&(tradingBakery||!!demand?.size);
 const status=losing?'Hospitality is losing gold. Staff follow demand; review prices and guest feedback.':!bakery&&!miller&&!inn?'Stock ready. Hospitality workers can help elsewhere.':'Staffing follows stock and expected guests.';
 return {bakery,miller,inn,reception,losing,busyBakery,status};
}

export function hospitalityLosing(d:IslandDevelopment,at:number){
 const book=d.economy.hospitality,cutoff=Math.floor(at/900000)*900000;
 const lossWindows=[cutoff-1800000,cutoff-900000].map(start=>{
  const rows=(book?.buckets??[]).filter(b=>b.at>=start&&b.at<start+900000);
  return rows.reduce((sum,b)=>sum+(b.credited??0)-(b.wages??0)-(b.supplies??0),0);
 });
 return !!book&&book.startedAt<=cutoff-1800000&&lossWindows.every(n=>n<-.005);
}
