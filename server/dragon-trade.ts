import {snapshotProfile} from '../shared/profile';
import {islandDevelopment,type IslandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';
import {publicSupplyRequests} from '../shared/kingdom-supply-requests';
import {exportReserve} from '../shared/kingdom-export-orders';
import {nearMarketBoard} from '../shared/kingdom-market';
import {readCompanion} from '../shared/dragon-companion';
import {kingdomOrigin} from '../shared/kingdom-atlas';
import {dragonTradeDock} from '../shared/dragon-trade-work';
import {syncDragonCargoStone} from '../shared/dragon-cargo';
export type DragonTradeParty={id:string;key:string;slot:number;hero:any};
export type DragonTradeSave=(rows:[string,any][])=>Promise<unknown>;
export const dragonTradeDuration=30*60*1000;
const max=4294967295;
function draft(h:any){return {...snapshotProfile(h),x:h.x,z:h.z,health:h.health,rideMode:h.rideMode,castAt:h.castAt,woodcutTree:h.woodcutTree,fishCollection:h.fishCollection,combatLoot:h.combatLoot,gold:h.gold??0,wood:h.wood??0};}
function store(h:any,d:IslandDevelopment){const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);}
function local(h:any,p:DragonTradeParty){const o=kingdomOrigin(p.slot);return {...h,x:h.x-o.x,z:h.z-o.z+700};}
function idle(h:any){return h.health>0&&!h.castAt&&!h.woodcutTree&&['off','ground'].includes(h.rideMode);}
/** Stone and gold are held in the two saved profiles. No state is published before their atomic save. */
export async function transactDragonTrade(source:DragonTradeParty,target:DragonTradeParty|undefined,p:any,locks:Set<string>,save:DragonTradeSave,at:number){
 const fail=(message:string)=>({ok:false,message});
 if(!target||source.key===target.key||source.id===target.id)return fail('Choose a stone order from another kingdom.');
 if(locks.has(source.key)||locks.has(target.key))return fail('Trade is saving. Please retry.');
 locks.add(source.key);locks.add(target.key);
 try{
  const sh=draft(source.hero),bh=draft(target.hero),sd=islandDevelopment(sh),bd=islandDevelopment(bh),action=p?.action;
  let message='';
  if(action==='dragon-accept'){
   if(!idle(sh)||sh.rideMode!=='off'||!nearMarketBoard(local(sh,source),sd))return fail('Visit your own Market Board on foot to load a delivery.');
   const dragon=readCompanion(sh);if(!dragon||dragon.growth&&dragon.growth.stage!=='riding')return fail('A grown dragon is needed for a cargo flight.');
   if(sd.dragonCargo?.active)return fail('Deliver or cancel your current dragon cargo first.');
   if(bd.dragonTradeIncoming)return fail('Another dragon delivery is already reserved for this kingdom.');
   const quote=publicSupplyRequests(bh,bd,at).find(r=>r.good==='stone');
   if(!quote||quote.quantity!==p.quantity||quote.unitPrice!==p.price)return fail('This stone order changed. Refresh the requests.');
   if(!sd.steward.enabled||!dragonTradeDock(sd))return fail('Your kingdom needs a working Dock and Steward help.');
   if(sd.stone-exportReserve(sd,'stone')<quote.quantity)return fail('Gather more stone above your building and trade reserves.');
   const cargo=sd.dragonCargo??={receipts:[],mark:sd.stone};
   if(cargo.receipts.length>=8){const i=cargo.receipts.findIndex(r=>r.remaining===0);if(i<0)return fail('Use your earlier dragon stone before starting another shipment.');cargo.receipts.splice(i,1);}
   const gold=quote.quantity*quote.unitPrice,fee=Math.min(2,gold),origin=kingdomOrigin(target.slot);
   if(bd.economy.treasury<gold)return fail('The buyer no longer has enough gold. Refresh the requests.');
   syncDragonCargoStone(sd);sd.stone-=quote.quantity;syncDragonCargoStone(sd);bd.economy.treasury-=gold;
   bd.steward.contracts!.spending.push({at,gold});bd.steward.contracts!.spending=bd.steward.contracts!.spending.slice(-96);
   cargo.active={loadedAt:at,amount:quote.quantity,flownAt:0,offeredAt:0,outpostAt:0,trade:{buyer:target.id,buyerName:bd.visitorAccess.name,gold,fee,expiresAt:at+dragonTradeDuration,x:origin.x+quote.x,z:origin.z+quote.z-700}};
   bd.dragonTradeIncoming={supplier:source.id,trip:at,amount:quote.quantity,gold,fee,expiresAt:at+dragonTradeDuration,offeredAt:0,readyAt:0,worker:''};
   message=quote.quantity+' stone loaded → '+bd.visitorAccess.name+'. Fly to its Dock. Your kingdom earns '+(gold-fee)+' gold; you earn '+fee+' on unloading.';
  }else{
   const a=sd.dragonCargo?.active,r=bd.dragonTradeIncoming;
   if(!a?.trade||!r||a.trade.buyer!==target.id||r.supplier!==source.id||a.loadedAt!==r.trip||a.amount!==r.amount||a.trade.gold!==r.gold||a.trade.fee!==r.fee)return fail('This delivery is no longer reserved.');
   const dock=dragonTradeDock(bd),actor=local(sh,target),near=!!dock&&idle(sh)&&Math.hypot(actor.x-dock.x,actor.z-dock.z)<=7;
   if(action==='dragon-cancel'||action==='dragon-expire'){
    if(action==='dragon-expire'&&at<r.expiresAt)return fail('This delivery has not expired.');
    if(sd.stone>max-a.amount||bd.economy.treasury>max-r.gold)return fail('Make room for the returned stone or gold.');
    syncDragonCargoStone(sd);sd.stone+=a.amount;sd.dragonCargo!.mark=sd.stone;bd.economy.treasury+=r.gold;
    const spending=bd.steward.contracts?.spending,index=spending?.findIndex(s=>s.at===r.trip&&s.gold===r.gold)??-1;if(spending&&index>=0)spending.splice(index,1);
    delete sd.dragonCargo!.active;delete bd.dragonTradeIncoming;bd.steward.nextAt=0;
    message='Dragon order cancelled. Stone returned to your kingdom; the buyer’s gold was refunded.';
   }else if(action==='dragon-refresh'){
    if(!dock||at>=r.expiresAt)return fail('Waiting for a working Dock.');const origin=kingdomOrigin(target.slot);a.trade.x=origin.x+dock.x;a.trade.z=origin.z+dock.z-700;a.offeredAt=r.offeredAt=r.readyAt=0;r.worker='';bd.steward.nextAt=0;message='Delivery Dock moved · Your flight marker has been updated.';
   }else if(action==='dragon-offer'){
    if(at>=r.expiresAt)return fail('Delivery expired. Cancel it to return the stone and gold.');
    if(!near)return fail('Land beside the buyer’s Airship Dock.');if(!a.flownAt)return fail('Fly your dragon with this shipment before unloading.');
    if(r.offeredAt)return fail('The buyer’s Steward is already arranging unloading.');
    a.offeredAt=r.offeredAt=at;bd.steward.nextAt=0;
    message='Delivery ready. Stay beside the Dock while a resident unloads your dragon.';
   }else if(action==='dragon-settle'){
    if(at>=r.expiresAt||!near||!a.flownAt||!r.offeredAt||!r.readyAt||r.readyAt>at||!bd.steward.enabled)return fail('Waiting for a resident and your landed dragon at the Dock.');
    if(bd.stone>max-a.amount||sd.economy.treasury>max-(r.gold-r.fee)||sh.gold>max-r.fee)return fail('Unloading paused. Make room for the stone or gold.');
    syncDragonCargoStone(bd);bd.stone+=a.amount;if(bd.dragonCargo)bd.dragonCargo.mark=bd.stone;
    sd.economy.treasury+=r.gold-r.fee;sh.gold+=r.fee;
    sd.economy.ledger.push({at,kind:'market-sale',amount:r.gold-r.fee});sd.economy.ledger=sd.economy.ledger.slice(-96);
    const c=bd.steward.contracts;if(c){c.sequence=Math.min(1e9,c.sequence+1);c.history.push({id:c.sequence,at,good:'stone',quantity:a.amount,gold:r.gold,supplierName:sd.visitorAccess.name});c.history=c.history.slice(-8);c.status=r.worker+' unloaded '+a.amount+' stone by dragon.';}
    sd.dragonCargo!.receipts.push({at,amount:a.amount,remaining:0,worker:r.worker,uses:[],trade:{buyerName:a.trade.buyerName,kingdomGold:r.gold-r.fee,deliveryGold:r.fee}});
    message=r.worker+' unloaded '+a.amount+' stone. Kingdom +'+(r.gold-r.fee)+' gold · You +'+r.fee+' gold.';
    delete sd.dragonCargo!.active;delete bd.dragonTradeIncoming;bd.steward.nextAt=0;
   }else return fail('Choose a dragon delivery action.');
  }
  store(sh,sd);store(bh,bd);await save([[source.key,sh],[target.key,bh]]);
  source.hero.combatLoot=sh.combatLoot;source.hero.gold=sh.gold;target.hero.combatLoot=bh.combatLoot;
  return {ok:true,message};
 }catch{return fail('The delivery could not be saved. Stone and gold remain safe. Please retry.');}
 finally{locks.delete(source.key);locks.delete(target.key);}
}

/** A reset/deleted carrier cannot keep the buyer’s escrow forever. Called only after the world confirms its trip is absent. */
export async function refundOrphanDragonTrade(target:DragonTradeParty,locks:Set<string>,save:DragonTradeSave,at:number){if(locks.has(target.key))return false;locks.add(target.key);try{const h=draft(target.hero),d=islandDevelopment(h),r=d.dragonTradeIncoming;if(!r||at<r.expiresAt||d.economy.treasury>max-r.gold)return false;d.economy.treasury+=r.gold;const spending=d.steward.contracts?.spending,index=spending?.findIndex(s=>s.at===r.trip&&s.gold===r.gold)??-1;if(spending&&index>=0)spending.splice(index,1);delete d.dragonTradeIncoming;d.steward.nextAt=0;store(h,d);await save([[target.key,h]]);target.hero.combatLoot=h.combatLoot;return true;}catch{return false;}finally{locks.delete(target.key);}}
