import {recordHospitality} from './hospitality-finance';
import {recommendedRoomPrice} from './hospitality-choice-model';
import {personalIslandRegion} from './personal-island';
import {residentFurnishingNow} from './resident-furnishing';import {residentShoppingNow} from './resident-economy';
import {visitorShopPoint} from './capital-visitors';import {residentPath} from './resident-navigation';import {migrationPoint} from './kingdom';
import type {IslandDevelopment} from './island-development';import {islandDevelopment,islandHall,islandCottages} from './island-development';
import {readCombatLoot} from './combat-loot';import {hasIslandBuilding,islandProjectEntrance} from './island-planning';import {newKingdomInn} from './kingdom-inn-model';
import {residentPresent,kingdomQuality} from './kingdom';import {residentRoutine} from './resident-schedules';import {foreignShoppingAway} from './resident-travel-shopping-model';
import {kingdomPopulation} from './kingdom-population';import type {CapitalVisit} from './capital-visitors';import {kingdomGoldRoom,creditKingdomIncome} from './resident-economy';import {recordProsperityTrade} from './kingdom-prosperity-record';
export const innStayDuration=600000,innWalk=30000;
export function innPoint(d:IslandDevelopment){const p=d.projects.find(p=>p.id==='inn'&&hasIslandBuilding(d,'inn'));return p?{...islandProjectEntrance(p),id:'inn'}:undefined;}
export function innStaff(d:IslandDevelopment,at:number){return d.residents.findIndex((w,i)=>residentPresent(d,i)&&w.job==='innkeeper'&&w.migration!=='departing'&&(w.migration!=='arriving'||at-w.migrationAt>=60000)&&!w.movePlan&&!foreignShoppingAway(w,at)&&!residentFurnishingNow(d,i,at)&&!residentShoppingNow(d,i,at)&&w.rest>=20&&w.hunger>20&&at-w.assignedAt>=18000&&residentRoutine(d,i,at).phase==='work');}
export function innSupplyBlock(d:IslandDevelopment){return d.meals<=kingdomPopulation(d).foodPerBreak*2?'Waiting for a supper above the resident food reserve.':'';}
/** Paid worker efforts prepare real rooms and reserve one real supper. */
export function advanceInnWork(d:IslandDevelopment,at:number){if(!innPoint(d))return false;const inn=d.inn??=newKingdomInn();for(const r of inn.rooms)if(r.guest&&r.guest.until<at&&!d.visitors.active.some(t=>t.name===r.guest!.name&&t.arrivalAt===r.guest!.arrivalAt)&&!d.population.citizens?.some(c=>c.id===r.guest!.citizen&&c.life?.adventurer?.town?.trip?.startedAt===r.guest!.arrivalAt)){delete r.guest;r.ready=false;r.work=0;}const occupied=inn.rooms.find(r=>r.guest&&at-r.servicedAt>=60000);if(occupied){occupied.servicedAt=at;return true;}const room=inn.rooms.find(r=>!r.guest&&!r.ready);if(!room||innSupplyBlock(d))return false;if(!room.work){room.work=1;return true;}d.meals--;recordHospitality(d,at,{suppers:1});room.work=0;room.ready=true;room.preparedAt=room.servicedAt=at;return true;}
export function offerInnStay(h:{gold?:number},d:IslandDevelopment,t:CapitalVisit,at:number,from?:{x:number;z:number}){const point=innPoint(d),inn=d.inn;if(!point||!inn||t.lodging||t.outcome!=='bought'||innStaff(d,at)<0||inn.price>(from&&t.roomBudget!==undefined?t.roomBudget:t.budget-t.paid)||inn.price>kingdomGoldRoom(h,d,false))return false;const index=inn.rooms.findIndex(r=>r.ready&&!r.guest&&r.preparedAt<=at);if(index<0||inn.rooms.some(r=>r.guest?.name===t.name))return false;const shop=from??visitorShopPoint(d,t.store,t.id),route=shop&&residentPath(d,shop,point),back=residentPath(d,point,migrationPoint(d));if(!shop||!route||route.length<2||Math.hypot(route.at(-1)!.x-point.x,route.at(-1)!.z-point.z)>2||back.length<2||Math.hypot(back.at(-1)!.x-migrationPoint(d).x,back.at(-1)!.z-migrationPoint(d).z)>2||inn.nextId>=1e9)return false;const room=inn.rooms[index],checkoutAt=at+innWalk+innStayDuration,id=++inn.nextId;t.lodging={room:index,checkInAt:at+innWalk,checkoutAt,paid:inn.price,reviewed:false};t.endAt=checkoutAt+45000;room.ready=false;room.guest={id,arrivalAt:t.arrivalAt,name:t.name,until:checkoutAt};room.servicedAt=at;inn.stays=Math.min(1e9,inn.stays+1);inn.income=Math.min(Number.MAX_SAFE_INTEGER,inn.income+inn.price);const beforeCredit=d.economy.treasury;creditKingdomIncome(h,d,inn.price,'capital-sale',at,false);recordHospitality(d,at,{innSales:inn.price,credited:d.economy.treasury-beforeCredit,bookings:1});recordProsperityTrade(d,'export',inn.price,at);return true;}
export function innCheckoutDue(d:IslandDevelopment){return Math.min(Infinity,...d.visitors.active.flatMap(t=>t.lodging&&!t.lodging.reviewed?[t.lodging.checkoutAt]:[]));}
export function finishInnStays(d:IslandDevelopment,at:number){let changed=false;for(const t of d.visitors.active){const stay=t.lodging;if(!stay||stay.reviewed||stay.checkoutAt>at)continue;stay.reviewed=true;changed=true;const inn=d.inn,room=inn?.rooms[stay.room];if(!inn||!room?.guest||room.guest.name!==t.name||room.guest.arrivalAt!==t.arrivalAt)continue;const goodService=room.servicedAt>=stay.checkInAt,comfort=kingdomQuality(d,at).surroundings,score=Math.max(1,Math.min(5,1+(goodService?2:0)+(comfort>=50?1:0)+(stay.paid<=6?1:0)));inn.reviews=[...inn.reviews,{id:room.guest.id,name:t.name,at:stay.checkoutAt,paid:stay.paid,score,reason:(goodService?'The host looked after my stay.':'I could not find the host during my stay.')+(comfort>=50?' Comfortable surroundings.':' The surroundings could be more welcoming.')+(stay.paid>6?' The room felt expensive.':' Good value room and supper.')}].slice(-12);delete room.guest;room.ready=false;room.work=0;room.preparedAt=0;d.kingdom.reputation=Math.max(0,Math.min(100,d.kingdom.reputation+(score>=4?1:-1)));}return changed;}
export function innStatus(d:IslandDevelopment,at:number){if(!innPoint(d))return 'Build an Inn from Construction · Hall Tier 2.';const inn=d.inn,ready=inn?.rooms.filter(r=>r.ready&&!r.guest).length??0,busy=inn?.rooms.filter(r=>r.guest).length??0;return (innStaff(d,at)<0?'Reception closed · Assign a rested Innkeeper.':'Reception open')+' · '+busy+'/2 rooms occupied · '+ready+' ready · '+(inn?.price??6)+' gold for room & supper.';}
export function innSettlementGuest(d:IslandDevelopment,at:number){return d.inn?.reviews.find(r=>r.score>=4&&!r.settlement&&r.at+60000<=at&&at-r.at<=4800000&&!d.population.citizens?.some(c=>c.name===r.name)&&!d.residents.some((w,i)=>residentPresent(d,i)&&(w.citizen?.name??islandCottages[i].resident)===r.name));}
/** Conditions a guest can act on before booking or at the counter. */
export function innGuestProblem(d:IslandDevelopment,at:number,budget:number){
 const inn=d.inn;
 if(!inn?.rooms.some(room=>room.ready&&!room.guest&&room.preparedAt<=at))return 'room-stock' as const;
 if(inn.price>budget)return 'room-price' as const;
 if(innStaff(d,at)<0)return 'reception' as const;
}

