import {invasionShelter} from './kingdom-invasion-model';
import {residentCanStartWork} from './resident-schedules';
import {residentLifePlan} from './resident-life';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {kingdomOrigin} from './kingdom-atlas';
import {islandBuildingTypes} from './island-planning';
import {applySiegeAction,type SiegeParty} from './kingdom-siege';
import {invasionAction,KingdomInvasions,invasionFlights,invasionLanding} from './kingdom-invasion';
import {readInvasion} from './kingdom-invasion-model';
import {readSieges} from './kingdom-siege-model';
import {deployedGuard} from './kingdom-reinforcements-model';
import {readyReinforcementGuards} from './kingdom-reinforcements';
import {KingdomGuardPatrols,guardDuty} from './kingdom-guards';
import {assignResident} from './resident-jobs';
import {snapshotProfile,restoreProfile} from './profile';
import {invasionStart,invasionParty,launched} from '../scripts/kingdom-invasion-fixture';
const save=async(_e:[string,any][])=>{};
test('launch uses owned ready guards and mirrored saved equipment; no duplicate home guard or reassignment',async()=>{
 const {a,b}=await launched(),d=islandDevelopment(a.hero),m=d.sieges.outgoing!.invasion!;assert.equal(m.units.length,2);assert.deepEqual(islandDevelopment(b.hero).sieges.incoming!.invasion,m);assert.deepEqual(readInvasion(m),m);assert.equal(d.economy.treasury,1000);assert.equal(a.hero.gold,77);assert(deployedGuard(d,'willow',invasionStart+2)?.offensive);assert(!guardDuty(d,0,invasionStart+2));assert.equal(readyReinforcementGuards(d,invasionStart+2).length,0);
 const patrols=new KingdomGuardPatrols();patrols.update(a,[],invasionStart+2);assert.equal(patrols.views().length,0);const o=kingdomOrigin(a.slot);a.hero.x=8;a.hero.z=704;assert(!assignResident(a.hero,{id:'willow',job:'wood'},invasionStart+2).ok);Object.assign(a.hero,{x:o.x+8,z:o.z+4});
 const restored=invasionParty(1);restoreProfile(restored.hero,snapshotProfile(a.hero));assert.deepEqual(islandDevelopment(restored.hero).sieges.outgoing!.invasion,m);
});

test('launch requires the declared enemy, own board, real dock, eligible unique guards, funds and one force',async()=>{
 for(const kind of ['board','dock','injured','wages','malformed','duplicate','foreign','cap']){const a=invasionParty(1),b=invasionParty(2);assert(applySiegeAction(a,b,{action:'declare',parcel:'west'},invasionStart).ok);let p:any={action:'send-invasion',guards:['willow']};const d=islandDevelopment(a.hero);if(kind==='board')a.hero.x+=20;if(kind==='dock')d.projects=d.projects.filter(p=>p.id!=='airship-dock');if(kind==='injured'){d.residents[0].guard!.health=20;d.residents[0].guard!.hurtAt=invasionStart;d.residents[0].guard!.recoverAt=invasionStart+60000;}if(kind==='wages')d.economy.treasury=0;if(kind==='malformed')p.guards='willow';if(kind==='duplicate')p.guards=['willow','willow'];if(kind==='foreign')p.guards=['oak'];a.hero.combatLoot=JSON.stringify({version:1,island:d});const before=JSON.stringify([a,b]);assert(!(await invasionAction(a,b,p,new Set(),save,invasionStart+1,kind==='cap'?4:0)).ok,kind);assert.equal(JSON.stringify([a,b]),before,kind);}
 const x=await launched();assert(!(await invasionAction(x.a,x.b,{action:'send-invasion'},x.locks,save,invasionStart+2)).ok);
});

test('failed deployment save commits no reservation, injury, treasury change or mirrored army',async()=>{
 const a=invasionParty(1),b=invasionParty(2);assert(applySiegeAction(a,b,{action:'declare',parcel:'west'},invasionStart).ok);const before=JSON.stringify([a,b]),locks=new Set<string>();assert(!(await invasionAction(a,b,{action:'send-invasion',guards:['willow']},locks,async()=>{throw Error('disk');},invasionStart+1)).ok);assert.equal(JSON.stringify([a,b]),before);assert.equal(locks.size,0);
});

