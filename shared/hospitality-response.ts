import type {IslandDevelopment} from './island-development';
import {hospitalityInterval,recentHospitalityChoice,recommendedRoomPrice} from './hospitality-choice-model';
import {hasIslandBuilding} from './island-planning';
import {innStaff,innSupplyBlock} from './kingdom-inn';
import {availableShelfStock} from './retail-stock-model';
import {shopReplenishment} from './shop-replenishment';

/** Review actual lost visits and failed checkouts on the existing Steward clock. */
export function hospitalityResponse(d:IslandDevelopment,at:number){
 const builtBakery=hasIslandBuilding(d,'bakery'),builtInn=hasIslandBuilding(d,'inn');
 const feedback=(d.visitors.hospitalityChoices??[]).filter(c=>!c.selected&&recentHospitalityChoice(c.at,at));
 const misses=[...feedback.filter(c=>c.problem==='bakery-stock'),...d.visitors.receipts.filter(r=>r.source==='capital'&&r.store==='bakery'&&r.outcome==='empty'&&recentHospitalityChoice(r.at,at))];
 const unique=(rows:{name:string;at:number}[])=>new Set(rows.map(r=>r.name+':'+Math.floor(r.at/hospitalityInterval))).size;
 const stockComplaints=builtBakery?unique(misses):0;
 const roomComplaints=builtInn?unique(feedback.filter(c=>c.problem==='room-stock'||c.problem==='reception')):0;
 const capacityComplaints=builtInn?unique(feedback.filter(c=>c.problem==='room-stock')):0;
 const coverageComplaints=builtInn?unique(feedback.filter(c=>c.problem==='reception')):0;
 const plan=shopReplenishment(d,'bakery',at),available=availableShelfStock(d,'bakery',at);
 const rooms=d.inn?.rooms??[],ready=rooms.filter(r=>r.ready&&!r.guest&&r.preparedAt<=at).length,occupied=rooms.filter(r=>r.guest).length;
 const reception=builtInn&&innStaff(d,at)>=0;
 const baking=stockComplaints>=2&&plan.target>0&&plan.automatic&&available<Math.min(2,plan.target);
 const roomsNeeded=(rooms.length||2)-ready-occupied;
 const preparing=roomComplaints>=2&&roomsNeeded>0&&!innSupplyBlock(d);
 const cover=roomComplaints>=2&&(coverageComplaints>0||preparing);
 const price=builtInn?recommendedRoomPrice(d.visitors.hospitalityChoices,d.inn?.price??6,at):undefined;

 let status='';
 if(roomComplaints>=2){
  const lesson=capacityComplaints?'Guests missed out on rooms.':'Guests found reception closed.';
  if(ready&&reception)status=lesson+' '+ready+(ready===1?' room is':' rooms are')+' ready now.';
  else if(!d.steward.enabled)status=lesson+' Steward help is paused.';
  else if(occupied>=2)status=lesson+' Both rooms are occupied until checkout.';
  else if(!ready&&innSupplyBlock(d))status=lesson+' The Inn needs surplus meals to prepare rooms.';
  else status=lesson+' The Steward is prioritising room preparation and reception.';
 }else if(stockComplaints>=2){
  if(available>0)status='The Bakery sold out. '+available+(available===1?' loaf is':' loaves are')+' available now.';
  else if(!d.steward.enabled||!plan.target||!plan.automatic)status='The Bakery sold out. Automatic baking for shelves is paused.';
  else if(d.flour<2&&(!hasIslandBuilding(d,'mill')||d.survey.grain<2))status='The Bakery sold out. Bakers need flour to refill shelves.';
  else status='The Bakery sold out. The Steward is prioritising the next batch.';
 }
 return {baking,preparing,cover,price,status};
}
