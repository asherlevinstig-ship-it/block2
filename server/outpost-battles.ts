import type {GuildParty} from '../shared/adventurers-guild';import type {GuildField} from '../shared/guild-field-model';import {stepGuildField} from '../shared/guild-field';import {outpostBattleOptions} from '../shared/outpost-battle-model';import {islandDevelopment} from '../shared/island-development';import {snapshotProfile} from '../shared/profile';import {readCombatLoot} from '../shared/combat-loot';import {clearMiningRaid} from '../shared/mining-outpost';import {groundCombatTarget} from '../shared/combat-presence';import {frontierWalkable} from '../shared/frontier-model';
/** Existing shared wolves only. NPC hits are committed before damage; no outcome rolls or catch-up attacks. */
export class OutpostBattles{
 private fields=new Map<string,GuildField>();
 constructor(private room:any){}
 control(token:string,index:number,enemy:any,players:ReadonlyMap<string,any>,now:number,dt:number){const f=this.fields.get(token);if(!f||f.phase!=='fight')return false;const victim=f.actors.filter(a=>a.health>0).sort((a,b)=>Math.hypot(a.x-enemy.x,a.z-enemy.z)-Math.hypot(b.x-enemy.x,b.z-enemy.z))[0];if(!victim)return false;const distance=Math.hypot(victim.x-enemy.x,victim.z-enemy.z);if(distance>22)return false;if([...players.values()].some(h=>h.health>0&&groundCombatTarget(h)&&Math.hypot(h.x-enemy.x,h.z-enemy.z)<=Math.min(12,distance)))return false;
 const bite=f.enemies[index].attackAt;enemy.heading=Math.atan2(victim.x-enemy.x,victim.z-enemy.z)*180/Math.PI;if(distance>3.1){const step=Math.min(distance-2.8,Math.max(0,Math.min(.1,dt))*3),x=enemy.x+(victim.x-enemy.x)/distance*step,z=enemy.z+(victim.z-enemy.z)/distance*step;if(frontierWalkable(x,z)){enemy.x=x;enemy.z=z;}enemy.phase='chase';}else{enemy.phase=now-bite<650?'tell':'idle';enemy.changedAt=bite;if(now-bite<1000)enemy.attackEvent=JSON.stringify({id:bite+index,at:bite,kind:'attack',x:victim.x,z:victim.z,fromX:enemy.x,fromZ:enemy.z,amount:8,strike:'lunge'});}return true;}
 async tick(parties:GuildParty[],indices:Map<string,number[]>,locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number){let processed=0,failed=0,changed=0;const keep=new Set<string>();
 for(const p of parties){if(processed>=8)break;if(!p.hero.combatLoot?.includes('"battle"'))continue;const d=islandDevelopment(p.hero),m=d.adventurersGuild?.mission,f=m?.battle;if(!m?.miningRaid||!f||f.phase==='return'||f.phase==='done')continue;const token=p.id+':'+m.miningRaid;keep.add(token);this.fields.set(token,structuredClone(f));if(locks.has(p.key)||at<f.arriveAt)continue;processed++;locks.add(p.key);
 try{const o=d.steward.miningOutpost,slot=indices.get(token),enemies=slot?.map(i=>this.room.combat.goblins[i]),before=JSON.stringify(f);let hits:ReturnType<typeof stepGuildField>=[];
 if(!o||o.raid!==m.miningRaid){f.phase='return';f.success=false;f.lastAt=at;f.message='The outpost threat changed. Returning without clearing another raid.';}
 else if(o.pack?.raid===m.miningRaid&&o.pack.clearedAt){f.phase='return';f.success=true;f.lastAt=at;f.enemies.forEach(e=>e.health=0);f.message='Shared pack defeated. The camp is safe; returning home.';}
 else if(enemies?.length===2){
  // A committed NPC strike survives a crash between the profile save and shared damage.
  enemies.forEach((e,i)=>{if(e.health>f.enemies[i].health){e.health=f.enemies[i].health;if(!e.health)e.phase='down';}});
  const actual=enemies.map(e=>({x:e.x,z:e.z,health:e.health})),players=[...this.room.state.players.values()].filter((h:any)=>h.health>0&&groundCombatTarget(h)).map((h:any)=>({x:h.x,z:h.z,health:h.health}));hits=stepGuildField(d,f,actual,players,at,outpostBattleOptions);
  const returning=(f as GuildField).phase==='return';f.message=returning?(f.success?'Shared pack defeated. Stolen stone recovered; returning home.':'Defenders retreated. The camp remains sheltered.'):'Defending Brightstone. Join the battle at the camp.';
  if(o.pack?.raid===m.miningRaid)o.pack.health=f.enemies.map(e=>e.health);if(returning&&f.success)clearMiningRaid(d,m.miningRaid,at);
 }else if(at>=f.endAt){f.phase='return';f.success=false;f.lastAt=at;f.message='No live pack could be reached before the return airship. No defence reward.';}
 if(o?.defence?.mission===m.id){o.defence.status=f.phase==='return'?(f.success?'Pack defeated · '+(o.pack?.recovered??0)+' stone recovered · '+o.defence.names+' returning by airship.':'Defenders retreating · Workers stay sheltered.') :o.defence.names+' fighting at Brightstone · '+f.enemies.filter(e=>e.health>0).length+' wolves left.';}
 if(before===JSON.stringify(f))continue;const draft={...snapshotProfile(p.hero),wood:p.hero.wood,combatLoot:JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d})};await save([[p.key,draft]]);const latest=readCombatLoot(p.hero.combatLoot);latest.island=d;p.hero.combatLoot=JSON.stringify(latest);this.fields.set(token,structuredClone(f));changed++;
 if(slot&&indices.get(token)===slot)for(const h of hits)this.room.combat.hitMiningEnemy(slot[h.enemy],h.damage,h.from,at);
 }catch{failed++;}finally{locks.delete(p.key);}}
 for(const token of this.fields.keys())if(!keep.has(token))this.fields.delete(token);return {processed,failed,changed};
 }
}
