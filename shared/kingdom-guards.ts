import {quarryGuardPoint} from './quarry-outpost-model';
import {residentAppearanceCode} from './resident-appearance';
import {completedImprovement} from './citizen-improvements';
import {recordCitizenMilestone,useCitizenAbility,noteCitizenAwakening} from './citizen-awakening';
import {ensureResidentLife} from './citizen-lives';
import {reinforcementForGuard,type ReinforcementParty} from './kingdom-reinforcements';
import {deployedGuard,reinforcementPhase,type ReinforcementMission} from './kingdom-reinforcements-model';
import {islandDevelopment,islandCottages,islandHall} from './island-development';
import {hasIslandBuilding,islandProjectEntrance} from './island-planning';
import {residentPresent} from './kingdom';
import {residentOnDuty} from './resident-schedules';
import {residentPath} from './resident-jobs';
import {kingdomOrigin} from './kingdom-atlas';
import {frontierParcels,frontierLookout} from './kingdom-territory-model';
import {siegeBusy,siegeConflict,siegePhase} from './kingdom-siege-model';
import {siegeOpponents,inSiegeParcel,siegeShieldLine,siegeBarrier,type SiegeParty} from './kingdom-siege';
import {guardHealth,recoveredGuardHealth,guardAwarenessRadius,inGuardPatrol,guardPatrolRange,type GuardView} from './kingdom-guards-model';
import {readCombatLoot,equippedWeapon} from './combat-loot';
import {snapshotProfile} from './profile';

