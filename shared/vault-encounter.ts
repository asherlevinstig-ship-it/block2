import {CryptDuel,cryptWindup,cryptRecovery} from './crypt-duel';
import {ArchiveExploration,newArchiveState,type ArchiveState} from './archive-exploration';
import {inEntranceArena,atEntranceThreshold,gatekeeperRadius} from './vault-entrance';
import {SanctumGuardian,guardianWindup,guardianRecovery} from './sanctum-guardian';
import {vaultShotBlock} from './vault-cover';
export {vaultShotBlock} from './vault-cover';
import type {Goblin,CombatHero} from './combat';
import {dungeonPillars,dungeonWalkable,inDungeon} from './dungeon-layout';
import {chamberIds,chamberForEnemy,isChamberEnemy,inChamber,newChamberState,chamberCaches,type ChamberId,type ChamberState} from './vault-chambers';
import {readCombatLoot} from './combat-loot';
import {addPersonalDrop} from './loot-drops';
import {segmentDistance} from './camp-layout';
type Point={x:number;z:number};
export const vaultSentinels=[{kind:'vault-warden' as const,x:-4,z:238,health:140},{kind:'vault-channeler' as const,x:5,z:227,health:95}];
export const isVaultEnemy=(e:{kind:string})=>e.kind==='vault-warden'||e.kind==='vault-channeler';
export const isDungeonEnemy=(e:{kind:string})=>e.kind==='vault-gatekeeper'||isVaultEnemy(e)||isChamberEnemy(e);
export const inVaultArena=(p:Point)=>Math.abs(p.x)<14.4&&p.z>219.6&&p.z<251;
export const vaultWindup=(e:{kind:string;strike:string})=>e.kind==='vault-gatekeeper'?(e.strike==='sweep'?2000:1700):e.kind==='vault-archon'?guardianWindup(e):e.kind==='vault-wisp'?1550:e.kind==='vault-revenant'?cryptWindup(e):e.kind==='vault-channeler'?1800:e.strike==='sweep'?1600:1400;
export const vaultRecovery=(e:{kind:string;trail?:string;strike?:string})=>e.kind==='vault-gatekeeper'?2400:e.kind==='vault-archon'?guardianRecovery(e):e.kind==='vault-wisp'?1600:e.kind==='vault-revenant'?cryptRecovery({strike:e.strike??''}):e.kind==='vault-channeler'?1800:2100;
export type VaultState={sides?:{enabled:true;wards:Record<string,number>};round:number;status:'idle'|'active'|'cleared';startedAt:number;clearedAt:number;entrance:ChamberState;archive:ArchiveState;rooms:Record<ChamberId,ChamberState>};
export const newVaultState=():VaultState=>({round:1,status:'idle',startedAt:0,clearedAt:0,entrance:newChamberState(),archive:newArchiveState(),rooms:{archive:newChamberState(),crypt:newChamberState(),sanctum:newChamberState()}});
export function readVaultState(raw:string|undefined):VaultState{try{const s=JSON.parse(raw??'');if(s&&Number.isFinite(s.round)&&['idle','active','cleared'].includes(s.status)&&Number.isFinite(s.clearedAt))return {...s,entrance:s.entrance??newChamberState(),archive:s.archive??newArchiveState(),rooms:{archive:s.rooms?.archive??newChamberState(),crypt:s.rooms?.crypt??newChamberState(),sanctum:s.rooms?.sanctum??newChamberState()}};}catch{}return newVaultState();}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);


export class VaultEncounter{
 rewards=true;
 enableSideChallenges(){this.state.sides??={enabled:true,wards:{}};}
 sideMask(){return (this.state.rooms.archive.status==='cleared'?1:0)|(this.state.rooms.crypt.status==='cleared'?2:0);}
 sideContributorIds(id:ChamberId){return [...(this.roomContributors.get(id)??[])];}
 sideDamageMultiplier(e:{kind:string}){return this.state.sides?.enabled&&this.state.rooms.crypt.status==='cleared'&&e.kind==='vault-archon'?1.15:1;}
 absorbSideWard(id:string,source:{kind?:string},amount:number){const side=this.state.sides;if(!side?.enabled||this.state.rooms.archive.status!=='cleared'||source.kind!=='vault-archon')return {remaining:amount,absorbed:0};const remaining=side.wards[id]??20,absorbed=Math.min(remaining,Math.max(0,amount));side.wards[id]=remaining-absorbed;return {remaining:amount-absorbed,absorbed};}

