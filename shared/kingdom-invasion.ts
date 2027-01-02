import {mutuallyAllied} from './kingdom-alliance-model';
import {cargoPose,type ContractCargo} from './kingdom-contracts-model';
import {islandProjectEntrance} from './island-planning';
import {islandDevelopment,islandCottages,type IslandDevelopment} from './island-development';
import {readCombatLoot,equippedWeapon} from './combat-loot';
import {snapshotProfile} from './profile';
import {kingdomOrigin} from './kingdom-atlas';
import {siegePhase,type FrontierSiege} from './kingdom-siege-model';
import {siegeBarrier,siegeShieldLine,inSiegeParcel,type SiegeParty} from './kingdom-siege';
import {readyReinforcementGuards,reinforcementDock} from './kingdom-reinforcements';
import {residentPath} from './resident-jobs';
import {residentAppearanceCode} from './resident-appearance';
import {residentPresent} from './kingdom';
import {shieldNetwork,insideShield,shieldTiers} from './kingdom-shields-model';
import {frontierParcels,ownedLandEdge} from './kingdom-territory-model';
import {waterContains} from './island-resources';
import {kingdomCashPosition} from './kingdom-finance';
import {recoveredGuardHealth,type GuardView} from './kingdom-guards-model';
import {invasionPhaseLabel,type KingdomInvasion,type InvasionPoint,type InvasionUnit} from './kingdom-invasion-model';

