import {islandDevelopment,type IslandDevelopment} from './island-development';
import {innPoint,innStaff} from './kingdom-inn';
import {dockPoint} from './kingdom-dock-activity';
import {residentPath,pointOnResidentPath} from './resident-navigation';
import {residentStreetReachable} from './resident-street-routes';
import {kingdomCashPosition} from './kingdom-finance';
import {readCombatLoot} from './combat-loot';
import {innMerchantOffer,type InnMerchant} from './inn-merchant-model';

/** Called at the current server time, outside historical worker catch-up. */
export function advanceInnMerchant(d:IslandDevelopment,at:number){
 const v=d.inn?.merchant,inn=innPoint(d),dock=dockPoint(d);
 if(v){
  if(v.outcome!=='offered')return false;
  const moved=!inn||!dock||Math.hypot(inn.x-v.inn.x,inn.z-v.inn.z)>2||Math.hypot(dock.x-v.dock.x,dock.z-v.dock.z)>2;
  if(moved||at>=v.leaveAt){v.outcome=moved?'cancelled':'expired';v.resolvedAt=at;return true;}return false;
 }
 if(!inn||!dock||!d.inn?.rooms.some(r=>r.ready&&!r.guest)||innStaff(d,at)<0)return false;
 if(!residentStreetReachable(d,dock,inn)||!residentStreetReachable(d,inn,dock))return false;
 const path=residentPath(d,dock,inn);if(path.length<2||path.length>256)return false;
 const length=path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i].x,p.z-path[i].z),0),walk=Math.max(6000,Math.ceil(length/1.8*1000));
 if(walk>120000)return false;
 const landAt=at+45000,offerAt=landAt+6000+walk,leaveAt=offerAt+600000,departAt=leaveAt+walk+6000;
 d.inn.merchant={startedAt:at,landAt,offerAt,leaveAt,departAt,endAt:departAt+45000,dock:{...dock},inn:{x:inn.x,z:inn.z},path,outcome:'offered',resolvedAt:0,stock:innMerchantOffer.quantity,earned:0};return true;
}
export function innMerchantPose(v:InnMerchant,at:number){
 const moving=at>=v.landAt+6000&&at<v.offerAt||at>=v.leaveAt&&at<v.departAt-6000;
 const returning=at>=v.leaveAt,path=returning?[...v.path].reverse():v.path;
 const start=returning?v.leaveAt:v.landAt+6000,end=returning?v.departAt-6000:v.offerAt;
 return {...pointOnResidentPath(path,Math.max(0,Math.min(1,(at-start)/(end-start)))),moving,visible:at>=v.landAt+6000&&at<v.departAt-6000&&v.outcome!=='cancelled'};
}
export function innMerchantStatus(v:InnMerchant|undefined,at:number){
 if(!v)return 'A travelling merchant visits once your Inn has a host, a ready room and a clear route from the Airship Dock.';
 if(v.outcome==='bought')return 'Bought 6 iron ore · 18 kingdom gold spent.';
 if(v.outcome==='declined')return 'Offer declined · Your gold is safe.';
 if(v.outcome==='cancelled')return 'Visit cancelled · The Inn or Dock moved. No gold spent.';
 if(at>=v.leaveAt||v.outcome==='expired')return 'Sable has left · Offer ended.';
 if(at<v.landAt)return 'Sable is arriving by airship.';
 if(at<v.offerAt)return 'Sable is walking from the Dock to your Inn.';
 return 'Sable is outside the Inn · Offer ends in '+Math.ceil((v.leaveAt-at)/60000)+' min.';
}
export function innMerchantBlock(d:IslandDevelopment,at:number){
 const v=d.inn?.merchant;if(!v||v.outcome!=='offered'||at<v.offerAt||at>=v.leaveAt)return 'This offer is not available now.';
 const inn=innPoint(d),dock=dockPoint(d);
 if(!inn||!dock||Math.hypot(inn.x-v.inn.x,inn.z-v.inn.z)>2||Math.hypot(dock.x-v.dock.x,dock.z-v.dock.z)>2||!residentStreetReachable(d,dock,inn)||!residentStreetReachable(d,inn,dock))return 'The merchant needs a clear route between your Inn and Dock.';
 if(d.survey.iron>999-innMerchantOffer.quantity)return 'Iron storage is full.';
 const cash=kingdomCashPosition(d);if(cash.available-innMerchantOffer.price<cash.payroll*2)return 'Keep your reserve and two paydays safe · Add kingdom gold first.';
 return '';
}
export function innMerchantAction(h:{x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree:string;combatLoot?:string},payload:unknown,at=Date.now()){
 const p=payload as {action?:unknown;visit?:unknown},d=islandDevelopment(h),v=d.inn?.merchant;
 const fail=(message:string)=>({ok:false,message});
 if(!v||p?.visit!==v.startedAt||!['buy','decline'].includes(String(p?.action)))return fail('Choose the current merchant offer.');
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Speak to Sable on foot after finishing your activity.');
 const pose=innMerchantPose(v,at);if(!pose.visible||pose.moving||Math.hypot(h.x-pose.x,h.z-pose.z)>4)return fail('Meet Sable outside your Inn.');
 if(v.outcome!=='offered'||at<v.offerAt||at>=v.leaveAt)return fail('This offer has already ended.');
 if(p.action==='buy'){const block=innMerchantBlock(d,at);if(block)return fail(block);d.economy.treasury-=innMerchantOffer.price;d.survey.iron+=innMerchantOffer.quantity;v.stock=0;v.earned=innMerchantOffer.price;v.outcome='bought';d.economy.ledger=[...d.economy.ledger,{at,kind:'contract-purchase' as const,amount:innMerchantOffer.price,payer:innMerchantOffer.name}].slice(-96);d.market.receipts=[...d.market.receipts,{at,side:'buy' as const,good:'ironOre' as const,quantity:6,gold:18,partner:innMerchantOffer.name,kingdom:d.visitorAccess.name,source:'npc' as const}].slice(-16);}
 else v.outcome='declined';
 v.resolvedAt=at;
 // The merchant still walks back and boards; accepting never teleports the actor.
 const walk=v.departAt-v.leaveAt;v.leaveAt=at+6000;v.departAt=v.leaveAt+walk;v.endAt=v.departAt+45000;
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 return {ok:true,message:p.action==='buy'?'6 iron ore delivered · −18 kingdom gold.':'Offer declined · No gold spent.'};
}
