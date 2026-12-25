import {kingdomOrigin} from '../shared/kingdom-atlas';
import {satelliteOrigin} from '../shared/kingdom-satellite-model';
import {readCombatLoot} from '../shared/combat-loot';
import {snapshotProfile} from '../shared/profile';
import {islandDevelopment} from '../shared/island-development';
import {newGoblin} from '../shared/combat';
import type {GuildParty} from '../shared/adventurers-guild';
/** Stable combat indices, shared enemies, at most eight two-wolf encounters. */
export class MiningOutpostRaids{
 private wildlife=new Map<string,number[]>();
 private pool:{token:string;indices:number[]}[]=[];
 constructor(private room:any,private makeEnemy:()=>any){}
 update(parties:GuildParty[],at:number){
  for(const p of parties){const e=islandDevelopment(p.hero).steward.realmExpansion;if(!e||this.wildlife.has(p.id)||this.wildlife.size>=16)continue;const o=satelliteOrigin(kingdomOrigin(p.slot)),indices:number[]=[];for(const dx of [-8,8]){const point={x:o.x+dx,z:o.z-8},enemy=Object.assign(this.makeEnemy(),newGoblin(point,'boar'));this.room.state.goblins.push(enemy);indices.push(this.room.combat.addMiningEnemy(enemy,point));}this.wildlife.set(p.id,indices);}
  const raids=parties.flatMap(p=>{const d=islandDevelopment(p.hero),o=d.steward.miningOutpost,h=d.steward.raiderStronghold?.holding;return [...(o?.threatAt?[{token:p.id+':'+o.raid,o}]:[]),...(h?.threatAt?[{token:p.id+':stronghold:'+h.raid,o:h}]:[])];}),active=new Set(raids.map(r=>r.token)),cleared=new Set<string>();
  for(const slot of this.pool)if(slot.token&&!active.has(slot.token)){for(const index of slot.indices)this.room.combat.resetMiningEnemy(index,{x:0,z:-5000},false,at);slot.token='';}
  for(const raid of raids){
   let slot=this.pool.find(s=>s.token===raid.token);
   if(slot){if(slot.indices.every(i=>this.room.combat.goblins[i].health<=0))cleared.add(raid.token);continue;}
   slot=this.pool.find(s=>!s.token);if(!slot&&this.pool.length<8){slot={token:'',indices:[]};this.pool.push(slot);}if(!slot)continue;
   slot.token=raid.token;
   for(let i=0;i<2;i++){const point={x:raid.o.x+(raid.token.includes(':stronghold:')?(i?2:-2):(i?3:-3)),z:raid.o.z+(raid.token.includes(':stronghold:')?1:3)};if(slot.indices[i]===undefined){const enemy=Object.assign(this.makeEnemy(),newGoblin(point,'wolf'));this.room.state.goblins.push(enemy);slot.indices.push(this.room.combat.addMiningEnemy(enemy,point));}else this.room.combat.resetMiningEnemy(slot.indices[i],point,true,at);}
  }return cleared;
 }
 async fightStrongholds(parties:GuildParty[],locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number){for(const p of parties){if(locks.has(p.key)||!p.hero.combatLoot?.includes('"holding"'))continue;const d=islandDevelopment(p.hero),o=d.steward.raiderStronghold?.holding;if(!o?.threatAt||!o.enabled||!d.steward.enabled||o.guardHealth<=36||!o.crew.some(c=>c.role==='warden')||o.trip?.kind==='crew'||o.trip?.kind==='recall'||at-o.guardSwingAt<2000)continue;const slot=this.pool.find(s=>s.token===p.id+':stronghold:'+o.raid),index=slot?.indices.find(i=>{const g=this.room.combat.goblins[i];return g.health>0&&Math.hypot(g.x-o.x,g.z-o.z)<5;});if(index===undefined)continue;locks.add(p.key);try{o.guardHealth=Math.max(0,o.guardHealth-4);o.guardSwingAt=at;const draft={...snapshotProfile(p.hero),wood:p.hero.wood,combatLoot:JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d})};await save([[p.key,draft]]);const latest=readCombatLoot(p.hero.combatLoot);latest.island=d;p.hero.combatLoot=JSON.stringify(latest);this.room.combat.hitMiningEnemy(index,14,{x:o.x,z:o.z},at);}catch{}finally{locks.delete(p.key);}}}

}
