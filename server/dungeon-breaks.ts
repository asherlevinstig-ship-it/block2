import {advanceDungeonBreak,dungeonThreat,type DungeonBreak} from '../shared/dungeon-threat-model';
import {dungeonGateProject} from '../shared/kingdom-dungeon';import {islandDevelopment,type IslandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';import {snapshotProfile} from '../shared/profile';import {kingdomOrigin} from '../shared/kingdom-atlas';
import {newGoblin,type Goblin} from '../shared/combat';import {groundCombatTarget} from '../shared/combat-presence';
import {guardDuty} from '../shared/kingdom-guards';import {guardRaidDamage,guardRaidRetaliation} from '../shared/kingdom-guards-model';
import {islandProjectEntrance} from '../shared/island-planning';import {socialPointSafe} from '../shared/island-social';
type Party={id:string;key:string;slot:number;hero:any};
type Slot={party:Party;id:string;phase:DungeonBreak['phase'];indices:number[];active:boolean;center:{x:number;z:number};points:{x:number;z:number}[]};
/** Four reusable encounters, twelve enemies. No offline combat or speculative damage before a durable save. */
export class DungeonBreaks{
 private slots:Slot[]=[];private presence=new Set<string>();private strikes=new Map<string,number>();private sent=new Map<string,string>();
 constructor(private room:any,private makeEnemy:()=>any,private locks:Set<string>,private save:(rows:[string,any][])=>Promise<unknown>){}
 private deactivate(s:Slot){s.active=false;for(const i of s.indices){const g=this.room.combat.goblins[i];g.health=0;g.phase='down';}}
 private bind(p:Party,d:IslandDevelopment,at:number){const b=d.dungeon.break;if(!b||!['warning','active'].includes(b.phase)){const s=this.slots.find(s=>s.party.id===p.id);if(s)this.deactivate(s);return;}
  let s=this.slots.find(s=>s.party.id===p.id);s??=this.slots.find(s=>!s.active);if(!s&&this.slots.length>=4)return;
  const fresh=!s||s.id!==b.id||s.phase!==b.phase;
  if(!s){s={party:p,id:b.id,phase:b.phase,indices:[],active:true,center:{x:0,z:0},points:[]};this.slots.push(s);}Object.assign(s,{party:p,id:b.id,phase:b.phase,active:true});
  const gate=dungeonGateProject(d);if(!gate){this.deactivate(s);return;}const door=islandProjectEntrance(gate),o=kingdomOrigin(p.slot);s.center={x:o.x+door.x,z:o.z+door.z-700};
  for(let i=0;i<3;i++){let q={x:door.x+(i-1)*1.7,z:door.z+1.5};if(!socialPointSafe(d,q))q=door;const point={x:o.x+q.x,z:o.z+q.z-700};s.points[i]=point;
   if(s.indices[i]===undefined){const g=Object.assign(this.makeEnemy(),newGoblin(point));this.room.state.goblins.push(g);const slot=s;s.indices.push(this.room.combat.addRaidEnemy(g,point,(enemy:Goblin,players:ReadonlyMap<string,any>)=>{
    if(!slot.active||slot.phase!=='active'){enemy.health=0;enemy.phase='down';return true;}
    if(Math.hypot(enemy.x-slot.center.x,enemy.z-slot.center.z)>20){enemy.x=slot.points[i].x;enemy.z=slot.points[i].z;enemy.phase='idle';}
    return ![...players.values()].some(h=>h.health>0&&groundCombatTarget(h)&&Math.hypot(h.x-enemy.x,h.z-enemy.z)<=12);
   }));}
   const g=this.room.combat.goblins[s.indices[i]];if(fresh){this.room.combat.raidHome(s.indices[i],point);Object.assign(g,newGoblin(point),{health:b.phase==='active'?b.health[i]:0,phase:b.phase==='active'?'idle':'reserve',changedAt:at,trail:'dungeon-break:'+i+':'+b.id});}else g.health=Math.min(g.health,b.phase==='active'?b.health[i]:0);
  }
 }
 async tick(parties:Party[],guards:Map<string,any>,at:number){let changedAny=false;const seen=new Set<string>();
  // Active encounters first; a full pool leaves other sealed gates waiting safely.
  const ordered=parties.filter(p=>p.hero.combatLoot?.includes('"dungeon-gate"')).map(p=>{const d=islandDevelopment(p.hero),o=kingdomOrigin(p.slot),near=[...this.room.state.players.values()].some((h:any)=>h.health>0&&Math.hypot(h.x-o.x,h.z-o.z)<105);return {p,d,near};}).filter(v=>dungeonGateProject(v.d)&&(v.near||v.d.dungeon.break?.phase==='active')).sort((a,b)=>Number(b.d.dungeon.break?.phase==='active')-Number(a.d.dungeon.break?.phase==='active'));
  for(const {p,d,near} of ordered){if(near)seen.add(p.id);const warning=d.dungeon.break?.phase==='warning';if(!warning&&d.dungeon.break?.phase!=='active'&&d.dungeon.instability<100&&d.dungeon.condition>0){const slot=this.slots.find(s=>s.party.id===p.id&&s.active);if(slot)this.deactivate(slot);continue;}
   if(!this.slots.some(s=>s.party.id===p.id)&&this.slots.filter(s=>s.active).length>=4)continue;
   if(this.locks.has(p.key))continue;this.locks.add(p.key);
   try{const draft:any={...snapshotProfile(p.hero)},next=islandDevelopment(draft),b=next.dungeon.break,slot=this.slots.find(s=>s.party.id===p.id&&s.id===b?.id);let changed=false;const hits:{index:number;amount:number;from:any;guard:any;token:string}[]=[];
    if(b?.phase==='active'&&slot)for(let i=0;i<3;i++){const health=Math.max(0,this.room.combat.goblins[slot.indices[i]].health);if(health<b.health[i]){b.health[i]=health;changed=true;}}
    if(b?.phase==='active'&&slot&&near){for(const a of guards.values()){
     if(a.kingdom!==p.id||(a.defending??a.kingdom)!==p.id||!a.ready||at-(this.strikes.get(a.id)??0)<2000)continue;const i=next.residents.findIndex(w=>w.id===a.resident);if(i<0||!guardDuty(next,i,at))continue;
     const n=slot.indices.findIndex((index,j)=>b.health[j]>0&&Math.hypot(this.room.combat.goblins[index].x-a.x,this.room.combat.goblins[index].z-a.z)<3.5);if(n<0)continue;
     const kit=next.residents[i].guard!;b.health[n]=Math.max(0,b.health[n]-guardRaidDamage);b.guardStrikes++;kit.health=Math.max(0,a.health-guardRaidRetaliation);kit.hurtAt=at;kit.recoverAt=kit.health===0?at+60000:at;hits.push({index:slot.indices[n],amount:guardRaidDamage,from:{x:a.x,z:a.z},guard:a,token:a.id});changed=true;
    }}
    changed=advanceDungeonBreak(next.dungeon,at,near,near&&!this.presence.has(p.id)&&warning)||changed;
    if(changed){const book=readCombatLoot(draft.combatLoot);book.island=next;draft.combatLoot=JSON.stringify(book);await this.save([[p.key,draft]]);const latest=readCombatLoot(p.hero.combatLoot);latest.island=next;p.hero.combatLoot=JSON.stringify(latest);changedAny=true;for(const hit of hits){this.strikes.set(hit.token,at);hit.guard.swingAt=hit.guard.hitAt=at;this.room.combat.hitRaidEnemy(hit.index,hit.amount,hit.from,at);}}
    this.bind(p,changed?next:d,at);
   }finally{this.locks.delete(p.key);}
  }
  this.presence=seen;for(const s of this.slots)if(!parties.some(p=>p.id===s.party.id))this.deactivate(s);
  for(const id of this.strikes.keys())if(!guards.has(id))this.strikes.delete(id);
  for(const c of this.room.clients){const h=this.room.state.players.get(c.sessionId);if(!h)continue;for(const {p} of ordered){const o=kingdomOrigin(p.slot);if(Math.hypot(h.x-o.x,h.z-o.z)>105)continue;const g=islandDevelopment(p.hero).dungeon;if(!dungeonGateProject(islandDevelopment(p.hero)))continue;const t=dungeonThreat(g,at),key=c.sessionId+':'+p.id,value=t.stage+':'+g.break?.id+':'+g.break?.phase+':'+g.helpAt;if(this.sent.get(key)===value)continue;const first=!this.sent.has(key);this.sent.set(key,value);const recent=g.break&&at-g.break.phaseAt<120000;if(t.stage!=='safe'||!first)c.send('dungeon-threat',{message:recent&&g.break?.phase==='repelled'?'Dungeon break repelled. The gate stays closed until you reopen it.':recent&&g.break?.phase==='withdrawn'?'Escaped monsters withdrew. The damaged gate remains closed.':recent&&g.break?.phase==='averted'?'Dungeon break prevented. Containment restored.':t.label+' · '+t.hint});}}
  for(const key of this.sent.keys())if(!this.room.clients.some((c:any)=>key.startsWith(c.sessionId+':')))this.sent.delete(key);
  return changedAny;
 }
 threats(id:string){return this.slots.filter(s=>s.active&&s.phase==='active'&&s.party.id===id).flatMap(s=>s.indices.map(index=>{const g=this.room.combat.goblins[index];return {id:'dungeon-break:'+index,x:g.x,z:g.z,health:g.health};}).filter(g=>g.health>0));}
}