 readonly archive=new ArchiveExploration();
 private guardian=new SanctumGuardian();private crypt=new CryptDuel();private entranceRetreat:number|undefined;private entranceReset=false;
 takeEntranceReset(){const reset=this.entranceReset;this.entranceReset=false;return reset;}
 readonly state=newVaultState();private emptySince:number|undefined;private retreatSince:number|undefined;private count=new Map<number,number>();private seekUntil=new Map<number,number>();private evadeUntil=new Map<number,number>();
 private roomRetreat=new Map<ChamberId,number>();private roomContributors=new Map<ChamberId,Set<string>>();private pendingResets=new Set<ChamberId>();private contacts=new Map<number,Set<string>>();
 archiveAction(id:string,h:CombatHero,node:unknown,now=Date.now()){return this.archive.action(id,h,node,this.state.rooms.archive,this.state.archive,now);}
 updateArchive(players:ReadonlyMap<string,CombatHero>,now:number,hurt:(id:string,h:CombatHero,amount:number,from:Point)=>void,dodging:(h:CombatHero)=>boolean){const room=this.state.rooms.archive;if(this.archive.update(players,room,this.state.archive,now,hurt,dodging)){room.status='cleared';room.clearedAt=now;this.roomContributors.set('archive',new Set(this.archive.contributors));this.reward('archive',players,now);}}
 takeRoomResets(){const ids=new Set(this.pendingResets);this.pendingResets.clear();return ids;}
 noteDefeat(e:Goblin,contributors:Map<string,number>){const id=chamberForEnemy(e);if(!id)return;const ids=this.roomContributors.get(id)??new Set<string>();for(const player of contributors.keys())ids.add(player);this.roomContributors.set(id,ids);}
 private reward(id:ChamberId,players:ReadonlyMap<string,CombatHero>,now:number){if(!this.rewards)return;const cache=chamberCaches[id];for(const key of this.roomContributors.get(id)??[]){const h=players.get(key);if(!h||h.health<=0||distance(h,cache)>36)continue;const b=readCombatLoot(h.combatLoot),sabre=id==='sanctum'&&!b.bag.sabre&&!b.drops.some(d=>d.sabre),armour=id==='crypt'&&!b.armour.owned.includes('guard')&&!b.drops.some(d=>d.armour==='guard');addPersonalDrop(b.drops,{id:`vault-room:${id}:${now}:${this.state.round}:${key}`,at:now,...cache,gold:id==='sanctum'?(sabre?80:110):id==='archive'?24:armour?30:50,scrap:id==='sanctum'?8:id==='archive'?4:5,leather:id==='sanctum'?4:id==='archive'?1:2,sabre:sabre?1:0,hits:0,precise:0,counter:0,breaker:0,...(armour?{armour:'guard' as const}:{})});h.combatLoot=JSON.stringify(b);}this.roomContributors.delete(id);}
 /** Clear once; reset only after a retreat or when the entire dungeon has been empty for a minute. */
 sync(enemies:readonly Goblin[],players:ReadonlyMap<string,CombatHero>,now:number){
  const pair=enemies.filter(isVaultEnemy);if(pair.length<2)return false;
  const visitors=[...players.values()].filter(h=>h.health>0&&inDungeon(h.x,h.z)),fighters=visitors.filter(inVaultArena);
  let reset=false,emptyReset=false;
  if(!visitors.length){this.emptySince??=now;if(now-this.emptySince>=60000){reset=this.state.status!=='idle'||this.state.entrance.status!=='idle';emptyReset=reset;}}else this.emptySince=undefined;
  if(this.state.status==='active'&&!fighters.length){this.retreatSince??=now;if(now-this.retreatSince>=8000)reset=true;}else this.retreatSince=undefined;
  if(reset){this.archive.reset(this.state.archive);const clearedEntrance={...this.state.entrance};this.entranceReset=emptyReset;this.entranceRetreat=undefined;Object.assign(this.state,newVaultState(),{round:this.state.round+1,...(!emptyReset?{entrance:clearedEntrance}:{})});this.count.clear();this.guardian.reset();this.crypt.reset();this.seekUntil.clear();this.evadeUntil.clear();this.contacts.clear();this.retreatSince=undefined;this.roomContributors.clear();this.roomRetreat.clear();for(const id of chamberIds)this.pendingResets.add(id);}
  const gatekeeper=enemies.find(e=>e.kind==='vault-gatekeeper'),entry=this.state.entrance;
  if(!gatekeeper){entry.status='cleared';}else if(!reset){
   if(gatekeeper.health===0&&entry.status!=='cleared'){entry.status='cleared';entry.clearedAt=now;}
   if(entry.status==='idle'&&visitors.some(atEntranceThreshold)){entry.status='active';entry.startedAt=now;}
   if(entry.status==='active'&&!visitors.some(inEntranceArena)){this.entranceRetreat??=now;if(now-this.entranceRetreat>=8000){Object.assign(entry,newChamberState());this.entranceReset=true;this.entranceRetreat=undefined;enemies.forEach((e,i)=>{if(e.kind==='vault-gatekeeper')this.count.delete(i);});}}else this.entranceRetreat=undefined;
  }
  if(!reset&&this.state.status==='active'&&pair.every(e=>e.health===0)){this.state.status='cleared';this.state.clearedAt=now;}
  if(this.state.status==='idle'&&this.state.entrance.status==='cleared'&&fighters.length){this.state.status='active';this.state.startedAt=now;}
  for(const id of chamberIds){const room=this.state.rooms[id],mobs=enemies.filter(e=>chamberForEnemy(e)===id),present=visitors.some(p=>inChamber(id,p));if(!mobs.length&&id!=='archive')continue;
   if(id!=='archive'&&room.status==='active'&&mobs.every(e=>e.health===0)){room.status='cleared';room.clearedAt=now;this.reward(id,players,now);}
   if(this.state.status==='cleared'&&room.status==='idle'&&present){room.status='active';room.startedAt=now;if(id==='archive')this.archive.reset(this.state.archive);}
   if(room.status==='active'&&!present){const since=this.roomRetreat.get(id)??now;this.roomRetreat.set(id,since);if(now-since>=8000){Object.assign(room,newChamberState());if(id==='archive')this.archive.reset(this.state.archive);if(id==='sanctum')this.guardian.reset();if(id==='crypt')this.crypt.reset();this.pendingResets.add(id);this.roomContributors.delete(id);enemies.forEach((e,i)=>{if(chamberForEnemy(e)===id){this.count.delete(i);this.contacts.delete(i);this.evadeUntil.delete(i);this.seekUntil.delete(i);}});}}else this.roomRetreat.delete(id);
  }
  for(const h of players.values()){h.vaultOpen=this.state.status==='cleared';h.vaultEntranceOpen=this.state.entrance.status==='cleared';}
  return reset;
 }
 update(e:Goblin,index:number,players:ReadonlyMap<string,CombatHero>,now:number,dt:number,move:(p:Point,speed:number)=>void,damage:(id:string,h:CombatHero,amount:number)=>void,dodged:(id:string,h:CombatHero)=>void,isDodging:(h:CombatHero)=>boolean,attack:(point:Point,blocked:boolean)=>void,homeOverride?:Point,override?:{arena:(p:Point)=>boolean;active:boolean}){
  if(!e.health||e.phase==='down')return;
  const home=homeOverride??vaultSentinels.find(s=>s.kind===e.kind)!,roomId=chamberForEnemy(e),arena=(p:Point)=>override?override.arena(p):e.kind==='vault-gatekeeper'?inEntranceArena(p):roomId?inChamber(roomId,p):inVaultArena(p),active=override?override.active:e.kind==='vault-gatekeeper'?this.state.entrance.status==='active':roomId?this.state.status==='cleared'&&this.state.rooms[roomId].status==='active':this.state.status==='active';
  if(e.kind==='vault-revenant'){this.crypt.update(e,players,active,home,now,dt,move,damage,dodged,isDodging,attack);return;}
  if(e.kind==='vault-archon'){this.guardian.update(e,players,active,now,dt,move,damage,dodged,isDodging,attack,home);return;}
  const eligible=[...players].filter(([,h])=>h.health>0&&(!h.rideMode||h.rideMode==='off')&&arena(h));
  const target=eligible.sort((a,b)=>distance(e,a[1])-distance(e,b[1]))[0]?.[1];
  const phase=(name:string)=>{e.phase=name;e.changedAt=now;};
  function steer(destination:Point,speed:number){const angle=Math.atan2(destination.x-e.x,destination.z-e.z),step=.65;let best:Point|undefined,cost=Infinity;for(const turn of [0,.6,-.6,1.2,-1.2]){const q={x:e.x+Math.sin(angle+turn)*step,z:e.z+Math.cos(angle+turn)*step};if(!arena(q)||!dungeonWalkable(q.x,q.z))continue;const score=distance(q,destination)+Math.abs(turn)*.025;if(score<cost){cost=score;best=q;}}if(best)move(best,speed);}
  if(!active||!target){if(distance(e,home)>.15){if(e.phase!=='return')phase('return');steer(home,3);}else if(e.phase!=='idle')phase('idle');return;}
  const ranged=e.kind==='vault-channeler'||e.kind==='vault-wisp',revenant=false,gap=distance(e,target);
  if(e.phase==='lunge'){
   const before={x:e.x,z:e.z},goal={x:e.aimX,z:e.aimZ};move(goal,12);const contacts=this.contacts.get(index)??new Set<string>();this.contacts.set(index,contacts);
   for(const [id,h] of eligible)if(!contacts.has(id)&&segmentDistance(h.x,h.z,before,e)<=.85){contacts.add(id);if(isDodging(h))dodged(id,h);else damage(id,h,27);}
   if(distance(e,goal)<.3||now-e.changedAt>=600||distance(before,e)<.01)phase('recover');return;
  }
  if(e.phase==='tell'){
   if(now-e.changedAt<vaultWindup(e))return;
   if(e.strike==='duel-lunge'){this.contacts.set(index,new Set());attack({x:e.aimX,z:e.aimZ},false);phase('lunge');return;}
   const hit=e.strike==='sweep'?{x:e.x,z:e.z}:{x:e.aimX,z:e.aimZ},blocked=ranged?vaultShotBlock(e,hit):undefined;attack(blocked??hit,!!blocked);if(blocked)this.seekUntil.set(index,now+3000);
   if(!blocked)for(const [id,h] of eligible){const radius=e.kind==='vault-gatekeeper'?gatekeeperRadius(e.strike):ranged?1.45:e.strike==='sweep'?3.9:revenant?2.8:2.3;if(distance(h,hit)>radius||vaultShotBlock(e,h))continue;if(isDodging(h))dodged(id,h);else damage(id,h,e.kind==='vault-gatekeeper'?(e.strike==='sweep'?14:18):e.kind==='vault-wisp'?14:ranged?20:revenant?34:e.strike==='sweep'?24:30);}
   this.evadeUntil.delete(index);phase('recover');return;
  }
  if(e.phase==='stagger')return;
  if(e.phase==='recover'&&now-e.changedAt<vaultRecovery(e))return;
  if(ranged&&gap<6.5&&!this.evadeUntil.has(index))this.evadeUntil.set(index,now+800);
  if(ranged&&(gap<6.5&&now<(this.evadeUntil.get(index)??0)||vaultShotBlock(e,target)&&now<(this.seekUntil.get(index)??0))){phase('chase');const away=gap<6.5?{x:e.x+(e.x-target.x),z:e.z+(e.z-target.z)}:{x:e.x+(target.z-e.z)*.6,z:e.z-(target.x-e.x)*.6};steer(away,2.7);e.heading=Math.atan2(target.x-e.x,target.z-e.z)*180/Math.PI;return;}
  const count=this.count.get(index)??0,next=revenant?(count%2?'cleave':'duel-lunge'):ranged?'arrow':count%2?'sweep':'cleave';
  if(gap>(ranged?15:next==='duel-lunge'?7:3.25)){if(e.phase!=='chase')phase('chase');steer(target,revenant?3.3:ranged?2.5:2.7);return;}
  phase('tell');this.count.set(index,count+1);e.strike=next;e.aimX=target.x;e.aimZ=target.z;e.heading=Math.atan2(target.x-e.x,target.z-e.z)*180/Math.PI;
 }
}
