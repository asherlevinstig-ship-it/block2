import {visitorEscortOffer} from './visitor-escort';
import {visitorProject,recordVisitorHelp} from './visitor-help';
import {islandDevelopment,readIslandDevelopment,type IslandDevelopment} from './island-development';
import {readCombatLoot} from './combat-loot';
import {kingdomCashPosition} from './kingdom-finance';
import {contractNeeds} from './kingdom-contracts';
import {marketStock,marketCapacity,adjustMarketStock,marketGoods} from './kingdom-market';
import {exportReserve} from './kingdom-export-orders';
import {islandDeparture} from './personal-island';
import {quarryEncounter} from './resource-threat';
import {frontierParcels,ownedLandEdge} from './kingdom-territory-model';
import {builderSites} from './resident-building';
import type {VisitorCommission,VisitorCommissionBook} from './visitor-commission-model';

type Hero={name?:string;gold:number;wood:number;x:number;z:number;y?:number;health:number;rideMode:string;castAt?:number;woodcutTree?:string;hitAt?:number;combatLoot:string};
export type CommissionOffer=Omit<VisitorCommission,'acceptedBy'|'acceptedName'|'acceptedAt'|'expiresAt'|'contributedAt'|'clearedAt'>;
export type PublicVisitorCommission=CommissionOffer&{state:'open'|'active';acceptedBy?:string;acceptedName?:string;expiresAt?:number;ready?:boolean};
function funds(d:IslandDevelopment){const f=kingdomCashPosition(d);return Math.max(0,f.available-2*f.payroll);}
function ledger(d:IslandDevelopment,at:number,kind:'visitor-reward'|'visitor-refund',amount:number,payer:string){d.economy.ledger=[...d.economy.ledger,{at,kind,amount,payer}].slice(-96);}
function write(h:{combatLoot:string},d:IslandDevelopment){const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);}
const supported=['wood','stone','meals','vegetables','herbs','grain']as const;
/** Exactly one funded job, from a real encounter or present supply shortage. */
export function visitorCommissionOffer(h:{wood:number;combatLoot:string},d:IslandDevelopment,at:number,visitorId?:string):CommissionOffer|undefined{
 if(!d.steward.enabled||!d.hall.builtAt||d.hall.builtAt>at||d.hall.wood<30||d.visitorCommissions?.active)return;
 const budget=funds(d),escort=visitorEscortOffer(d,visitorId,at,budget);if(escort)return escort;const q=quarryEncounter(d,at),expanded=frontierParcels.some(p=>d.territory.claims.some(c=>c.id===p.id&&c.claimedAt<=at));
 if(q&&q.enemies.some(e=>e.health>0)&&budget>=20&&ownedLandEdge(d,q.point.x,q.point.z)<.9&&d.visitorCommissions?.last?.id!==q.id)return {id:q.id,kind:'quarry',title:'Clear the quarry wolves',reason:'Let residents return to '+q.name,point:{...q.point},reward:20,quantity:2,target:q.id};
 const needs=contractNeeds(h,d,at).filter(n=>supported.includes(n.good as any)&&n.missing>0);
 for(const need of needs){const good=need.good as NonNullable<VisitorCommission['good']>,price=good==='wood'||good==='stone'?2:good==='meals'?5:3,quantity=Math.min(expanded?8:4,need.missing,Math.floor(budget/price));if(!quantity)continue;
  const site=need.project&&builderSites(d).find(s=>s.key===need.project),target=site?site.key+':'+(d.projects.find(p=>p.id===site.key)?.placedAt??0):need.reason;
  const id='supply:'+good+':'+target+':'+Math.floor(at/900000);if(d.visitorCommissions?.last?.id===id)continue;
  // Compact islands turn in at the public mooring. Expanded occupied districts may receive supplies at their actual entrance.
  const point=expanded&&site&&ownedLandEdge(d,site.entrance.x,site.entrance.z)<.9?site.entrance:{x:islandDeparture.x,z:islandDeparture.z};
  return {id,kind:'supply',title:'Bring '+quantity+' '+(marketGoods.find(g=>g.id===good)?.name??good),reason:need.reason,point:{...point},reward:quantity*price,quantity,good,target,...(visitorProject(d,need.project)?{project:visitorProject(d,need.project)}:{})};
 }
}
export function publicVisitorCommission(h:{wood:number;combatLoot:string},d:IslandDevelopment,at:number,visitorId?:string):PublicVisitorCommission|undefined{
 const a=d.visitorCommissions?.active;if(a){if(at>=a.expiresAt)return;const {acceptedBy,acceptedName,expiresAt,contributedAt,clearedAt,acceptedAt,...offer}=a;return {...offer,state:'active',acceptedBy,acceptedName,expiresAt,ready:a.kind==='quarry'?!!clearedAt:a.kind==='escort'?a.escort?.phase==='delivered'&&!!contributedAt:undefined};}
 const offer=visitorCommissionOffer(h,d,at,visitorId);return offer?{...offer,state:'open'}:undefined;
}
export function expireVisitorCommission(d:IslandDevelopment,at:number){const b=d.visitorCommissions,a=b?.active;if(!a||at<a.expiresAt||d.economy.treasury>4294967295-a.reward)return false;d.economy.treasury+=a.reward;ledger(d,at,'visitor-refund',a.reward,'Expired visitor job');delete b!.active;return true;}
/** Only authoritative encounter damage evidence calls this, never a client completion packet. */
export function observeVisitorCommission(d:IslandDevelopment,encounter:string,participants:{kingdom:string;at:number}[],cleared:boolean,at:number){const a=d.visitorCommissions?.active;if(!a||a.kind!=='quarry'||a.target!==encounter||at>=a.expiresAt)return false;const hit=participants.find(p=>p.kingdom===a.acceptedBy&&p.at>=a.acceptedAt&&p.at<=at);let changed=false;if(hit&&hit.at>a.contributedAt){a.contributedAt=hit.at;changed=true;}if(cleared&&a.contributedAt&&!a.clearedAt){a.clearedAt=at;changed=true;}return changed;}
export function visitorCommissionAction(visitor:Hero,host:Hero,visitorId:string,p:any,at:number){
 const fail=(message:string)=>({ok:false as const,message}),d=readIslandDevelopment(readCombatLoot(host.combatLoot).island),own=readIslandDevelopment(readCombatLoot(visitor.combatLoot).island);
 if(!/^[a-f0-9]{24}$/i.test(visitorId)||visitor===host||visitor.health<=0||visitor.rideMode!=='off'||visitor.castAt||visitor.woodcutTree||visitor.y!==undefined&&(visitor.y<6||visitor.y>12)||visitor.hitAt&&at-visitor.hitAt<1500)return fail('Land safely on foot before taking a visitor job.');
 const dock=Math.hypot(visitor.x-islandDeparture.x,visitor.z-islandDeparture.z)<=9;
 if(p?.action==='refresh'){if(expireVisitorCommission(d,at))write(host,d);return {ok:true as const,message:'Visitor board checked.'};}
 if(expireVisitorCommission(d,at)){write(host,d);return {ok:true as const,message:'That visitor job expired. Its unused reward was returned.'};}
 const book:VisitorCommissionBook=d.visitorCommissions??={},a=book.active;
 if(p?.action==='accept'){
  if(!dock)return fail('Accept the visitor job at the public mooring.');
  const offer=visitorCommissionOffer(host,d,at,visitorId);if(!offer||offer.id!==p.id||offer.reward!==p.reward)return fail('That job changed or another visitor took it. Check the dock board.');
  d.economy.treasury-=offer.reward;ledger(d,at,'visitor-reward',offer.reward,'Visitor job reward reserved');book.active={...offer,acceptedBy:visitorId,acceptedName:(visitor.name??'Visitor').slice(0,40),acceptedAt:at,expiresAt:at+900000,contributedAt:0,clearedAt:0};d.visitorCommissions=book;write(host,d);return {ok:true as const,message:'Job accepted · '+offer.reward+' gold reserved. You have 15 minutes.'};
 }
 if(!a||a.id!==p?.id||a.acceptedBy!==visitorId)return fail('Accept this job before turning it in.');
 if(p.action==='cancel'){if(a.kind==='escort'&&a.escort?.phase==='defending')return fail('The shipment is under attack. Finish protecting it first.');
  if(!dock)return fail('Return to the public mooring to cancel.');if(d.economy.treasury>4294967295-a.reward)return fail('The kingdom treasury is full. Your reward remains reserved.');d.economy.treasury+=a.reward;ledger(d,at,'visitor-refund',a.reward,'Cancelled visitor job');delete book.active;write(host,d);return {ok:true as const,message:'Job cancelled. The unused reward returned to the kingdom.'};
 }
 if(p.action!=='complete')return fail('Choose a visitor job action.');
 if(visitor.gold>4294967295-a.reward)return fail('Your gold pouch is full.');
 let result='';
 if(a.kind==='escort'){
  if(!dock)return fail('Return to the public mooring to collect your escort reward.');if(a.escort?.phase!=='delivered'||!a.escort.deliveredAt||!a.contributedAt)return fail('Help stop the raiders and wait for the paid shipment to arrive safely.');result=a.escort.quantity+' '+(marketGoods.find(g=>g.id===a.escort!.good)?.name??'supplies')+' arrived safely · Shipment protected';
 }else if(a.kind==='quarry'){
  if(!dock)return fail('Return to the public mooring to collect your reward.');if(!a.contributedAt||!a.clearedAt)return fail('Help defeat the quarry wolves after accepting this job.');result='Quarry cleared · Residents can gather safely';
 }else{
  if(Math.hypot(visitor.x-a.point.x,visitor.z-a.point.z)>5)return fail('Bring the supplies to the marked delivery point.');
  const good=a.good!,need=contractNeeds(host,d,at).find(n=>n.good===good&&n.missing>=a.quantity);if(!need)return fail('These supplies are no longer needed. Cancel at the dock for a refund.');
  if(marketStock(visitor,own,good)-exportReserve(own,good)<a.quantity)return fail('Bring '+a.quantity+' spare supplies above your own kingdom reserves.');
  if(marketStock(host,d,good)+a.quantity>marketCapacity(host,d,good))return fail('This kingdom’s storage is full.');
  adjustMarketStock(visitor,own,good,-a.quantity);adjustMarketStock(host,d,good,a.quantity);write(visitor,own);result=a.quantity+' '+(marketGoods.find(g=>g.id===good)?.name??good)+' delivered · '+need.reason;
 }
 const trust=recordVisitorHelp(d,a,visitorId,own.visitorAccess.name==='Island Kingdom'?(visitor.name??'Visitor')+' Kingdom':own.visitorAccess.name,at);visitor.gold+=a.reward;book.last={id:a.id,at,name:a.acceptedName,reward:a.reward,result:result.slice(0,180)};delete book.active;d.steward.nextAt=at;write(host,d);return {ok:true as const,message:result+' · +'+book.last.reward+' gold'+(trust?' · Kingdom trust +8':''),completed:true as const};
}