test('real routes assemble, passengers fly, guards breach a frontier pillar and return with no property theft',async()=>{
 const {a,b,parties,locks}=await launched(),engine=new KingdomInvasions(),stages=new Set<string>(),path:number[]=[];let now=invasionStart+1,seenBoard=false,seenFlight=false,seenFight=false;
 for(let n=1;n<=1800;n++){now=invasionStart+n*1000;await engine.tick(parties,[],new Map(),locks,save,now);const m=islandDevelopment(a.hero).sieges.outgoing!.invasion!;stages.add(m.stage);seenBoard||=engine.views().some(v=>v.state==='boarding');seenFlight||=m.stage==='outbound'&&invasionFlights(parties,now).some(f=>f.guardPassengers.length===2);seenFight||=engine.views().some(v=>v.state==='attack');if(m.stage==='assembling')path.push(engine.views()[0]?.x??0);if(m.stage==='returned')break;}
 const d=islandDevelopment(a.hero),m=d.sieges.outgoing!.invasion!;assert.deepEqual([...stages],['assembling','outbound','fighting','retreating','inbound','returned']);assert(seenBoard&&seenFlight&&seenFight);assert(new Set(path).size>3,'Guards must actually walk to the dock');assert(m.pillarDamage>0);assert.equal(m.result,'breached');assert.equal(d.sieges.outgoing!.outcome,'breached');assert.equal(islandDevelopment(b.hero).sieges.incoming!.outcome,'breached');assert(islandDevelopment(b.hero).shields.pillars.some(p=>(p.damage??0)>0));assert(!deployedGuard(d,'willow',now));assert.equal(a.hero.gold,77);assert.equal(b.hero.gold,77);assert.equal(d.economy.treasury,1000);const before=JSON.stringify(parties);await engine.tick(parties,[],new Map(),locks,save,now);assert.equal(JSON.stringify(parties),before);
});

test('an equipped defending guard fights the invasion and real injuries survive a return',async()=>{
 const {a,b,parties,locks}=await launched(true),engine=new KingdomInvasions(),patrols=new KingdomGuardPatrols();let damaged=false,returned=false;
 for(let n=1;n<=1800;n++){const now=invasionStart+n*1000;patrols.update(b,[],now,undefined,engine.threats(b.id));await engine.tick(parties,[],patrols.actors,locks,save,now);const d=islandDevelopment(a.hero),m=d.sieges.outgoing!.invasion!;damaged||=m.guardDamage>0&&m.injuries>0;if(m.stage==='returned'){returned=true;break;}}
 assert(damaged&&returned);const d=islandDevelopment(a.hero);assert(d.residents.some(w=>w.guard&&w.guard.health<120));assert.equal(d.sieges.outgoing!.invasion!.result,'repelled');assert(islandDevelopment(b.hero).residents.some(w=>w.guard&&w.guard.hurtAt>0));
});

test('mid-flight recall reverses from the actual flight position and cannot teleport guards to either dock',async()=>{
 const {a,b,parties,locks}=await launched(),engine=new KingdomInvasions();let now=invasionStart;for(let n=1;n<600;n++){now=invasionStart+n*1000;await engine.tick(parties,[],new Map(),locks,save,now);const m=islandDevelopment(a.hero).sieges.outgoing!.invasion!;if(m.stage==='outbound'&&now>m.departAt+20000)break;}
 const old=islandDevelopment(a.hero).sieges.outgoing!.invasion!;assert.equal(old.stage,'outbound');assert((await invasionAction(a,b,{action:'recall-invasion'},locks,save,now)).ok);const m=islandDevelopment(a.hero).sieges.outgoing!.invasion!;assert.equal(m.stage,'inbound');assert(m.startY!>13);assert(gap(m.landing,old.home)>0&&gap(m.landing,old.landing)>0);assert.equal(m.departAt,now);assert(deployedGuard(islandDevelopment(a.hero),'willow',now));assert.equal(engine.views().length,0);
});
const gap=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);