export function innAction(h:{x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree:string;combatLoot?:string},payload:unknown,now=Date.now()){
 const d=islandDevelopment(h),p=payload as {action?:unknown;price?:unknown},point=innPoint(d);
 const fromReport=p?.action==='inn-lower-from-report';
 const nearInn=point&&Math.min(Math.hypot(h.x-point.x,h.z-point.z),Math.hypot(h.x-islandHall.board.x,h.z-islandHall.board.z))<=4;
 if(!point||!(fromReport?personalIslandRegion(h.x,h.z):nearInn)||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return {ok:false,message:fromReport?'Stand on foot in your kingdom to update the room price.':'Manage the Inn beside its reception or your Town Hall board.'};
 let price:number;
 if(fromReport){
  const target=recommendedRoomPrice(d.visitors.hospitalityChoices,d.inn?.price??6,now);
  if(target===undefined)return {ok:false,message:'The room price already fits the latest feedback, or the feedback expired.'};
  price=target;
 }else{
  if(p?.action!=='inn-price'||!Number.isInteger(p.price)||Number(p.price)<1||Number(p.price)>20)return {ok:false,message:'Choose a whole room price from 1 to 20 gold.'};
  price=Number(p.price);
 }
 (d.inn??=newKingdomInn()).price=price;
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 return {ok:true,message:'Inn price saved · '+price+' gold per room with supper.'};
}
