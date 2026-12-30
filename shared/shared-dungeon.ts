import {earnDungeonShard} from './dungeon-shards';
import type {DungeonDefeat} from './dungeon-results-model';
import {coreRewardTerms,lastStandRewardTerms,coreEquipmentRoll} from './dungeon-core';
import {dungeonSideTerms} from './dungeon-side-rooms';
import {rollDungeonEquipment,dungeonEquipmentRoll,addDungeonWeapon} from './dungeon-loot-model';
import {snapshotProfile} from './profile';
import {readCombatLoot} from './combat-loot';
import {readIslandDevelopment} from './island-development';
import {admitDungeonRun,nearKingdomDungeon,settleDungeonRun} from './kingdom-dungeon';
import {dungeonAdvert} from './dungeon-adverts';
import {recordAidTrust} from './kingdom-trade-trust';
import type {DungeonSnapshot} from './kingdom-dungeon-model';
export type SharedDelver={key:string;kingdom:string;name:string;returnPoint:{x:number;z:number};left:boolean};
export type SharedDungeon={crew:SharedDelver[];revision:number};
export function sharedDungeonSafe(h:any,local:{x:number;z:number},host:any,at:number){const d=readIslandDevelopment(readCombatLoot(host.combatLoot).island);return nearKingdomDungeon(local,d)&&h.health>0&&h.rideMode==='off'&&!h.castAt&&!h.woodcutTree&&(!h.hitAt||at-h.hitAt>=2500)&&(!h.pvpAt||at-h.pvpAt>=8000)&&(!h.swingAt||at-h.swingAt>=1200);}
/** Admission drafts are saved together by the server. One clear pool, two entry fees, one operating cost. */
export function prepareSharedDungeon(owner:any,hostId:string,crew:{key:string;kingdom:string;hero:any;local:{x:number;z:number}}[],runId:string,revision:number,at:number){
 const d=readIslandDevelopment(readCombatLoot(owner.combatLoot).island),ad=dungeonAdvert(hostId,d.visitorAccess.name,owner.name,d),fail=(message:string)=>({ok:false as const,message});
 if(!ad||ad.questRank!=='E'||ad.revision!==revision)return fail('Choose a currently advertised E-rank dungeon and review its latest terms.');
 if(crew.length!==2||new Set(crew.map(c=>c.key)).size!==2||new Set(crew.map(c=>c.kingdom)).size!==2||!crew.some(c=>c.kingdom===hostId))return fail('This run needs the host and one visiting kingdom.');
 if(crew.some(c=>!sharedDungeonSafe(c.hero,c.local,owner,at)||c.hero.gold<ad.fee))return fail('Both players must stand safely at the gate with the entry fee.');
 if(d.economy.treasury+ad.fee*2>4294967295)return fail('The host treasury needs room for both entry fees.');
 const admitted=admitDungeonRun(d,crew.map(c=>c.hero.name).join(' + '),runId,'human',at,ad.bounty?{contract:ad.bounty.id,kingdom:crew.find(c=>c.kingdom!==hostId)!.kingdom}:undefined);if(!admitted.ok)return admitted;
 d.economy.treasury+=ad.fee;d.dungeon.income+=ad.fee;admitted.run.party={mode:'players',host:hostId,members:crew.map(c=>({kingdom:c.kingdom,name:c.hero.name.slice(0,40),contributed:false,gold:0,scrap:0,xp:0})),entryGold:ad.fee*2,operatingCost:admitted.run.snapshot.cost,hostCut:0,kingdomGold:0,unclaimedGold:0,returnedAt:0};
 const book=readCombatLoot(owner.combatLoot);book.island=d;return {ok:true as const,ownerBook:JSON.stringify(book),fee:ad.fee,snapshot:admitted.run.snapshot,expiresAt:admitted.run.expiresAt};
}
/** A shared room calls this only after its authoritative Guardian clear. No individual loot pool is duplicated. */
export function prepareSharedSettlement(owner:any,hostId:string,id:string,snapshot:DungeonSnapshot,crew:SharedDelver[],heroes:Map<string,any>,contributors:Set<string>,cleared:boolean,at:number,roll=dungeonEquipmentRoll(id),sideRooms=0,core?:'escaped'|'lost'|'stand',defeats?:DungeonDefeat[]){
 const h:any={...snapshotProfile(owner),combatLoot:owner.combatLoot,gold:owner.gold},result=settleDungeonRun(h,undefined,id,cleared,at,1,crew.some(c=>c.kingdom!==hostId&&!c.left&&contributors.has(c.key)&&heroes.has(c.key)),sideRooms,core,defeats);if(!result.ok)return {ok:false as const,message:result.message};const d=readIslandDevelopment(readCombatLoot(h.combatLoot).island),run=d.dungeon.runs.find(r=>r.id===id)!;if(!run.party||run.party.mode!=='players')return {ok:false as const,message:'Shared party record is missing.'};
 const terms=lastStandRewardTerms(coreRewardTerms(dungeonSideTerms(snapshot,result.sideRooms),result.core==='escaped'),result.lastStand===true),pool=result.cleared?terms.gold-Math.floor(terms.gold*terms.share/100):0,updates=new Map<string,any>(),rows=run.party.members;let paid=0;const eligible=crew.filter(c=>!c.left&&contributors.has(c.key)&&heroes.has(c.key));const equipment=result.cleared?rollDungeonEquipment(result.core==='escaped'?terms:snapshot,coreEquipmentRoll(snapshot,roll,result.core==='escaped')):{sabre:0},rareKey=eligible[Math.min(eligible.length-1,Math.floor(dungeonEquipmentRoll(id+':recipient')*eligible.length))]?.key;
 for(const [i,c]of crew.entries()){const row=rows[i];row.left=c.left||undefined;const actual=heroes.get(c.key),good=!!result.cleared&&!c.left&&contributors.has(c.key)&&!!actual;row.contributed=good;row.gold=good?Math.floor(pool/crew.length)+(i<pool%crew.length?1:0)+(c.kingdom!==hostId?(result.bounty??0):0):0;row.scrap=good?Math.floor(terms.scrap/crew.length)+(i<terms.scrap%crew.length?1:0):0;const draft:any=actual?{...snapshotProfile(actual),gold:actual.gold,combatLoot:actual.combatLoot}:undefined;
  if(draft&&good){const loot=readCombatLoot(draft.combatLoot);if(draft.gold>65535-row.gold||loot.bag.scrap>65535-row.scrap||c.key===rareKey&&equipment.sabre>0&&loot.bag.sabre>=65535)return {ok:false as const,message:'Make room in both playersâ€™ gold and loot before settling.'};draft.gold+=row.gold;loot.bag.scrap+=row.scrap;earnDungeonShard(loot,hostId,d.visitorAccess.name+' dungeon');if(c.key===rareKey){if(equipment.sabre)loot.bag.sabre++;if(equipment.weapon){try{const found=addDungeonWeapon(loot,equipment.weapon);row.weapon=equipment.weapon;row.salvage=found.scrap;row.scrap+=found.scrap;}catch{return {ok:false as const,message:'Make room for duplicate weapon salvage before settling.'};}}}draft.combatLoot=JSON.stringify(loot);updates.set(c.key,draft);paid+=row.gold;}
 }
 run.party.hostCut=result.cleared?Math.floor(terms.gold*terms.share/100):0;run.party.core=result.core;run.party.lastStand=result.lastStand;run.party.sideRooms=result.sideRooms||undefined;run.party.unclaimedGold=pool+(result.bounty??0)-paid;run.party.bounty=result.bounty??0;run.party.returnedAt=at;
 if(result.cleared&&eligible.length===2){const visitor=crew.find(c=>c.kingdom!==hostId)!;recordAidTrust(d,visitor.kingdom,visitor.name,'delved',at);const other=updates.get(visitor.key);if(other){const b=readCombatLoot(other.combatLoot),own=readIslandDevelopment(b.island);recordAidTrust(own,hostId,owner.name,'delved',at);b.island=own;other.combatLoot=JSON.stringify(b);}}
 const personal=updates.get(crew.find(c=>c.kingdom===hostId)!.key),b=readCombatLoot(personal?.combatLoot??h.combatLoot);if(personal){h.gold=personal.gold;updates.delete(crew.find(c=>c.kingdom===hostId)!.key);}b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true as const,owner:h,updates,party:run.party,cleared:!!result.cleared,message:result.cleared?(result.lastStand?'Last Stand cleared! Fixed party bonus split once.':result.core==='escaped'?'Core secured! Shared clear and core treasure split once.':'Shared dungeon cleared · Rewards split once.'):(core==='lost'?'Finale failed · Unbanked clear loot lost.':'Shared expedition ended without a clear.')};
}
