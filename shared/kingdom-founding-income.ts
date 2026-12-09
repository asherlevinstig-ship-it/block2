import {recordProsperityTrade} from './kingdom-prosperity-record';
import {islandDevelopment,hallBuilt} from './island-development';
import {readCombatLoot} from './combat-loot';
import {islandDeparture} from './personal-island';
import {creditKingdomIncome,kingdomGoldRoom} from './resident-economy';
export const foundingOrder={wood:30,gold:90,point:{x:islandDeparture.x,z:islandDeparture.z},name:'Capital founding order'} as const;
export function foundingOrderAvailable(d:ReturnType<typeof islandDevelopment>){return d.economy.startedAt>0&&hallBuilt(d)&&!!d.kingdom.founding?.opening?.deliveryAt&&!d.kingdom.founding.capitalOrderAt;}
/** A single paid procurement order, never a passive grant or repeatable sale. */
export function fulfilFoundingOrder(h:{x:number;z:number;wood:number;gold:number;health:number;rideMode:string;castAt:number;woodcutTree:string;combatLoot?:string},at=Date.now()){
 const d=islandDevelopment(h),fail=(message:string)=>({ok:false,message});
 if(!foundingOrderAvailable(d))return fail('This founding order is unavailable or already delivered.');
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Finish your activity and deliver on foot.');
 if(Math.hypot(h.x-foundingOrder.point.x,h.z-foundingOrder.point.z)>3.2)return fail('Bring the timber to your public mooring.');
 if(!Number.isSafeInteger(h.wood)||h.wood<foundingOrder.wood)return fail('The capital order needs 30 timber.');
 if(kingdomGoldRoom(h,d,true)<foundingOrder.gold)return fail('Make room in your kingdom treasury before delivering.');
 if(!creditKingdomIncome(h,d,foundingOrder.gold,'capital-sale',at,true))return fail('The order payment could not be accepted.');
 recordProsperityTrade(d,'export',foundingOrder.gold,at,true);h.wood-=foundingOrder.wood;d.kingdom.founding!.capitalOrderAt=at;d.steward.nextAt=at;
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 return {ok:true,message:'Capital order delivered · −30 timber · +90 treasury gold. Your Steward can fund daily work. Build a cargo Dock for ongoing trade.'};
}