test('defender can hit a real invading guard; range, friendly targets, cooldown and failed saves reject damage',async()=>{
 const {a,b,parties,locks}=await launched(),engine=new KingdomInvasions();let now=0;for(let n=1;n<600;n++){now=invasionStart+n*1000;await engine.tick(parties,[],new Map(),locks,save,now);if(islandDevelopment(a.hero).sieges.outgoing!.invasion!.stage==='fighting')break;}
 const v=engine.views()[0]!;assert(v);Object.assign(b.hero,{x:v.x+1,z:v.z,swordDrawn:true,swingAt:0});b.hero.pvpShieldUntil=now+60000;assert(!(await engine.playerStrike(b,a,v.id,locks,save,now)).ok);b.hero.pvpShieldUntil=0;const before=JSON.stringify(parties);assert(!(await engine.playerStrike(b,a,v.id,locks,async()=>{throw Error('disk');},now)).ok);assert.equal(JSON.stringify(parties),before);assert((await engine.playerStrike(b,a,v.id,locks,save,now)).ok);assert(islandDevelopment(a.hero).residents.find(w=>w.id===v.resident)!.guard!.health<120);assert(!(await engine.playerStrike(b,a,v.id,locks,save,now+1)).ok);assert(!(await engine.playerStrike(a,b,v.id,locks,save,now+2000)).ok);
});

test('malformed saved armies cannot add units or reserve arbitrary people; old sieges stay compatible',async()=>{
 const {a}=await launched(),s=islandDevelopment(a.hero).sieges.outgoing!,m=s.invasion!;for(const bad of [{...m,units:[]},{...m,units:[m.units[0],m.units[0]]},{...m,units:[{...m.units[0],resident:'invented'}]},{...m,units:[{...m.units[0],x:Infinity}]},{...m,arriveAt:m.departAt}])assert.equal(readInvasion(bad),undefined);const legacy={...s};delete legacy.invasion;assert.equal(readSieges({outgoing:legacy}).outgoing?.invasion,undefined);
});

test('invasion shelters household work without claiming that it already fled or granting supplies',async()=>{
 const {a,b,parties,locks}=await launched(),engine=new KingdomInvasions();let now=0;for(let n=1;n<600;n++){now=invasionStart+n*1000;await engine.tick(parties,[],new Map(),locks,save,now);if(islandDevelopment(a.hero).sieges.outgoing!.invasion!.stage==='fighting')break;}
 const d=islandDevelopment(b.hero),before=JSON.stringify(d);assert(invasionShelter(d,now));assert.equal(residentCanStartWork(d,0,now),false);assert.match(residentLifePlan(d,0,now)!.reason,/shelter/);assert.equal(JSON.stringify(d),before);assert(!invasionShelter(d,now+1000000));
});

test('phase checkpoint failures preserve the saved journey, and a recalled revision cannot resume an old attack',async()=>{
 const {a,b,parties,locks}=await launched(),engine=new KingdomInvasions();await engine.tick(parties,[],new Map(),locks,save,invasionStart+1000);const before=JSON.stringify(parties);await engine.tick(parties,[],new Map(),locks,async()=>{throw Error('disk');},invasionStart+11000);assert.equal(JSON.stringify(parties),before);assert.equal(locks.size,0);
 assert((await invasionAction(a,b,{action:'recall-invasion'},locks,save,invasionStart+12000)).ok);const recalled=islandDevelopment(a.hero).sieges.outgoing!.invasion!;await engine.tick(parties,[],new Map(),locks,save,invasionStart+13000);assert.equal(islandDevelopment(a.hero).sieges.outgoing!.invasion!.stage,'retreating');assert.equal(islandDevelopment(a.hero).sieges.outgoing!.invasion!.result,'withdrawn');assert(islandDevelopment(a.hero).sieges.outgoing!.invasion!.revision>=recalled.revision);
});