type Save=(e:[string,any][])=>Promise<unknown>;
const clone=<T>(v:T):T=>structuredClone(v),gap=(a:InvasionPoint,b:InvasionPoint)=>Math.hypot(a.x-b.x,a.z-b.z),fail=(message:string)=>({ok:false as const,message});
const travel=(a:InvasionPoint,b:InvasionPoint)=>Math.max(60000,Math.min(180000,Math.ceil(gap(a,b)/4)*1000));
const store=(h:any,d:IslandDevelopment)=>{const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);};
const local=(host:SiegeParty,p:InvasionPoint)=>{const o=kingdomOrigin(host.slot);return {x:p.x-o.x,z:p.z-o.z+700};};
const world=(host:SiegeParty,p:InvasionPoint)=>{const o=kingdomOrigin(host.slot);return {x:o.x+p.x,z:o.z+p.z-700};};
export function invasionLanding(host:SiegeParty,s:FrontierSiege){
 const d=islandDevelopment(host.hero),p=frontierParcels.find(p=>p.id===s.parcel)!,network=shieldNetwork(d.shields.pillars),points:InvasionPoint[]=[];
 for(let x=p.x-p.rx+2;x<=p.x+p.rx-2;x+=2)for(let z=p.z-p.rz+2;z<=p.z+p.rz-2;z+=2)if(Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz)<.85&&ownedLandEdge(d,x,z)<.9&&!waterContains(d.resources,x,z,1.5)&&!(network.closed&&insideShield(network.hull,x,z))&&Math.hypot(x/55,(z-700)/43)>=.94)points.push({x,z});
 points.sort((a,b)=>Math.hypot(b.x,b.z-700)-Math.hypot(a.x,a.z-700));
 for(const q of points){const route=residentPath(d,q,{x:q.x+1,z:q.z});if(route.length&&gap(route.at(-1)!,{x:q.x+1,z:q.z})<2)return world(host,q);}
}
/** Both mirrored siege records and every changed injury commit together. */
async function commit(attacker:SiegeParty,host:SiegeParty,m:KingdomInvasion,locks:Set<string>,save:Save,mutate?:(drafts:Map<string,{party:SiegeParty;hero:any;d:IslandDevelopment}>)=>void,extra:SiegeParty[]=[]){
 const parties=[...new Map([attacker,host,...extra].map(p=>[p.key,p])).values()];if(parties.some(p=>locks.has(p.key)))return false;parties.forEach(p=>locks.add(p.key));
 try{const drafts=new Map(parties.map(p=>{const hero:any={...snapshotProfile(p.hero)};return [p.key,{party:p,hero,d:islandDevelopment(hero)}] as const;})),a=drafts.get(attacker.key)!,b=drafts.get(host.key)!,s=a.d.sieges.outgoing,t=b.d.sieges.incoming;
  if(!s||!t||s.id!==t.id||s.attacker!==attacker.id||s.defender!==host.id||!s.invasion||s.invasion.startedAt!==m.startedAt||s.invasion.revision!==m.revision||t.invasion?.revision!==m.revision)return false;
  s.invasion=clone({...m,revision:m.revision+1});t.invasion=clone(s.invasion);mutate?.(drafts);for(const v of drafts.values())store(v.hero,v.d);
  await save([...drafts.values()].map(v=>[v.party.key,v.hero]));for(const v of drafts.values()){v.party.hero.combatLoot=v.hero.combatLoot;if(v.hero.health!==undefined)v.party.hero.health=v.hero.health;}m.revision++;return true;
 }catch{return false;}finally{parties.forEach(p=>locks.delete(p.key));}
}
export async function invasionAction(actor:SiegeParty,host:SiegeParty,p:any,locks:Set<string>,save:Save,now=Date.now(),activeCount=0,positions:GuardView[]=[]){
 const o=kingdomOrigin(actor.slot),h=actor.hero;if(actor.id===host.id||actor.key===host.key||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||gap(h,{x:o.x+8,z:o.z+4})>3.2)return fail('Manage your invasion force at your own Town Hall, on foot.');
 const a=islandDevelopment(h),b=islandDevelopment(host.hero),s=a.sieges.outgoing,t=b.sieges.incoming;if(!s||!t||s.id!==t.id||s.attacker!==actor.id||s.defender!==host.id)return fail('Declare a frontier siege against this kingdom first.');
 if(p.action==='recall-invasion'){
  if(!s.invasion||!['assembling','outbound','fighting'].includes(s.invasion.stage))return fail('This force is already returning or home.');
  const m=clone(s.invasion);m.result='withdrawn';beginReturn(m,now,m.stage==='assembling');
  return await commit(actor,host,m,locks,save)?{ok:true,message:'Invasion force recalled · Guards return with their current injuries.'}:fail('Recall could not be saved. No deployment changed.');
 }
 if(mutuallyAllied({id:actor.id,alliances:a.alliances},{id:host.id,alliances:b.alliances}))return fail('End the alliance before sending a hostile force.');
 if(p.action!=='send-invasion'||!['warning','active'].includes(siegePhase(s,now))||s.invasion)return fail('Send one guard force during the declared siege warning or battle.');
 if(activeCount>=4)return fail('Four invasion forces are already travelling or fighting. Try again shortly.');
 const home=reinforcementDock(actor),landing=invasionLanding(host,s);if(!home||!landing)return fail('Complete your Airship Dock and choose a frontier with a safe landing outside its shield.');
 const cash=kingdomCashPosition(a);if(cash.arrears||cash.available<Math.max(20,cash.payroll*2))return fail('Fund your guards’ wages before sending them away.');
 if(p.guards!==undefined&&!Array.isArray(p.guards))return fail('Choose one or two ready guards.');const ready=readyReinforcementGuards(a,now),ids=Array.isArray(p.guards)?p.guards:ready.slice(0,2).map(w=>w.id);
 if(ids.length<1||ids.length>2||new Set(ids).size!==ids.length||ids.some((id:unknown)=>!ready.some(w=>w.id===id)))return fail('Choose one or two paid, fed, rested and equipped guards who are home.');
 const departAt=Math.max(now+60000,s.startsAt-travel(home,landing)),arriveAt=departAt+travel(home,landing);if(arriveAt>=s.endsAt-30000)return fail('There is not enough siege time left for the journey.');
 if(locks.has(actor.key)||locks.has(host.key))return fail('A kingdom change is saving. Try again.');locks.add(actor.key);locks.add(host.key);
 try{const x:any={...snapshotProfile(h)},y:any={...snapshotProfile(host.hero)},ad=islandDevelopment(x),bd=islandDevelopment(y),post=ad.projects.find(p=>p.id==='guard-post')!;const units=ids.map((id:string,index:number)=>{const w=ad.residents.find(w=>w.id===id)!;w.guard!.health=recoveredGuardHealth(w.guard!,now);w.guard!.recoverAt=s.endsAt+600000;const live=positions.find(g=>g.kingdom===actor.id&&g.resident===id&&!g.mission),q=live?{x:live.x,z:live.z}:world(actor,{...islandProjectEntrance(post),x:islandProjectEntrance(post).x+index*.8});return {resident:id,assignedAt:w.assignedAt,...q,swingAt:0,hitAt:0};});
  const m:KingdomInvasion={revision:1,stage:'assembling',startedAt:now,phaseAt:now,lastAt:now,departAt,arriveAt,home,landing,units,pillarDamage:0,guardDamage:0,injuries:0,result:'advancing'};ad.sieges.outgoing!.invasion=clone(m);bd.sieges.incoming!.invasion=clone(m);store(x,ad);store(y,bd);
  try{await save([[actor.key,x],[host.key,y]]);}catch{return fail('Deployment could not be saved. Your guards remain home.');}h.combatLoot=x.combatLoot;host.hero.combatLoot=y.combatLoot;return {ok:true,message:units.length+' guards assembling at the dock · Your home defence is reduced while they are away.'};
 }finally{locks.delete(actor.key);locks.delete(host.key);}
}
function beginReturn(m:KingdomInvasion,now:number,atHome=false){if(m.stage==='outbound'){const p=cargoPose({departAt:m.departAt,arriveAt:m.arriveAt,from:m.home,to:m.landing} as ContractCargo,now);m.landing={x:p.x,z:p.z};m.startY=p.y;m.stage='inbound';m.phaseAt=m.departAt=now;m.arriveAt=now+travel(m.landing,m.home);return;}m.stage='retreating';m.phaseAt=now;m.departAt=now+60000;m.arriveAt=m.departAt+travel(m.landing,m.home);if(atHome){m.landing={...m.home};m.arriveAt=m.departAt+1000;}}
type Frame={phase:string;last:number;checkpoint:number;units:InvasionUnit[];paths:Map<string,{goal:InvasionPoint;route:InvasionPoint[];at:number}>};
/** Bounded server actors. Only phase changes, damage and ten-second checkpoints write saves. */
export class KingdomInvasions{
 private frames=new Map<string,Frame>();private shown:GuardView[]=[];private busy=false;
 views(){return this.shown;}
 threats(host:string){return this.shown.filter(v=>v.defending===host&&v.health>0&&v.state!=='boarding').map(v=>({id:v.id,x:v.x,z:v.z,health:v.health}));}
 async tick(parties:SiegeParty[],players:SiegeParty[],guards:Map<string,GuardView>,locks:Set<string>,save:Save,now:number){
  if(this.busy)return {changed:false};this.busy=true;let changed=false;const shown:GuardView[]=[],seen=new Set<string>();
  try{for(const attacker of parties){const a=islandDevelopment(attacker.hero),s=a.sieges.outgoing,m0=s?.invasion;if(!s||!m0||m0.stage==='returned')continue;const host=parties.find(p=>p.id===s.defender),t=host&&islandDevelopment(host.hero).sieges.incoming;if(!host||t?.id!==s.id)continue;if(seen.size>=4)break;seen.add(s.id);if(locks.has(attacker.key)||locks.has(host.key)){shown.push(...this.shown.filter(v=>v.mission===s.id+':invasion'));continue;}
   const phase=m0.stage+':'+m0.phaseAt;let frame=this.frames.get(s.id);if(!frame||frame.phase!==phase){frame={phase,last:now,checkpoint:now,units:clone(m0.units),paths:new Map()};this.frames.set(s.id,frame);}
   const dt=Math.max(0,Math.min(1,(now-frame.last)/1000));frame.last=now;const previousUnits=clone(frame.units),m={...clone(m0),units:clone(frame.units)},terrain=islandDevelopment(host.hero),active=siegePhase(s,now)==='active';let write=false;
   const originals=new Map(m.units.map(u=>[u.resident,a.residents.find(w=>w.id===u.resident&&w.assignedAt===u.assignedAt)]));
   const move=(u:InvasionUnit,goal:InvasionPoint,on:SiegeParty,hostile=false)=>{
    goal={x:goal.x,z:goal.z+m.units.findIndex(v=>v.resident===u.resident)*.8};
    let path=frame!.paths.get(u.resident);if(!path||gap(path.goal,goal)>2||now-path.at>5000){path={goal,route:residentPath(islandDevelopment(on.hero),local(on,u),local(on,goal)).slice(1).map(q=>world(on,q)),at:now};frame!.paths.set(u.resident,path);}
    let left=dt*2.6;while(left>0&&path.route.length){const q=path.route[0],d=gap(u,q);if(d<.08){path.route.shift();continue;}const n=Math.min(left,d),next={x:u.x+(q.x-u.x)/d*n,z:u.z+(q.z-u.z)/d*n};if(hostile&&siegeBarrier(host,attacker.id,u,next,now))break;u.heading=Math.atan2(next.x-u.x,next.z-u.z)*180/Math.PI;u.x=next.x;u.z=next.z;left-=n;if(n===d)path.route.shift();}return gap(u,goal)<2;
   };
   if((mutuallyAllied({id:attacker.id,alliances:a.alliances},{id:host.id,alliances:terrain.alliances})||!['warning','active'].includes(siegePhase(s,now)))&&['assembling','outbound','fighting'].includes(m.stage)){m.result=s.outcome==='breached'||siegePhase(s,now)==='capture'?'breached':s.outcome==='withdrawn'?'withdrawn':siegePhase(s,now)==='repelled'?'repelled':'ended';beginReturn(m,now,m.stage==='assembling');write=true;}
   if(m.stage==='assembling'){
    const ready=m.units.map(u=>move(u,m.home,attacker)).every(Boolean);if(now>=m.departAt){if(ready&&reinforcementDock(attacker)){m.stage='outbound';m.phaseAt=now;m.departAt=now;m.arriveAt=now+travel(m.home,m.landing);write=true;}else if(now-m.phaseAt>120000){m.result='blocked';beginReturn(m,now,true);write=true;}else{m.departAt=now+5000;m.arriveAt=m.departAt+travel(m.home,m.landing);write=true;}}
   }else if(m.stage==='outbound'&&now>=m.arriveAt){m.stage='fighting';m.phaseAt=now;for(const [i,u]of m.units.entries())Object.assign(u,{x:m.landing.x+(i?1:0),z:m.landing.z});write=true;
   }else if(m.stage==='fighting'){
    if(!active||m.units.every(u=>{const w=originals.get(u.resident);return !w?.guard||w.guard.health<36||w.missedPaydays>=2||w.hunger<20||w.rest<20;})){m.result=active?'repelled':m.result;beginReturn(m,now);write=true;}
    else for(const u of m.units){const w=originals.get(u.resident);if(!w?.guard||w.guard.health<36||w.missedPaydays>=2||w.hunger<20||w.rest<20)continue;
     const enemies=[...guards.values()].filter(g=>!g.invasion&&(g.defending??g.kingdom)===host.id&&g.health>0&&!['recover','off-duty','unpaid','boarding'].includes(g.state)&&inSiegeParcel(s,host.slot,g,2)&&gap(u,g)<22).sort((x,y)=>gap(u,x)-gap(u,y));
     const opponent=enemies[0],ruler=players.find(p=>p.id===host.id&&p.hero.health>0&&p.hero.rideMode==='off'&&!(p.hero.pvpShieldUntil>now)&&inSiegeParcel(s,host.slot,p.hero)&&gap(u,p.hero)<12);
     const pillars=shieldNetwork(terrain.shields.pillars).hull.filter(p=>(p.damage??0)<shieldTiers[p.tier-1].strength&&inSiegeParcel(s,host.slot,world(host,p))),pillar=pillars.sort((x,y)=>gap(u,world(host,x))-gap(u,world(host,y)))[0];
     let goal:InvasionPoint|undefined=opponent??ruler?.hero;if(!goal&&pillar){const q=world(host,pillar),d=Math.max(1,gap(q,m.landing));goal={x:q.x+(m.landing.x-q.x)/d*2.2,z:q.z+(m.landing.z-q.z)/d*2.2};}if(!goal){m.result='breached';beginReturn(m,now);write=true;break;}
     move(u,goal,host,true);if(now-u.swingAt<2000)continue;
     if(opponent&&gap(u,opponent)<=3.5&&!siegeShieldLine(host,u,opponent)){
      const owner=parties.find(p=>p.id===opponent.kingdom);if(!owner)continue;const hit={...m,units:clone(m.units)};hit.units.find(v=>v.resident===u.resident)!.swingAt=now;hit.units.find(v=>v.resident===u.resident)!.hitAt=now;hit.guardDamage+=Math.min(12,opponent.health);hit.injuries+=Math.min(12,w.guard.health);hit.lastAt=now;
      const ok=await commit(attacker,host,hit,locks,save,drafts=>{const av=drafts.get(attacker.key)!.d.residents.find(v=>v.id===u.resident)!.guard!,bv=drafts.get(owner.key)!.d.residents.find(v=>v.id===opponent.resident)!.guard!;av.health=Math.max(0,av.health-12);av.hurtAt=now;bv.health=Math.max(0,recoveredGuardHealth(bv,now)-12);bv.hurtAt=now;bv.recoverAt=now+(bv.health?30000:180000);},[owner]);
      if(ok){Object.assign(m,hit);opponent.health=islandDevelopment(owner.hero).residents.find(v=>v.id===opponent.resident)!.guard!.health;opponent.swingAt=opponent.hitAt=now;write=false;changed=true;frame.checkpoint=now;}break;
     }else if(!opponent&&ruler&&gap(u,ruler.hero)<=3.5&&!siegeShieldLine(host,u,ruler.hero)){
      const hit=clone(m);hit.units.find(v=>v.resident===u.resident)!.swingAt=now;hit.guardDamage+=8;hit.lastAt=now;const health=Math.max(0,ruler.hero.health-8);
      if(await commit(attacker,host,hit,locks,save,drafts=>{drafts.get(host.key)!.hero.health=health||100;})){Object.assign(m,hit);ruler.hero.hitAt=now;if(!health){const o=kingdomOrigin(host.slot);Object.assign(ruler.hero,{x:o.x,z:o.z+7,pvpShieldUntil:now+60000,walkVX:0,walkVZ:0});}changed=true;frame.checkpoint=now;}break;
     }else if(!opponent&&!ruler&&pillar&&gap(u,world(host,pillar))<=4&&!siegeBarrier(host,attacker.id,u,u,now)){
      const hit=clone(m);hit.units.find(v=>v.resident===u.resident)!.swingAt=now;const damage=Math.min(12,shieldTiers[pillar.tier-1].strength-(pillar.damage??0));hit.pillarDamage+=damage;hit.lastAt=now;
      if(await commit(attacker,host,hit,locks,save,drafts=>{const b=drafts.get(host.key)!.d,p=b.shields.pillars.find(p=>p.id===pillar.id)!;p.damage=Math.min(shieldTiers[p.tier-1].strength,(p.damage??0)+damage);if(p.damage>=shieldTiers[p.tier-1].strength){for(const ss of [drafts.get(attacker.key)!.d.sieges.outgoing!,b.sieges.incoming!]){ss.outcome='breached';ss.endedAt=now;ss.captureUntil=now+300000;ss.invasion!.result='breached';}}})){Object.assign(m,hit);changed=true;frame.checkpoint=now;}break;
     }
    }
    if(now-m.phaseAt>90000&&m.pillarDamage===0&&m.guardDamage===0){m.result='blocked';beginReturn(m,now);write=true;}
   }else if(m.stage==='retreating'){
    const onHome=gap(m.landing,m.home)<2,ready=m.units.map(u=>move(u,onHome?m.home:m.landing,onHome?attacker:host,!onHome)).every(Boolean);
    if(!ready&&now-m.phaseAt>90000&&m.units.every(u=>gap(u,m.units[0])<6)){m.landing={x:m.units[0].x,z:m.units[0].z};frame.paths.clear();m.result=m.result==='breached'?'breached':'blocked';write=true;}
    if(ready&&now>=m.departAt){m.stage='inbound';m.phaseAt=now;m.departAt=now;m.arriveAt=now+(onHome?1000:travel(m.landing,m.home));write=true;}
    else if(now>=m.departAt){m.departAt=now+5000;m.arriveAt=m.departAt+(onHome?1000:travel(m.landing,m.home));write=true;}
   }else if(m.stage==='inbound'&&now>=m.arriveAt){m.stage='returned';m.phaseAt=m.returnedAt=now;for(const u of m.units)Object.assign(u,m.home);write=true;}
   if(write||now-frame.checkpoint>=10000){m.lastAt=now;if(await commit(attacker,host,m,locks,save,m.stage==='returned'?drafts=>{for(const u of m.units){const w=drafts.get(attacker.key)!.d.residents.find(w=>w.id===u.resident&&w.assignedAt===u.assignedAt);if(w?.guard)w.guard.recoverAt=now+(w.guard.health<120?60000:0);}}:undefined)){changed=true;frame.checkpoint=now;}else{this.frames.delete(s.id);continue;}}
   frame.units=clone(m.units);if(m.stage!==m0.stage)frame.phase='';
   if(['assembling','fighting','retreating'].includes(m.stage))for(const u of m.units){const w=islandDevelopment(attacker.hero).residents.find(w=>w.id===u.resident&&w.assignedAt===u.assignedAt);if(!w?.guard)continue;const before=previousUnits.find(v=>v.resident===u.resident),moving=!!before&&gap(u,before)>.05;shown.push({invasion:true,id:attacker.id+':'+u.resident,kingdom:attacker.id,defending:host.id,mission:s.id+':invasion',resident:u.resident,name:w.citizen?.name??islandCottages.find(c=>c.id===u.resident)!.resident,appearance:residentAppearanceCode(islandDevelopment(attacker.hero),islandCottages.findIndex(c=>c.id===u.resident)),x:u.x,z:u.z,y:(m.stage==='assembling'&&gap(u,m.home)<2||m.stage==='retreating'&&gap(u,m.landing)<2)?8+Math.max(0,Math.min(1,(now-m.departAt+3000)/3000))*6:m.stage==='fighting'&&now-m.phaseAt<3000?8+6*(1-(now-m.phaseAt)/3000):8,heading:u.heading??0,health:w.guard.health,state:m.stage==='fighting'?now-u.swingAt<800?'attack':moving?'pursue':'patrol':'boarding',swingAt:u.swingAt,hitAt:u.hitAt,moving});}
  }
  for(const key of this.frames.keys())if(!seen.has(key))this.frames.delete(key);this.shown=shown;return {changed};
  }finally{this.busy=false;}
 }
 async playerStrike(defender:SiegeParty,attacker:SiegeParty,id:string,locks:Set<string>,save:Save,now=Date.now()){
  const a=islandDevelopment(attacker.hero),s=a.sieges.outgoing,m=s?.invasion,v=this.shown.find(v=>v.id===id),h=defender.hero;if(!s||s.defender!==defender.id||!m||m.stage!=='fighting'||siegePhase(s,now)!=='active'||!v||v.kingdom!==attacker.id||v.health<=0||h.health<=0||h.pvpShieldUntil>now||h.rideMode!=='off'||!h.swordDrawn||h.castAt||h.woodcutTree||now-(h.swingAt??0)<1000||gap(v,h)>3.8||!inSiegeParcel(s,defender.slot,h)||siegeShieldLine(defender,v,h))return fail('Approach an invading guard on foot inside the declared frontier, with your sword drawn.');
  const next={...clone(m),units:clone(this.frames.get(s.id)?.units??m.units)},damage=Math.max(8,Math.min(35,equippedWeapon(h).damage));next.injuries+=Math.min(v.health,damage);next.units.find(u=>u.resident===v.resident)!.hitAt=now;next.lastAt=now;
  if(!await commit(attacker,defender,next,locks,save,drafts=>{const w=drafts.get(attacker.key)!.d.residents.find(w=>w.id===v.resident)!.guard!;w.health=Math.max(0,w.health-damage);w.hurtAt=now;}))return fail('The strike could not be saved. No damage committed.');
  h.swingAt=now;h.heading=Math.atan2(v.x-h.x,v.z-h.z)*180/Math.PI;v.health=Math.max(0,v.health-damage);v.hitAt=now;this.frames.delete(s.id);return {ok:true,message:'Invading guard struck · '+damage+' damage.'};
 }
}
export function invasionFlights(parties:SiegeParty[],now=Date.now()){
 return parties.flatMap(p=>{const d=islandDevelopment(p.hero),s=d.sieges.outgoing,m=s?.invasion;if(!s||!m||m.stage==='returned')return [];const returning=m.stage==='retreating'||m.stage==='inbound';return [{key:s.id+':invasion:'+(returning?'return':'out'),...(m.startY!==undefined?{startY:m.startY}:{}),invasion:true,destination:returning?s.attackerName:s.defenderName,label:'⚔ '+invasionPhaseLabel(m),guardPassengers:m.units.flatMap(u=>{const i=d.residents.findIndex(w=>w.id===u.resident&&w.assignedAt===u.assignedAt);return i<0?[]:[{name:d.residents[i].citizen?.name??islandCottages[i].resident,appearance:residentAppearanceCode(d,i)}];}),cargo:{id:1,good:'wood' as const,quantity:m.units.length,gold:0,supplier:s.attacker,supplierName:s.attackerName,departAt:m.departAt,arriveAt:m.arriveAt,from:returning?m.landing:m.home,to:returning?m.home:m.landing,state:'flying' as const}}];});
}