type Point={x:number;z:number};
type Actor=GuardView&{route:Point[];goal:Point;last:number;routeAt:number;ready:boolean};
const fail=(message:string)=>({ok:false as const,message});
const store=(h:any,d:ReturnType<typeof islandDevelopment>)=>{const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);};
export function guardDuty(d:ReturnType<typeof islandDevelopment>,i:number,now:number,awayAllowed=false){const w=d.residents[i];return !!w&&w.job==='guard'&&!!w.guard&&residentPresent(d,i)&&hasIslandBuilding(d,'guard-post')&&w.missedPaydays<2&&w.hunger>=20&&w.rest>=20&&residentOnDuty(d,i,now)&&(awayAllowed||!deployedGuard(d,w.id,now));}
/** Server-owned actors. A path is calculated only when the destination changes. */
export class KingdomGuardPatrols{
 readonly actors=new Map<string,Actor>();
 update(host:SiegeParty,players:SiegeParty[],now:number,reinforcement?:{owner:SiegeParty;mission:ReinforcementMission},threats:{id:string;x:number;z:number;health:number}[]=[]){
  const owner=reinforcement?.owner??host,d=islandDevelopment(owner.hero),terrain=islandDevelopment(host.hero),o=kingdomOrigin(host.slot),post=d.projects.find(p=>p.id==='guard-post'&&hasIslandBuilding(d,'guard-post')),seen=new Set<string>();
  if(post)for(let i=0;i<d.residents.length;i++){
   const w=d.residents[i];if(w.job!=='guard'||!w.guard||!residentPresent(d,i))continue;
   const mission=reinforcement?.mission,away=deployedGuard(d,w.id,now),boarding=!mission&&away&&!away.offensive&&reinforcementPhase(away,now)==='boarding';if(mission&&!mission.guards.some(g=>g.resident===w.id&&g.assignedAt===w.assignedAt)||!mission&&away&&!boarding)continue;
   const id=owner.id+':'+w.id;if(boarding&&now>=away!.departAt-3000||mission?.state==='returning'&&now>=mission.departAt-3000)continue;seen.add(id);const dock=mission?mission.state==='returning'?mission.from:mission.to:boarding?away!.from:undefined,home=dock?{x:dock.x-o.x,z:dock.z-o.z+700}:islandProjectEntrance(post);let a=this.actors.get(id);if(a&&(a.defending??a.kingdom)!==host.id){this.actors.delete(id);a=undefined;}
   const invasionHome=d.sieges.outgoing?.invasion;const arrival=(!mission&&!boarding&&invasionHome?.stage==='returned'&&now-(invasionHome.returnedAt??0)<60000&&invasionHome.units.some(u=>u.resident===w.id&&u.assignedAt===w.assignedAt)?{to:invasionHome.home}:undefined)??(!mission&&!boarding?d.alliances.reinforcements?.missions.find(m=>m.donor===owner.id&&m.state==='returned'&&now>=m.arriveAt&&now-m.arriveAt<60000&&m.guards.some(g=>g.resident===w.id&&g.assignedAt===w.assignedAt)):undefined),spawn=boarding?islandProjectEntrance(post):arrival?{x:arrival.to.x-o.x,z:arrival.to.z-o.z+700}:home;
   if(!a){a={id,kingdom:owner.id,defending:host.id,...(mission?{mission:mission.id}:{}),resident:w.id,name:w.citizen?.name??islandCottages[i].resident,x:o.x+spawn.x,z:o.z+spawn.z-700,heading:0,health:w.guard.health,state:'patrol',swingAt:0,hitAt:0,moving:false,route:[],goal:{x:NaN,z:NaN},last:now,routeAt:0,ready:false};this.actors.set(id,a);}
   const dt=Math.max(0,Math.min(.75,(now-a.last)/1000));a.last=now;
   const contract=terrain.inn?.defence?.contract,supporting=!mission&&contract?.host===host.id&&contract.localSupport?.state==='ready'&&contract.localSupport.resident===w.id&&['accepted','deployed'].includes(contract.state);
   a.mission=mission?.id;a.protecting=supporting?contract!.hostName:mission?.contract?mission.hostName:boarding&&away?.contract?away.hostName:undefined;
   a.appearance=residentAppearanceCode(d,i);a.name=w.citizen?.name??islandCottages[i].resident;a.health=recoveredGuardHealth(w.guard,now);a.awakened=w.citizen?.life?.awakening?.class==='warrior'||undefined;a.abilityAt=a.awakened?w.citizen?.life?.awakening?.lastUsedAt:undefined;a.awakenedAt=a.awakened?w.citizen?.life?.awakening?.awakenedAt:undefined;
   const quarry=!mission&&!boarding&&d.residents.findIndex((_,j)=>guardDuty(d,j,now))===i?quarryGuardPoint(d,now):undefined;
   const s=terrain.sieges.incoming,conflict=s&&siegeConflict(s,now),parcel=frontierParcels.find(p=>p.id===(s&&siegeBusy(s,now)?s.parcel:terrain.territory.claims[0]?.id)),flag=supporting?(terrain.raid&&terrain.raid.phase!=='finished'?terrain.raid.target:islandHall.board):mission?.raid&&terrain.raid?.id===mission.raid?terrain.raid.target:parcel&&s&&siegeBusy(s,now)?frontierLookout(parcel):quarry??home;
   const recovering=w.guard.recoverAt>now||a.health<guardHealth*.6&&(a.state==='retreat'||a.state==='recover'),duty=guardDuty(d,i,now,!!mission)&&!boarding&&mission?.state!=='returning'&&!recovering&&a.health>guardHealth*.3;
   a.ready=duty;let target:SiegeParty|undefined;
   if(duty&&conflict)target=players.find(p=>p.id===s.attacker&&p.hero.health>0&&p.hero.rideMode==='off'&&!(p.hero.pvpShieldUntil>now)&&siegeOpponents(host,p,now)&&inSiegeParcel(s,host.slot,p.hero)&&Math.hypot(p.hero.x-o.x-flag.x,p.hero.z-o.z-flag.z+700)<36+(owner.id===host.id&&completedImprovement(terrain,'warrior')?4:0));
   if(duty&&!target){const enemy=threats.filter(g=>g.health>0&&(inGuardPatrol(home,{x:g.x-o.x,z:g.z-o.z+700},guardPatrolRange(d))||!!quarry&&inGuardPatrol(quarry,{x:g.x-o.x,z:g.z-o.z+700},12)||Math.hypot(g.x-a!.x,g.z-a!.z)<=guardAwarenessRadius)).sort((a,b)=>Math.hypot(a.x-o.x-home.x,a.z-o.z-home.z+700)-Math.hypot(b.x-o.x-home.x,b.z-o.z-home.z+700))[0];if(enemy)target={id:enemy.id,key:'',slot:host.slot,hero:{...enemy,rideMode:'off'}};}
   let goal:Point;const distance=target?Math.hypot(target.hero.x-a.x,target.hero.z-a.z):Infinity;
   if(!duty){goal=home;a.state=boarding||mission?.state==='returning'?'boarding':w.missedPaydays>=2?'unpaid':!residentOnDuty(d,i,now)?'off-duty':Math.hypot(a.x-o.x-home.x,a.z-o.z-home.z+700)>1?'retreat':'recover';}
   else if(target){goal={x:target.hero.x-o.x,z:target.hero.z-o.z+700};a.state=distance<=2.8?'attack':'pursue';}
   else{const angle=(Math.floor(now/7000)+i*2)%4*Math.PI/2;goal={x:flag.x+Math.cos(angle)*3,z:flag.z+Math.sin(angle)*3};a.state='patrol';}
   if(Math.hypot(goal.x-a.goal.x,goal.z-a.goal.z)>2||!Number.isFinite(a.goal.x)||!a.route.length&&Math.hypot(a.x-o.x-goal.x,a.z-o.z-goal.z+700)>2&&now-a.routeAt>5000){a.routeAt=now;const start={x:a.x-o.x,z:a.z-o.z+700};a.route=residentPath(terrain,start,goal).slice(1);a.goal=goal;if(!a.route.length&&Math.hypot(start.x-goal.x,start.z-goal.z)>2)a.state='blocked';}
   a.moving=false;if(a.state!=='attack'){
    let left=dt*(target?3.2:2.1);while(left>0&&a.route.length){const p=a.route[0],x=o.x+p.x,z=o.z+p.z-700,dist=Math.hypot(x-a.x,z-a.z);if(dist<.05){a.route.shift();continue;}const step=Math.min(left,dist);a.heading=Math.atan2(x-a.x,z-a.z)*180/Math.PI;a.x+=(x-a.x)/dist*step;a.z+=(z-a.z)/dist*step;left-=step;a.moving=true;if(step===dist)a.route.shift();}
   }else if(target)a.heading=Math.atan2(target.hero.x-a.x,target.hero.z-a.z)*180/Math.PI;
  }
  for(const [id,a]of this.actors)if(a.kingdom===owner.id&&(a.defending??a.kingdom)===host.id&&!seen.has(id))this.actors.delete(id);
 }
 views(){return [...this.actors.values()].map(({route,goal,last,routeAt,ready,...v})=>v);}
 combatants(hosts:SiegeParty[],now=Date.now()){return [...this.actors.values()].filter(a=>a.ready&&a.health>guardHealth*.3).flatMap(a=>{const owner=hosts.find(h=>h.id===a.kingdom),host=hosts.find(h=>h.id===(a.defending??a.kingdom)),d=owner&&islandDevelopment(owner.hero),i=d?.residents.findIndex(w=>w.id===a.resident);return owner&&host&&d&&i!==undefined&&guardDuty(d,i,now,owner.id!==host.id)&&(owner.id===host.id||reinforcementForGuard(host,owner,a.resident,now))?[{id:host.id,key:owner.key,slot:host.slot,hero:{x:a.x,z:a.z,health:a.health,rideMode:'off'}}]:[];});}

}
/** Both durable profiles are saved before any damage, animation or knockout is committed. */
export async function guardCombat(host:SiegeParty,enemy:SiegeParty,a:GuardView,playerStrike:boolean,locks:Set<string>,save:(entries:[string,any][])=>Promise<unknown>,now=Date.now(),owner:SiegeParty=host){
 const d=islandDevelopment(owner.hero),hostD=owner.id===host.id?d:islandDevelopment(host.hero),i=d.residents.findIndex(w=>w.id===a.resident),w=d.residents[i],s=siegeOpponents(host,enemy,now),h=enemy.hero,allied=owner.id!==host.id;
 if(a.kingdom!==owner.id||(a.defending??a.kingdom)!==host.id||allied&&!reinforcementForGuard(host,owner,a.resident,now)||!allied&&deployedGuard(d,a.resident,now)||!w?.guard||w.job!=='guard'||!residentPresent(d,i)||!hasIslandBuilding(d,'guard-post')||!s||s.defender!==host.id||s.attacker!==enemy.id||!inSiegeParcel(s,host.slot,h)||!inSiegeParcel(s,host.slot,a,4)||h.health<=0||h.rideMode!=='off'||h.pvpShieldUntil>now||a.health<=0||a.state==='recover'||a.state==='off-duty'||a.state==='unpaid'||a.state==='boarding')return fail('That guard is not a valid siege opponent.');
 if(Math.hypot(h.x-a.x,h.z-a.z)>3.8||siegeShieldLine(host,a,h)||siegeBarrier(host,enemy.id,h,h,now))return fail('Move into melee reach. Shields block attacks.');
 if(playerStrike?(!h.swordDrawn||h.castAt||h.woodcutTree||now-(h.swingAt??0)<1000):(!guardDuty(d,i,now,allied)||a.state!=='attack'||now-a.swingAt<2000))return fail('This strike is not ready.');
 const parties=[...new Map([host,enemy,owner].map(p=>[p.key,p])).values()];if(parties.some(p=>locks.has(p.key)))return fail('A kingdom save is in progress.');parties.forEach(p=>locks.add(p.key));
 try{
  const copies=new Map(parties.map(p=>[p.key,{...snapshotProfile(p.hero)}])),ownerCopy=copies.get(owner.key)!,hostCopy=copies.get(host.key)!,rival=copies.get(enemy.key)!;const rawDamage=playerStrike?Math.max(8,Math.min(35,equippedWeapon(h).damage)):12,lifeChanged=ensureResidentLife(d,i,now),absorbed=playerStrike&&guardDuty(d,i,now,allied)&&useCitizenAbility(w.citizen?.life,'defence',now)?Math.min(8,rawDamage):0,damage=rawDamage-absorbed,health=Math.max(0,(playerStrike?a.health:h.health)-damage),knockout=health===0;
  if(playerStrike){w.guard.health=health;w.guard.hurtAt=now;if(health<=guardHealth*.3)w.guard.recoverAt=now+(knockout?90000:30000);store(ownerCopy,d);}
  else{const proof=recordCitizenMilestone(w.citizen?.life,'defence',now);if(proof)noteCitizenAwakening(d,w.citizen?.life,w.citizen?.name??a.name,now);if(lifeChanged||proof)store(ownerCopy,d);rival.health=knockout?100:health;if(knockout&&siegePhase(s,now)!=='occupied'){const other=islandDevelopment(h);hostD.sieges.incoming={...s,outcome:'repelled',endedAt:now};other.sieges.outgoing={...s,outcome:'repelled',endedAt:now};store(hostCopy,hostD);store(rival,other);}}
  try{await save(parties.map(p=>[p.key,copies.get(p.key)!]));}catch{return fail('Guard combat could not be saved. No damage was committed.');}
  for(const p of parties)p.hero.combatLoot=copies.get(p.key)!.combatLoot;
  if(playerStrike){if(absorbed){a.awakened=true;a.abilityAt=now;}a.health=health;a.hitAt=now;h.swingAt=now;h.heading=Math.atan2(a.x-h.x,a.z-h.z)*180/Math.PI;if(health<=guardHealth*.3)a.state='retreat';}
  else{a.swingAt=now;h.health=knockout?100:health;h.hitAt=now;h.pvpAt=now;if(knockout){const o=kingdomOrigin(enemy.slot);Object.assign(h,{x:o.x,z:o.z+7,walkVX:0,walkVZ:0,moving:false,pvpShieldUntil:now+60000});}}
  return {ok:true as const,damage,knockout,absorbed,message:playerStrike?(knockout?'Guard down · Recovering at the post.':'Guard hit · '+damage+' damage.'+(absorbed?' Resolute Guard absorbed '+absorbed+'.':'')):(knockout?'Your attack was repelled by the kingdom guard. You returned home.':'Kingdom guard struck you · '+damage+' damage.')};
 }finally{parties.forEach(p=>locks.delete(p.key));}
}
