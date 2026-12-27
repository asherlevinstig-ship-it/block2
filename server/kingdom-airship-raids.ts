import {recordContractStrike} from '../shared/inn-defence';
import {reinforcementForGuard} from '../shared/kingdom-reinforcements';
import {residentLifePlan} from '../shared/resident-life';
import {householdCitizenPlan} from '../shared/household-citizens';
import {newGoblin,type Goblin,type CombatHero} from '../shared/combat';
import {islandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';
import {kingdomOrigin} from '../shared/kingdom-atlas';
import {snapshotProfile} from '../shared/profile';
import {residentPath} from '../shared/resident-jobs';
import {guardDuty} from '../shared/kingdom-guards';
import {canRaid,startKingdomRaid,takeRaidCargo,recoverRaidCargo,finishKingdomRaid,raidShieldBlocks,raidTargetStock} from '../shared/kingdom-raids';
import {raidScoutMission,raidEnemyHealth,type RaidView,type RaidPoint} from '../shared/kingdom-raid-model';
import {defencePost} from '../shared/kingdom-defence';
import {discoverRaiderStronghold} from '../shared/raider-stronghold';
import {guardRaidDamage,guardRaidRetaliation,inGuardPatrol,guardAwarenessRadius,guardPatrolRange} from '../shared/kingdom-guards-model';
type Party={id:string;key:string;slot:number;hero:any};
type Slot={party:Party;d:ReturnType<typeof islandDevelopment>;id:string;indices:number[];ship:number;paths:Map<number,{goal:RaidPoint;route:RaidPoint[];at:number}>;lootAt:Map<number,number>};
/** Four bounded encounters. Durable cargo changes use the same profile lock as trades. */
export class KingdomAirshipRaids{
 private slots:Slot[]=[];private retryAt=new Map<string,number>();private presence=new Map<string,number>();private sent=new Map<string,string>();private guardHits=new Map<string,number>();
 constructor(private room:any,private makeEnemy:()=>any,private locks:Set<string>,private save:(entries:[string,any][])=>Promise<unknown>){}
 private world(s:Slot,p:RaidPoint){const o=kingdomOrigin(s.party.slot);return {x:o.x+p.x,z:o.z+p.z-700};}
 private local(s:Slot,p:RaidPoint){const o=kingdomOrigin(s.party.slot);return {x:p.x-o.x,z:p.z-o.z+700};}
 private controlled(s:Slot,i:number,g:Goblin,players:ReadonlyMap<string,CombatHero>,now:number,dt:number){
  const r=s.d.raid;if(!r||r.id!==s.id||r.phase==='finished'){g.health=0;g.phase='down';return true;}
  if(i===3){g.phase=['approach','rallying'].includes(r.phase)||r.phase==='retreat'&&now-r.phaseAt>=18000?'reserve':'idle';return true;}
  const m=r.members[i];if(m.dead||m.escaped){g.health=0;g.phase='down';return true;}if(['approach','landing','rallying'].includes(r.phase)||raidScoutMission(r)&&(r.phase!=='scouting'||i!==0)){g.health=0;g.phase='reserve';return true;}
  if(r.phase==='raiding'&&!m.looted&&[...players.values()].some(h=>h.health>0&&Math.hypot(h.x-g.x,h.z-g.z)<7)){this.room.combat.raidHome(s.indices[i],{x:g.x,z:g.z});return false;}
  const goal=m.looted||r.phase==='retreat'||r.phase==='scouting'&&!!r.scout?.returningAt?r.landing:r.target,here=this.local(s,g),gap=Math.hypot(here.x-goal.x,here.z-goal.z);
  if(gap<1.6){g.phase='idle';return true;}
  let path=s.paths.get(i);if(!path||Math.hypot(path.goal.x-goal.x,path.goal.z-goal.z)>.5||now-path.at>5000){path={goal,route:residentPath(s.d,here,goal).slice(1),at:now};s.paths.set(i,path);}
  let left=Math.max(0,Math.min(dt,.1))*(m.looted?2.1:2.6);g.phase=m.looted||r.phase==='retreat'?'retreat':'chase';
  while(left>0&&path.route.length){const q=path.route[0],p=this.local(s,g),dist=Math.hypot(q.x-p.x,q.z-p.z);if(dist<.08){path.route.shift();continue;}const n=Math.min(left,dist),next={x:p.x+(q.x-p.x)/dist*n,z:p.z+(q.z-p.z)/dist*n};if(raidShieldBlocks(s.d,p,next)){g.phase='idle';break;}const w=this.world(s,next);g.heading=Math.atan2(w.x-g.x,w.z-g.z)*180/Math.PI;g.x=w.x;g.z=w.z;left-=n;if(n===dist)path.route.shift();}
  return true;
 }
 private slot(p:Party,d:ReturnType<typeof islandDevelopment>,now:number){let s=this.slots.find(s=>s.party.id===p.id&&s.id===d.raid?.id);if(s){s.party=p;s.d=d;return s;}s=this.slots.find(s=>!s.d.raid||s.d.raid.phase==='finished');if(!s&&this.slots.length>=4)return;
  const r=d.raid!;if(!s){s={party:p,d,id:r.id,indices:[],ship:-1,paths:new Map(),lootAt:new Map()};this.slots.push(s);for(let i=0;i<4;i++){const point=this.world(s,r.landing),g=Object.assign(this.makeEnemy(),newGoblin(point,'goblin'));this.room.state.goblins.push(g);const slot=s,index=this.room.combat.addRaidEnemy(g,point,(enemy:Goblin,players:ReadonlyMap<string,CombatHero>,at:number,dt:number)=>this.controlled(slot,i,enemy,players,at,dt));if(i===3)s.ship=index;else s.indices.push(index);}}
  s.party=p;s.d=d;s.id=r.id;s.paths.clear();s.lootAt.clear();this.deploy(s,now);return s;
 }
 private deploy(s:Slot,now:number){const r=s.d.raid!;[...s.indices,s.ship].forEach((index,i)=>{const point=this.world(s,i===0&&r.phase==='scouting'&&r.scout?.position?r.scout.position:{x:r.landing.x+(i===3?0:(i-1)*1.2),z:r.landing.z}),g=this.room.combat.goblins[index];Object.assign(g,newGoblin(point,'goblin'),{health:raidEnemyHealth(r,i),phase:'reserve',changedAt:now,trail:i===3?'raid-ship:'+r.id:raidScoutMission(r)?'raid-scout:'+r.id:i===2?'raid-chief:'+r.id:'raid-goblin:'+r.id});});s.paths.clear();s.lootAt.clear();}
 async tick(parties:Party[],guards:Map<string,any>,now:number){
  for(const p of parties){const origin=kingdomOrigin(p.slot),near=[...this.room.state.players.values()].some((h:any)=>h.health>0&&Math.hypot(h.x-origin.x,h.z-origin.z)<105);if(!near&&!this.slots.some(s=>s.party.id===p.id&&s.d.raid&&s.d.raid.phase!=='finished')){this.presence.delete(p.id);this.retryAt.delete(p.id);continue;}const d=islandDevelopment(p.hero),active=d.raid&&d.raid.phase!=='finished';
   if(!near){this.presence.delete(p.id);if(!active)continue;}else if(!this.presence.has(p.id))this.presence.set(p.id,now);
   if(!active&&((this.retryAt.get(p.id)??0)>now||!near||now-(this.presence.get(p.id)??now)<120000||!canRaid(d,p.hero,now)||d.raid&&d.raid.nextAt>now||this.slots.filter(s=>s.d.raid&&s.d.raid.phase!=='finished').length>=4))continue;
   if(this.locks.has(p.key))continue;this.locks.add(p.key);const awayOwners=new Map<string,{party:Party;hero:any;d:ReturnType<typeof islandDevelopment>}>();
   try{const beforeWood=p.hero.wood,beforeBook=p.hero.combatLoot,draft:any={...snapshotProfile(p.hero),wood:p.hero.wood},next=islandDevelopment(draft);let changed=false;
    if(!active){changed=startKingdomRaid(next,draft,now);if(!changed){this.retryAt.set(p.id,now+30000);continue;}this.retryAt.delete(p.id);}
    if(!next.raid)continue;const s=this.slot(p,next,now);if(!s)continue;const r=next.raid;
    if(!near)changed=finishKingdomRaid(next,draft,now,true)||changed;
    else if(r.phase==='approach'&&now-r.phaseAt>=45000){r.phase='landing';r.phaseAt=now;if(raidScoutMission(r)){r.scout!.landedAt=now;r.message='Scout landing · Stop it before it learns our supply route.';}else{if(r.report)r.report.landedAt=now;r.message='Three raiders landing! Workers are taking shelter.';}this.deploy(s,now);changed=true;}
    else if(r.phase==='landing'&&now-r.phaseAt>=12000){r.phase=raidScoutMission(r)?'scouting':'raiding';r.phaseAt=now;this.deploy(s,now);r.message=r.phase==='scouting'?'Scout investigating '+(r.targetName??'supplies')+' · Stop it before it escapes.':'Protect '+(r.targetName??'your supplies')+' · Defeat carriers to recover cargo.';changed=true;}
    else if(r.phase==='rallying'&&now-r.phaseAt>=30000){r.phase='approach';r.phaseAt=now;this.deploy(s,now);r.message='The scout returns with three raiders · Defend '+(r.targetName??'your supplies')+'.';changed=true;}
    if(!['approach','rallying','finished'].includes(r.phase)){const health=Math.max(0,this.room.combat.goblins[s.ship].health);if(health!==r.shipHealth){r.shipHealth=health;changed=true;}}if(r.shipHealth===0&&r.phase!=='finished'){changed=finishKingdomRaid(next,draft,now)||changed;}
    if(r.phase==='scouting'){
     const scout=r.scout!,enemy=this.room.combat.goblins[s.indices[0]],local=this.local(s,enemy),post=defencePost(next);
     if(scout.health!==enemy.health){scout.health=Math.max(0,enemy.health);scout.position=local;changed=true;}
     if(!enemy.health){scout.outcome='defeated';scout.resolvedAt=now;r.members[0].dead=true;r.phase='retreat';r.phaseAt=now;r.message='Scout defeated · No reinforcements · Next raid delayed.';changed=true;}
     else{
      const stock=raidTargetStock(next,draft,r.targetId);if(!scout.returningAt&&!stock.wood&&!stock.stone){scout.returningAt=now;scout.position=local;r.message='Supplies secured · The scout is withdrawing empty-handed.';s.paths.delete(0);changed=true;}
      if(!scout.spottedAt&&[...guards.values()].some(a=>a.kingdom===p.id&&(a.defending??a.kingdom)===p.id&&a.ready&&(post&&inGuardPatrol(post,local,guardPatrolRange(next))||Math.hypot(a.x-enemy.x,a.z-enemy.z)<=guardAwarenessRadius))){scout.spottedAt=now;scout.position=local;r.message='Guards spotted the scout · Stop it before it escapes!';changed=true;}
      if(!scout.observedAt&&!scout.returningAt&&Math.hypot(local.x-r.target.x,local.z-r.target.z)<1.8){const seen=s.lootAt.get(0);if(!seen)s.lootAt.set(0,now);else if(now-seen>=6000){scout.observedAt=scout.returningAt=now;scout.position=local;r.message='The scout is fleeing with information · Stop its escape!';s.paths.delete(0);changed=true;}}else s.lootAt.delete(0);
      if(!scout.returningAt&&now-r.phaseAt>=90000){scout.returningAt=now;scout.position=local;r.message='The scout found no opening and is withdrawing.';s.paths.delete(0);changed=true;}
      if(scout.returningAt&&Math.hypot(local.x-r.landing.x,local.z-r.landing.z)<2){scout.resolvedAt=now;r.members[0].escaped=true;enemy.health=0;enemy.phase='down';scout.outcome=scout.observedAt?'reported':'withdrawn';r.phase=scout.observedAt?'rallying':'retreat';r.phaseAt=now;r.message=scout.observedAt?'Scout escaped · Three raiders are preparing to return.':'Scout withdrew empty-handed · Next raid delayed.';if(scout.observedAt){discoverRaiderStronghold(next,r.id,now);r.message='Scout escaped · Stronghold located on Elderwild · Three raiders are preparing to return.';r.members=r.members.map(()=>({dead:false,escaped:false,looted:false,wood:0,stone:0}));this.deploy(s,now);}changed=true;}
      // A trapped scout cannot keep the kingdom in an encounter indefinitely.
      else if(scout.returningAt&&now-scout.returningAt>=90000){scout.outcome='withdrawn';scout.resolvedAt=now;r.members[0].escaped=true;enemy.health=0;r.phase='retreat';r.phaseAt=now;r.message='Scout abandoned its report · Next raid delayed.';changed=true;}
     }
    }
    if(r.phase==='raiding'||r.phase==='retreat')for(let i=0;i<3;i++){const m=r.members[i],enemy=this.room.combat.goblins[s.indices[i]],local=this.local(s,enemy);if(!enemy.health&&!m.dead&&!m.escaped){recoverRaidCargo(next,draft,i);m.dead=true;changed=true;}
     if(m.dead||m.escaped)continue;
     if(r.phase==='raiding'&&!m.looted&&Math.hypot(local.x-r.target.x,local.z-r.target.z)<1.8){const started=s.lootAt.get(i);if(!started)s.lootAt.set(i,now);else if(now-started>=6000){changed=takeRaidCargo(next,draft,i)||changed;s.paths.delete(i);}}else s.lootAt.delete(i);
     if(m.looted&&Math.hypot(local.x-r.landing.x,local.z-r.landing.z)<2){r.lostWood+=m.wood;r.lostStone+=m.stone;m.wood=m.stone=0;m.escaped=true;enemy.health=0;enemy.phase='down';changed=true;}
    }
    if(r.phase==='raiding'&&(now-r.phaseAt>=150000||r.members.every(m=>m.dead||m.escaped))){r.phase='retreat';r.phaseAt=now;r.message='The raiders are retreating to their airship!';changed=true;}
    if(r.phase==='retreat'&&now-r.phaseAt>=30000){for(const m of r.members)if(!m.dead&&!m.escaped){recoverRaidCargo(next,draft,r.members.indexOf(m));m.escaped=true;}changed=finishKingdomRaid(next,draft,now)||changed;}
    // Count inside-home plans, rather than assuming everyone sheltered.
    if(r.report&&!r.report.sheltered&&r.report.landedAt&&now>r.report.landedAt+12000&&['landing','raiding','retreat'].includes(r.phase)){
     const sheltered=next.residents.reduce((n,_,i)=>{const plan=residentLifePlan(next,i,now);return n+(plan?.key==='raid-shelter:'+r.id&&plan.inside?1:0);},0)+(next.population.citizens??[]).reduce((n,c,i)=>{const plan=householdCitizenPlan(next,c,i,now);return n+(plan?.key==='raid-shelter:'+r.id&&plan.inside?1:0);},0);
     if(sheltered>r.report.sheltered){r.report.sheltered=sheltered;changed=true;}
    }
    // Equipped, paid, on-duty guards intercept threats using their normal patrol actors.
    if(r.phase==='raiding'||r.phase==='scouting')for(const a of guards.values()){
     if((a.defending??a.kingdom)!==p.id||!a.ready||now-(this.guardHits.get(a.id)??0)<2000)continue;
     let owner=next,mission:ReturnType<typeof reinforcementForGuard>;
     if(a.kingdom!==p.id){const party=parties.find(v=>v.id===a.kingdom);if(!party)continue;mission=reinforcementForGuard(p,party,a.resident,now);if(!mission?.raid||mission.raid!==r.id)continue;let draft=awayOwners.get(party.key);if(!draft){if(this.locks.has(party.key))continue;this.locks.add(party.key);const hero:any={...snapshotProfile(party.hero)};draft={party,hero,d:islandDevelopment(hero)};awayOwners.set(party.key,draft);}owner=draft.d;}
     const i=owner.residents.findIndex(w=>w.id===a.resident);if(!guardDuty(owner,i,now,!!mission))continue;
     const enemy=s.indices.map(index=>({index,g:this.room.combat.goblins[index]})).find(({g})=>g.health>0&&Math.hypot(g.x-a.x,g.z-a.z)<3.5);if(!enemy)continue;
     this.guardHits.set(a.id,now);a.swingAt=now;a.hitAt=now;const before=enemy.g.health;this.room.combat.hitRaidEnemy(enemy.index,guardRaidDamage,a,now);if(enemy.g.health>=before)continue;
     if(r.report)r.report.guardStrikes++;if(mission)recordContractStrike(next,owner,mission,now);
     const kit=owner.residents[i].guard!;kit.health=Math.max(0,a.health-(r.phase==='scouting'?4:guardRaidRetaliation));kit.hurtAt=now;kit.recoverAt=kit.health===0?now+60000:now;if(r.phase==='scouting'){r.scout!.health=enemy.g.health;r.scout!.position=this.local(s,enemy.g);}changed=true;
    }
    if(changed){const book=readCombatLoot(draft.combatLoot);book.island=next;draft.combatLoot=JSON.stringify(book);const rows:[string,any][]=[[p.key,draft]];for(const [key,owner]of awayOwners){const b=readCombatLoot(owner.hero.combatLoot);b.island=owner.d;owner.hero.combatLoot=JSON.stringify(b);rows.push([key,owner.hero]);}await this.save(rows);for(const owner of awayOwners.values())owner.party.hero.combatLoot=owner.hero.combatLoot;const concurrent=p.hero.combatLoot!==beforeBook||p.hero.wood!==beforeWood,latest=readCombatLoot(p.hero.combatLoot);latest.island=next;p.hero.combatLoot=JSON.stringify(latest);p.hero.wood=Math.max(0,draft.wood+p.hero.wood-beforeWood);if(concurrent)await this.save([[p.key,{...snapshotProfile(p.hero)}]]);}s.d=changed?next:d;
   }catch{const s=this.slots.find(s=>s.party.id===p.id);if(s){s.d=islandDevelopment(p.hero);s.paths.clear();if(s.d.raid)this.deploy(s,now);}}finally{this.locks.delete(p.key);for(const key of awayOwners.keys())this.locks.delete(key);}
  }
  for(const id of this.guardHits.keys())if(!guards.has(id))this.guardHits.delete(id);
  const views=this.views(now);for(const c of this.room.clients){const h=this.room.state.players.get(c.sessionId);if(!h)continue;const nearby=views.filter(v=>Math.hypot(h.x-v.origin.x,h.z-v.origin.z)<160),text=JSON.stringify(nearby);if(this.sent.get(c.sessionId)!==text){this.sent.set(c.sessionId,text);c.send('kingdom-raids',nearby);}}for(const key of this.sent.keys())if(!this.room.state.players.has(key))this.sent.delete(key);
 }
 threats(id:string){return this.slots.filter(s=>s.party.id===id&&s.d.raid&&['raiding','scouting'].includes(s.d.raid.phase)).flatMap(s=>s.indices.map(index=>{const g=this.room.combat.goblins[index];return {id:'raid:'+index,x:g.x,z:g.z,health:g.health};}).filter(g=>g.health>0));}
 views(now:number):RaidView[]{return this.slots.flatMap(s=>s.d.raid&&(s.d.raid.phase!=='finished'||now-s.d.raid.phaseAt<120000)?[{...s.d.raid,kingdom:s.party.id,name:islandDevelopment(s.party.hero).kingdom.publicName??'Kingdom',origin:kingdomOrigin(s.party.slot),indices:s.indices,shipIndex:s.ship}]:[]);}
}
