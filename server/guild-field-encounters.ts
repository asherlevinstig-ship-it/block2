import {postQuarryThreat,quarryCampView,observeQuarryCamp} from '../shared/resource-threat';
import {beginGuildField,stepGuildField} from '../shared/guild-field';
import {guildFieldActive,type GuildField} from '../shared/guild-field-model';
import {guildCitizenReady,type GuildParty} from '../shared/adventurers-guild';
import {islandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';
import {kingdomOrigin} from '../shared/kingdom-atlas';
import {groundCombatTarget} from '../shared/combat-presence';
import {newGoblin} from '../shared/combat';
type Slot={key:string;id:string;origin:{x:number;z:number};field:GuildField;indices:number[];active:boolean};
/** Four encounters / eight shared wolves maximum; durable NPC steps precede damage to shared enemies. */
export class GuildFieldEncounters{
 private slots:Slot[]=[];private nextTry=new Map<string,number>();
 constructor(private room:any,private makeEnemy:()=>any,private locks:Set<string>,private save:(rows:[string,any][])=>Promise<unknown>){}
 private bind(p:GuildParty,f:GuildField,at:number){let s=this.slots.find(s=>s.key===p.key&&s.id===(f.resourceQuest??f.id));if(s?.active)return s;s??=this.slots.find(s=>!s.active);if(!s&&this.slots.length>=4)return;if(!s){s={key:p.key,id:f.resourceQuest??f.id,origin:kingdomOrigin(p.slot),field:structuredClone(f),indices:[],active:true};this.slots.push(s);}Object.assign(s,{key:p.key,id:f.resourceQuest??f.id,origin:kingdomOrigin(p.slot),field:structuredClone(f),active:true});for(let i=0;i<2;i++){const e=f.enemies[i],point={x:s.origin.x+e.x,z:s.origin.z+e.z-700};if(s.indices[i]===undefined){const g=Object.assign(this.makeEnemy(),newGoblin(point,'wolf'),{health:e.health});this.room.state.goblins.push(g);const slot=s;s.indices.push(this.room.combat.addRaidEnemy(g,point,(enemy:any,players:ReadonlyMap<string,any>,now:number)=>{if(!slot.active){enemy.health=0;enemy.phase='down';return true;}const f=slot.field;if(f.phase==='return'||f.phase==='done'){enemy.phase='idle';return true;}const ex=enemy.x-slot.origin.x,ez=enemy.z-slot.origin.z+700,nearest=Math.min(Infinity,...f.actors.filter(a=>a.health>0&&f.phase==='fight').map(a=>Math.hypot(a.x-ex,a.z-ez)));if([...players.values()].some(h=>h.health>0&&groundCombatTarget(h)&&Math.hypot(h.x-enemy.x,h.z-enemy.z)<=Math.min(12,nearest))){return false;}const bite=f.enemies[i].attackAt;enemy.phase=now-bite<600?'tell':'idle';enemy.changedAt=bite;if(now-bite<1000)enemy.attackEvent=JSON.stringify({id:bite+i,at:bite,kind:'attack',x:enemy.x,z:enemy.z,fromX:enemy.x,fromZ:enemy.z,amount:0,strike:'lunge'});return true;}));}else{this.room.combat.resetMiningEnemy(s.indices[i],point,true,at);Object.assign(this.room.combat.goblins[s.indices[i]],{health:e.health,trail:'guild-field:'+f.id});}}return s;}
 async tick(parties:GuildParty[],at:number){
  let processed=0,failed=0,changed=0;const keys=new Set(parties.map(p=>p.key));for(const key of this.nextTry.keys())if(!keys.has(key))this.nextTry.delete(key);
  const active=new Set(parties.flatMap(p=>{if(!p.hero.combatLoot?.includes('"adventurersGuild"'))return [];const g=islandDevelopment(p.hero).adventurersGuild,f=g?.field,q=g?.resourceQuest;return [...(guildFieldActive(f)?[p.key+'|'+(f!.resourceQuest??f!.id)]:[]),...(q&&!q.clearedAt?[p.key+'|'+q.id]:[])];}));
  for(const s of this.slots)if(s.active&&!active.has(s.key+'|'+s.id)){s.active=false;for(const i of s.indices){this.room.combat.goblins[i].health=0;this.room.combat.goblins[i].phase='down';}}
  const sorted=parties.slice().sort((a,b)=>Number(this.slots.some(s=>s.active&&s.key===b.key))-Number(this.slots.some(s=>s.active&&s.key===a.key)));
  for(const p of sorted){
   if(processed>=4)break;if(this.locks.has(p.key)||!p.hero.combatLoot?.includes('"adventurersGuild"'))continue;const running=this.slots.some(s=>s.active&&s.key===p.key);if(!running&&(this.nextTry.get(p.key)??0)>at)continue;if(!running)this.nextTry.set(p.key,at+30000);
   const d=islandDevelopment(p.hero),g=d.adventurersGuild;if(!g)continue;const origin=kingdomOrigin(p.slot),near=[...this.room.state.players.values()].some((h:any)=>Math.hypot(h.x-origin.x,h.z-origin.z)<100),hasField=guildFieldActive(g.field),camp=quarryCampView(d);
   if(!hasField&&!near){const sleeping=this.slots.find(s=>s.active&&s.key===p.key);if(sleeping&&camp){processed++;this.locks.add(p.key);try{const actual=sleeping.indices.map(i=>this.room.combat.goblins[i]);if(observeQuarryCamp(d,actual,at)){const draft={...p.hero,combatLoot:JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d})};await this.save([[p.key,draft]]);p.hero.combatLoot=draft.combatLoot;changed++;}sleeping.active=false;for(const i of sleeping.indices){this.room.combat.goblins[i].health=0;this.room.combat.goblins[i].phase='down';}}catch{failed++;}finally{this.locks.delete(p.key);}}continue;}
   if(!running&&this.slots.filter(s=>s.active).length>=4)continue;processed++;this.locks.add(p.key);
   try{
    let dirty=near&&postQuarryThreat(d,at),f=guildFieldActive(g.field)?g.field:undefined;let view=f??quarryCampView(d),slot=view&&(!dirty||running)?this.bind(p,view,at):undefined;
    if(slot&&g.resourceQuest&&!g.resourceQuest.clearedAt){const actual=slot.indices.map(i=>{const e=this.room.combat.goblins[i];return {x:e.x-origin.x,z:e.z-origin.z+700,health:e.health};});dirty=observeQuarryCamp(d,actual,at)||dirty;}
    if(!f&&near&&g.orders?.enabled&&!g.training&&!g.mission&&!g.resourceQuest?.clearedAt){const result=beginGuildField(d,at,(d.population.citizens??[]).filter(c=>guildCitizenReady(d,c.id,at)),true);if(result.ok){dirty=true;f=g.field;}}
    let hits:ReturnType<typeof stepGuildField>=[];
    if(f){view=f;slot??=this.slots.find(s=>s.key===p.key&&s.id===(f!.resourceQuest??f!.id));if(slot){const actual=slot.indices.map(i=>{const e=this.room.combat.goblins[i];return {x:e.x-origin.x,z:e.z-origin.z+700,health:e.health};}),players=[...this.room.state.players.values()].filter((h:any)=>groundCombatTarget(h)).map((h:any)=>({x:h.x-origin.x,z:h.z-origin.z+700,health:h.health})),before=JSON.stringify(f);hits=stepGuildField(d,f,actual,players,at);dirty=before!==JSON.stringify(f)||dirty;if(f.resourceQuest)dirty=observeQuarryCamp(d,f.enemies,at)||dirty;}}
    if(!dirty)continue;
    const draft={...p.hero,combatLoot:JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d})};await this.save([[p.key,draft]]);p.hero.combatLoot=draft.combatLoot;changed++;
    view=guildFieldActive(g.field)?g.field:quarryCampView(d);if(view){slot=this.bind(p,view,at);if(slot){slot.field=structuredClone(view);for(const hit of hits)this.room.combat.hitRaidEnemy(slot.indices[hit.enemy],hit.damage,{x:origin.x+hit.from.x,z:origin.z+hit.from.z-700},at);}}
    else if(slot){slot.active=false;for(const i of slot.indices){this.room.combat.goblins[i].health=0;this.room.combat.goblins[i].phase='down';}}
   }catch{failed++;}finally{this.locks.delete(p.key);}
  }return {processed,failed,changed};
 }
}
