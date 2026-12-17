import type {IslandDevelopment} from './island-development';
import {islandCottageDoor,islandCottages} from './island-development';
import {citizenHomeSites,citizenHomeBuilt} from './citizen-housing';
import {citizenFurnitureNeed,citizenLivingReserve} from './citizen-living';
import {citizenWorldAway} from './citizen-world-mobility-model';
import {householdFurnitureBlock} from './household-purchase-plans';
import {budgetFoodSupport} from './household-budget';
import {noteHouseholdBudget} from './household-budget-model';
import {residentFurniture} from './resident-furnishing-model';
import {recordSpecialitySale} from './kingdom-craft-specialities-model';
import {residentPath} from './resident-navigation';

/** The ordinary Carpenter stock can be delivered to household citizens too.
 * The buyer pays once, at a reachable home, retaining their personal buffer. */
export function advanceHouseholdFurnitureDelivery(d:IslandDevelopment,i:number,source:{x:number;z:number},at:number){
 const carrier=d.residents[i];if(!carrier?.present||!['courier','build'].includes(carrier.job))return false;const active=d.carpentry.orders.find(o=>o.state==='delivering'&&o.delivery?.carrier===carrier.id),orders=active?[active]:d.carpentry.orders.filter(o=>o.state==='ready'&&o.readyAt<=at&&o.resident.startsWith('citizen:'));
 for(const order of orders){
  const c=d.population.citizens?.find(c=>'citizen:'+c.id===order.resident),site=c&&citizenHomeSites(d).find(h=>h.id===c.home),home=site&&islandCottageDoor(site),reset=(reason:string)=>{order.state='ready';delete order.delivery;order.deliveryNote=reason;return true;};
  const available=!!c?.work&&!!home&&d.steward.enabled&&citizenHomeBuilt(d,c.home)&&!citizenWorldAway(c,at)&&!c.mobility?.move&&citizenFurnitureNeed(c,d,at)===order.item&&!householdFurnitureBlock(d,order.resident,order.item,at)&&budgetFoodSupport(d,at).covered&&c.work.savings>=order.price+citizenLivingReserve(d,c,at);
  if(!available){if(active)return reset('Buyer is moving, supplied or saving for essentials');continue;}
  if(c!.living?.trip&&at<c!.living.trip.endAt){if(active)return reset('Buyer is finishing a shopping trip');continue;}
  if(active&&at<active.delivery!.arrivesAt)return false;if(active&&Math.hypot(active.delivery!.path[0].x-source.x,active.delivery!.path[0].z-source.z)>2)return reset('Carpentry counter moved · Delivery will be planned again');
  const route=residentPath(d,source,home!),end=route.at(-1),reachable=route.length>=2&&!!end&&Math.hypot(end.x-home!.x,end.z-home!.z)<2;
  if(!reachable){if(active){if(active.delivery!.blocked)return false;active.delivery!.blocked='Route blocked · Clear the cottage delivery path';return true;}continue;}
  route[0]={...source};route[route.length-1]={...home!};
  if(active&&!active.delivery!.blocked&&Math.hypot(active.delivery!.path.at(-1)!.x-home!.x,active.delivery!.path.at(-1)!.z-home!.z)>2)return reset('Cottage moved · Delivery will be planned again');
  if(!active||active.delivery!.blocked){const distance=route.slice(1).reduce((n,p,j)=>n+Math.hypot(p.x-route[j].x,p.z-route[j].z),0);order.state='delivering';order.delivery={carrier:carrier.id,startedAt:at,arrivesAt:at+Math.max(10000,Math.min(60000,Math.ceil(distance/2*1000))),path:route};delete order.deliveryNote;return true;}
  if(d.economy.treasury+order.price>4294967295)return reset('Carpentry till is full · Payment not taken');
  c!.work!.savings-=order.price;d.economy.treasury+=order.price;d.economy.localSales++;noteHouseholdBudget(d,at,'comforts',order.price);recordSpecialitySale(d,'furniture',at);
  const item=residentFurniture.find(f=>f.id===order.item)!;
  c!.furnishing??={bedAt:0,lampAt:0,nextAt:at+300000,decision:''};if(order.item==='bed')c!.furnishing.bedAt=at;else if(order.item==='lamp')c!.furnishing.lampAt=at;else c!.furnishing.personal={item:order.item,placedAt:at};
  c!.furnishing.decision='Delivered '+item.name+' by '+(carrier.citizen?.name??islandCottages[i].resident)+'; paid from my savings.';
  if(c!.living){c!.living.reason=c!.furnishing.decision;c!.living.history=[...c!.living.history,{at,item:order.item,gold:order.price}].slice(-6);c!.living.nextAt=Math.max(c!.living.nextAt,at+300000);}
  d.economy.ledger=[...d.economy.ledger,{at,kind:'furniture-sale' as const,amount:order.price,payer:c!.name+' '+item.name}].slice(-96);order.state='collected';order.collectedAt=at;delete order.deliveryNote;return true;
 }
 return false;
}
