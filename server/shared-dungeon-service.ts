import {coreWon} from '../shared/dungeon-core';
import {dungeonEquipmentRoll} from '../shared/dungeon-loot-model';
import {snapshotProfile} from '../shared/profile';
import {randomUUID} from 'node:crypto';
import {prepareSharedDungeon,prepareSharedSettlement,sharedDungeonSafe} from '../shared/shared-dungeon';
import {readIslandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';
import {dungeonAdvert} from '../shared/dungeon-adverts';
import {kingdomOrigin} from '../shared/kingdom-atlas';
import type {KingdomRunHandle} from './kingdom-dungeon-runs';
type Party={id:string;key:string;slot:number;hero:any};
type Lobby={host:string;revision:number;expiresAt:number;keys:string[]};
/** Host + one visiting ruler. Waiting is free; both fees commit together only at the gate. */
export class SharedDungeonService{
 private lobbies=new Map<string,Lobby>();
 constructor(private locks:Set<string>,private save:(rows:[string,any][])=>Promise<unknown>,private register:(run:KingdomRunHandle)=>void,private busy:(key:string)=>boolean=()=>false){}
 view(host:Party,parties:Party[],at:number){const lobby=this.lobbies.get(host.key);if(lobby&&lobby.expiresAt<=at)this.lobbies.delete(host.key);const current=this.lobbies.get(host.key);return {waiting:current?.keys.flatMap(key=>{const p=parties.find(p=>p.key===key);return p?[{kingdom:p.id,name:p.hero.name}]:[];})??[],expiresAt:current?.expiresAt??0};}
 leave(key:string,host:Party){const l=this.lobbies.get(host.key);if(l){l.keys=l.keys.filter(k=>k!==key);if(!l.keys.length)this.lobbies.delete(host.key);}return {ok:true,message:'Left the shared waiting group. No entry fee was charged.'};}
 async join(source:Party,host:Party,parties:Party[],revision:number,at:number){
  const fail=(message:string)=>({ok:false as const,message}),origin=kingdomOrigin(host.slot),local=(p:Party)=>({x:p.hero.x-origin.x,z:p.hero.z-origin.z+700}),d=readIslandDevelopment(readCombatLoot(host.hero.combatLoot).island),ad=dungeonAdvert(host.id,d.visitorAccess.name,host.hero.name,d);
  if(this.busy(source.key))return fail('Finish your current dungeon expedition first.');if(!ad||ad.questRank!=='E'||ad.revision!==revision)return fail('Shared runs require a current E-rank dungeon advert.');if(!sharedDungeonSafe(source.hero,local(source),host.hero,at))return fail('Meet the other player safely at the dungeon gate.');
  for(const [key,l]of this.lobbies)if(l.expiresAt<=at)this.lobbies.delete(key);for(const [key,l]of this.lobbies)if(key!==host.key&&l.keys.includes(source.key))return fail('Leave your other shared waiting group first.');
  let lobby=this.lobbies.get(host.key);if(lobby&&lobby.revision!==revision){this.lobbies.delete(host.key);return fail('Terms changed. Both players must join again.');}
  if(!lobby){if(this.lobbies.size>=64)return fail('Shared groups are busy. Try again shortly.');lobby={host:host.id,revision,expiresAt:at+120000,keys:[]};this.lobbies.set(host.key,lobby);}
  const others=lobby.keys.filter(k=>k!==host.key&&k!==source.key);if(source.key!==host.key&&others.length)return fail('A visiting kingdom already holds the guest place.');
  if(!lobby.keys.includes(source.key))lobby.keys.push(source.key);const crew=lobby.keys.map(key=>parties.find(p=>p.key===key)).filter((p):p is Party=>!!p);
  if(crew.length<2||!crew.some(p=>p.key===host.key))return {ok:true as const,waiting:true,message:'Waiting for '+(source.key===host.key?'one visiting ruler':'the host')+' at the gate. Entry is charged only when both join.',group:this.view(host,parties,at)};
  if(crew.some(p=>this.busy(p.key)))return fail('A party member already has an expedition in progress.');
  if(crew.some(p=>this.locks.has(p.key)))return fail('A party member is saving. Join again shortly.');for(const p of crew)this.locks.add(p.key);
  try{const ordered=[host,crew.find(p=>p.key!==host.key)!],id=randomUUID(),r=prepareSharedDungeon(host.hero,host.id,ordered.map(p=>({key:p.key,kingdom:p.id,hero:p.hero,local:local(p)})),id,revision,at);if(!r.ok)return r;
   const drafts=ordered.map(p=>[p.key,{...snapshotProfile(p.hero),gold:p.hero.gold-r.fee,combatLoot:p.key===host.key?r.ownerBook:p.hero.combatLoot}]as [string,any]);await this.save(drafts);for(const [key,h]of drafts){const actual=ordered.find(p=>p.key===key)!;Object.assign(actual.hero,{gold:h.gold,combatLoot:h.combatLoot});}
   const run:KingdomRunHandle={id,build:false,title:'Shared E-rank Â· '+d.visitorAccess.name,ownerKey:host.key,playerKey:host.key,snapshot:r.snapshot,returnPoint:{x:host.hero.x,z:host.hero.z},expiresAt:r.expiresAt,settling:false,ended:false,shared:{revision,crew:ordered.map(p=>({key:p.key,kingdom:p.id,name:p.hero.name,returnPoint:{x:p.hero.x,z:p.hero.z},left:false}))}};this.register(run);this.lobbies.delete(host.key);return {ok:true as const,message:'Shared E-rank expedition ready Â· One reward pool for both kingdoms.',run:id,travelKeys:ordered.map(p=>p.key)};
  }catch{return fail('Shared entry could not be saved. Both fees were restored.');}finally{for(const p of crew)this.locks.delete(p.key);}
 }
}
/** The room supplies its authoritative clear and actual combat contributors. */
export async function settleSharedRun(run:KingdomRunHandle,owner:any,heroes:Map<string,any>,contributors:Set<string>,cleared:boolean,at:number,locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,roll=dungeonEquipmentRoll(run.id)){
 if(run.core&&['choice','escaping','stand'].includes(run.core.phase))return {ok:false as const,message:'Finish the Guardian core choice or escape before settlement.'};if(run.core){cleared=coreWon(run.core);if(cleared)run.earnedAt??=run.core.guardianAt;else delete run.earnedAt;for(const c of run.shared?.crew??[])if(run.core.members.find(m=>m.id===c.key)?.status!=='escaped')c.left=true;}if(cleared&&at<=run.expiresAt)run.earnedAt??=at;if(!run.shared||run.ended||run.settling)return {ok:false as const,message:'This shared expedition has already settled.'};const keys=[...new Set([run.ownerKey,...heroes.keys()])];if(keys.some(k=>locks.has(k)))return {ok:false as const,message:'A party member is saving. Retry settlement.'};keys.forEach(k=>locks.add(k));run.settling=true;
 try{const hostId=run.shared.crew.find(c=>c.key===run.ownerKey)!.kingdom,r=prepareSharedSettlement(owner,hostId,run.id,run.snapshot,run.shared.crew,heroes,contributors,!!run.earnedAt||cleared&&at<=run.expiresAt,run.earnedAt??at,roll,run.sideRooms??0,run.core?.stand?.phase==='claimed'?'stand':run.core?.phase==='escaped'?'escaped':run.core?.phase==='lost'?'lost':undefined,run.defeats??[]);if(!r.ok)return r;
  const updates=new Map(r.updates);updates.set(run.ownerKey,r.owner);await save([...updates]);Object.assign(owner,{gold:r.owner.gold,combatLoot:r.owner.combatLoot});for(const [key,h]of updates){const actual=heroes.get(key);if(actual)Object.assign(actual,{gold:h.gold,combatLoot:h.combatLoot});}run.ended=true;return r;
 }catch{return {ok:false as const,message:'Shared settlement could not be saved. Rewards unchanged; retry at the portal.'};}finally{run.settling=false;keys.forEach(k=>locks.delete(k));}
}
