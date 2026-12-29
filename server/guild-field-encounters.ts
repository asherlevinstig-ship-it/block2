import {observeVisitorCommission} from '../shared/visitor-commission';
import {postQuarryThreat,quarryCampView,observeQuarryCamp} from '../shared/resource-threat';
import {scoutQuarryDefence,observeQuarryDefence} from '../shared/quarry-defence';
import {quarryDefenceActive,type QuarryDefence} from '../shared/quarry-defence-model';
import {stepQuarryGuards} from '../shared/quarry-guard-combat';
import {pointOnResidentPath} from '../shared/resident-navigation';
import {beginGuildField,stepGuildField} from '../shared/guild-field';
import {guildFieldActive,type GuildField} from '../shared/guild-field-model';
import {guildCitizenReady,type GuildParty} from '../shared/adventurers-guild';
import {islandDevelopment,type IslandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';
import {kingdomOrigin} from '../shared/kingdom-atlas';
import {groundCombatTarget} from '../shared/combat-presence';
import {newGoblin} from '../shared/combat';
type Slot={key:string;kingdom:string;id:string;origin:{x:number;z:number};field:GuildField;approach?:QuarryDefence;indices:number[];active:boolean};
/** Four encounters / eight shared wolves maximum. Every NPC strike is saved before shared damage. */
export class GuildFieldEncounters{
 private slots:Slot[]=[];private nextTry=new Map<string,number>();private guards=new Map<string,any>();
 constructor(private room:any,private makeEnemy:()=>any,private locks:Set<string>,private save:(rows:[string,any][])=>Promise<unknown>){}
 private view(d:IslandDevelopment,at:number){const f=d.adventurersGuild?.field,camp=quarryCampView(d,at);return guildFieldActive(f)?f!.phase==='return'&&camp?camp:f:camp;}
 private bind(p:GuildParty,f:GuildField,at:number,d:IslandDevelopment){
  let s=this.slots.find(s=>s.key===p.key&&s.id===(f.resourceQuest??f.id));if(s?.active)return s;s??=this.slots.find(s=>!s.active);if(!s&&this.slots.length>=4)return;
  if(!s){s={key:p.key,kingdom:p.id,id:f.resourceQuest??f.id,origin:kingdomOrigin(p.slot),field:structuredClone(f),indices:[],active:true};this.slots.push(s);}
  const attack=d.adventurersGuild?.resourceQuest?.attack;
  Object.assign(s,{key:p.key,kingdom:p.id,id:f.resourceQuest??f.id,origin:kingdomOrigin(p.slot),field:structuredClone(f),approach:attack?.id===f.resourceQuest?structuredClone(attack):undefined,active:true});
  for(let i=0;i<2;i++){
   const e=f.enemies[i],point={x:s.origin.x+e.x,z:s.origin.z+e.z-700};
   if(s.indices[i]===undefined){
    const g=Object.assign(this.makeEnemy(),newGoblin(point,'wolf'),{health:e.health});this.room.state.goblins.push(g);const slot=s;
    s.indices.push(this.room.combat.addRaidEnemy(g,point,(enemy:any,players:ReadonlyMap<string,any>,now:number)=>{
     if(!slot.active){enemy.health=0;enemy.phase='down';return true;}
     const f=slot.field,a=slot.approach,ex=enemy.x-slot.origin.x,ez=enemy.z-slot.origin.z+700;
     if((f.phase==='return'||f.phase==='done')&&(!a||a.clearedAt)){enemy.phase='idle';return true;}
     const nearest=Math.min(Infinity,...f.actors.filter(v=>v.health>0&&f.phase==='fight').map(v=>Math.hypot(v.x-ex,v.z-ez)));
     if([...players.values()].some(h=>h.health>0&&groundCombatTarget(h)&&(!a||Math.hypot(h.x-slot.origin.x-f.point.x,h.z-slot.origin.z-f.point.z+700)<=18)&&Math.hypot(h.x-enemy.x,h.z-enemy.z)<=Math.min(12,nearest))){this.room.combat.raidHome(slot.indices[i],{x:enemy.x,z:enemy.z});return false;}
     const guardNear=[...this.guards.values()].some(v=>v.kingdom===slot.kingdom&&(v.defending??v.kingdom)===slot.kingdom&&v.ready&&Math.hypot(v.x-enemy.x,v.z-enemy.z)<3.5);
     if(a&&!a.clearedAt&&now<a.arriveAt&&nearest>3.2&&!guardNear){
      const fraction=Math.max(0,Math.min(1,(now-a.arriveAt+20000)/20000)),p=pointOnResidentPath(a.path,fraction),side=i? .8:-.8,angle=p.heading*Math.PI/180;
      enemy.x=slot.origin.x+p.x+Math.cos(angle)*side;enemy.z=slot.origin.z+p.z-700-Math.sin(angle)*side;enemy.heading=p.heading;enemy.phase=fraction>0?'chase':'idle';return true;
     }
     if(a&&!a.clearedAt&&now>=a.arriveAt&&nearest>3.2&&!guardNear){const p=pointOnResidentPath(a.path,1);enemy.x=slot.origin.x+p.x+(i?1:-1);enemy.z=slot.origin.z+p.z-700;}
     const bite=f.enemies[i].attackAt;enemy.phase=now-bite<600?'tell':'idle';enemy.changedAt=bite;
     if(now-bite<1000)enemy.attackEvent=JSON.stringify({id:bite+i,at:bite,kind:'attack',x:enemy.x,z:enemy.z,fromX:enemy.x,fromZ:enemy.z,amount:0,strike:'lunge'});return true;
    }));
   }else{this.room.combat.resetMiningEnemy(s.indices[i],point,true,at);Object.assign(this.room.combat.goblins[s.indices[i]],{health:e.health,trail:'guild-field:'+f.id});}
  }return s;
 }
 private commission(s:Slot,d:IslandDevelopment,at:number,visitorKingdoms:Map<string,string>){if(!d.visitorCommissions?.active)return false;const actual=s.indices.map(i=>this.room.combat.goblins[i]),participants=s.indices.flatMap(i=>this.room.combat.raidParticipants(i)).flatMap((v:{id:string;at:number})=>{const kingdom=visitorKingdoms.get(v.id);return kingdom?[{kingdom,at:v.at}]:[];});return observeVisitorCommission(d,s.id,participants,actual.every(e=>e.health<=0),at);}
 /** Navigation reads these same shared wolves; no parallel simulated monster actors. */
 threats(kingdom:string){return this.slots.filter(s=>s.active&&s.kingdom===kingdom&&s.approach&&!s.approach.clearedAt).flatMap(s=>s.indices.flatMap(index=>{const e=this.room.combat.goblins[index];return e.health>0?[{id:'quarry-wolf:'+index,x:e.x,z:e.z,health:e.health}]:[];}));}
 async tick(parties:GuildParty[],at:number,guards=new Map<string,any>(),visitorKingdoms=new Map<string,string>()){
  this.guards=guards;let processed=0,failed=0,changed=0;const keys=new Set(parties.map(p=>p.key));for(const key of this.nextTry.keys())if(!keys.has(key))this.nextTry.delete(key);
  const active=new Set(parties.flatMap(p=>{if(!p.hero.combatLoot?.includes('"adventurersGuild"'))return [];const d=islandDevelopment(p.hero),f=d.adventurersGuild?.field,camp=quarryCampView(d,at);return [...(guildFieldActive(f)?[p.key+'|'+(f!.resourceQuest??f!.id)]:[]),...(camp?[p.key+'|'+camp.id]:[])];}));
  for(const s of this.slots)if(s.active&&!active.has(s.key+'|'+s.id)){s.active=false;for(const i of s.indices){this.room.combat.goblins[i].health=0;this.room.combat.goblins[i].phase='down';}}
  const sorted=parties.slice().sort((a,b)=>Number(this.slots.some(s=>s.active&&s.key===b.key))-Number(this.slots.some(s=>s.active&&s.key===a.key)));
  for(const p of sorted){
   if(processed>=4)break;if(this.locks.has(p.key)||!p.hero.combatLoot?.includes('"adventurersGuild"'))continue;
   const running=this.slots.some(s=>s.active&&s.key===p.key);if(!running&&(this.nextTry.get(p.key)??0)>at)continue;if(!running)this.nextTry.set(p.key,at+30000);
   const d=islandDevelopment(p.hero),g=d.adventurersGuild;if(!g)continue;const origin=kingdomOrigin(p.slot),near=[...this.room.state.players.values()].some((h:any)=>Math.hypot(h.x-origin.x,h.z-origin.z)<100),hasField=guildFieldActive(g.field),camp=quarryCampView(d,at);
   const observe=(enemies:{x:number;z:number;health:number}[])=>observeQuarryDefence(d,enemies,at)||observeQuarryCamp(d,enemies,at);
   if(!hasField&&!near){
    const sleeping=this.slots.find(s=>s.active&&s.key===p.key);
    if(sleeping&&camp){processed++;this.locks.add(p.key);try{const actual=sleeping.indices.map(i=>{const e=this.room.combat.goblins[i];return {x:e.x-origin.x,z:e.z-origin.z+700,health:e.health};});const observed=observe(actual),credited=this.commission(sleeping,d,at,visitorKingdoms);if(observed||credited){const draft={...p.hero,combatLoot:JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d})};await this.save([[p.key,draft]]);p.hero.combatLoot=draft.combatLoot;changed++;}sleeping.active=false;for(const i of sleeping.indices){this.room.combat.goblins[i].health=0;this.room.combat.goblins[i].phase='down';}}catch{failed++;}finally{this.locks.delete(p.key);}}continue;
   }
   if(!running&&this.slots.filter(s=>s.active).length>=4)continue;processed++;this.locks.add(p.key);
   try{
    let dirty=near&&(postQuarryThreat(d,at)||scoutQuarryDefence(d,at)),f=guildFieldActive(g.field)?g.field:undefined;
    let view=this.view(d,at),slot=view&&(!dirty||running)?this.bind(p,view,at,d):undefined;
    if(slot&&quarryCampView(d,at)){const actual=slot.indices.map(i=>{const e=this.room.combat.goblins[i];return {x:e.x-origin.x,z:e.z-origin.z+700,health:e.health};});dirty=observe(actual)||dirty;}
    if(!f&&near&&g.orders?.enabled&&!g.training&&!g.mission&&(quarryCampView(d,at)||!g.resourceQuest?.clearedAt)){const result=beginGuildField(d,at,(d.population.citizens??[]).filter(c=>guildCitizenReady(d,c.id,at)),true);if(result.ok){dirty=true;f=g.field;}}
    let hits:ReturnType<typeof stepGuildField>=[];let guardHits:ReturnType<typeof stepQuarryGuards>=[];
    if(slot){
     const actual=slot.indices.map(i=>{const e=this.room.combat.goblins[i];return {x:e.x-origin.x,z:e.z-origin.z+700,health:e.health};});
     if(f){const players=[...this.room.state.players.values()].filter((h:any)=>groundCombatTarget(h)).map((h:any)=>({x:h.x-origin.x,z:h.z-origin.z+700,health:h.health})),before=JSON.stringify(f);hits=stepGuildField(d,f,actual,players,at);dirty=before!==JSON.stringify(f)||dirty;}
     const remaining=actual.map((e,i)=>({...e,health:Math.max(0,e.health-hits.filter(h=>h.enemy===i).reduce((n,h)=>n+h.damage,0))}));
     guardHits=stepQuarryGuards(d,p.id,origin,remaining,guards,at);dirty=guardHits.length>0||dirty;
     if(f?.resourceQuest||quarryDefenceActive(d,at))dirty=observe(remaining)||dirty;
    }
    if(slot)dirty=this.commission(slot,d,at,visitorKingdoms)||dirty;
    if(!dirty)continue;
    const draft={...p.hero,combatLoot:JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d})};await this.save([[p.key,draft]]);p.hero.combatLoot=draft.combatLoot;changed++;
    view=this.view(d,at);
    if(view){slot=this.bind(p,view,at,d);if(slot){slot.field=structuredClone(view);const attack=g.resourceQuest?.attack;slot.approach=attack?.id===view.resourceQuest?structuredClone(attack):undefined;for(const hit of [...hits,...guardHits])this.room.combat.hitRaidEnemy(slot.indices[hit.enemy],hit.damage,{x:origin.x+hit.from.x,z:origin.z+hit.from.z-700},at);}}
    else if(slot){for(const hit of [...hits,...guardHits])this.room.combat.hitRaidEnemy(slot.indices[hit.enemy],hit.damage,{x:origin.x+hit.from.x,z:origin.z+hit.from.z-700},at);slot.active=false;for(const i of slot.indices){this.room.combat.goblins[i].health=0;this.room.combat.goblins[i].phase='down';}}
    for(const hit of guardHits){const actor=guards.get(hit.actor);if(actor){actor.health=hit.health;actor.swingAt=actor.hitAt=at;if(hit.health<=36)actor.state='retreat';}}
   }catch{failed++;}finally{this.locks.delete(p.key);}
  }return {processed,failed,changed};
 }
}
