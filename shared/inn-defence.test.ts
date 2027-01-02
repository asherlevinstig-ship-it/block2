import {QuarryBattles} from './quarry-battle';
import {KingdomInvasions} from './kingdom-invasion';
import {assessDefencePreparation} from './defence-preparation';
import {readDefencePreparation} from './defence-preparation-model';
import {SharedKingdomWorld} from '../server/shared-kingdom-world';
import {createHash} from 'node:crypto';
import {defenceJourney,defenceReturnNotice} from './inn-defence-journey';
import {snapshotProfile,restoreProfile} from './profile';
import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {islandBuildingTypes} from './island-building-types';
import {defenceContractAction,defenceContractOffers,advanceDefenceContracts,contractGuards,recordContractStrike} from './inn-defence';
import {readInnDefence,defenceRequestLife} from './inn-defence-model';
import {readFocusCards} from './kingdom-focus-model';
import {kingdomOrigin} from './kingdom-atlas';
import {advanceReinforcements,reinforcementFlights,validReinforcement,type ReinforcementParty} from './kingdom-reinforcements';
import {deployedGuard,reinforcementPhase,readReinforcements} from './kingdom-reinforcements-model';
import {guardDuty,KingdomGuardPatrols} from './kingdom-guards';
import {newRaidReport} from './kingdom-raid-model';
import {kingdomFinance} from './kingdom-finance';
import {CrownwoodCombat} from './combat';
import {KingdomAirshipRaids} from '../server/kingdom-airship-raids';
const at=1000000,id=(n:number)=>String(n).repeat(24),token=id(1)+':1',save=async()=>{},local={x:8,z:704};
function party(n:number):ReinforcementParty{const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.steward.enabled=true;d.steward.cards=readFocusCards(['strength-protects']);d.economy.treasury=1000;d.meals=30;
 d.projects=['inn','airship-dock','guard-post'].map((key,i)=>{const t=islandBuildingTypes.find(t=>t.id===key)!;return {id:t.id,x:-30+i*18,z:675,rotation:0,wood:t.wood,stone:t.stone,builtAt:1,placedAt:1};});
 d.residents.forEach((w,i)=>{d.cottages[i].wood=i<2?20:0;d.cottages[i].builtAt=i<2?1:0;Object.assign(w,{present:i<2,job:i<2?'guard':'rest',assignedAt:1,lastAt:at,hunger:100,rest:100,migration:'',guard:i<2?{health:120,hurtAt:0,recoverAt:0}:undefined});});
 const o=kingdomOrigin(n);return {id:id(n),key:'key'+n,slot:n,hero:{name:'King'+n,x:o.x+8,z:o.z+4,wood:100,gold:81,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})}};}
function edit(p:ReinforcementParty,fn:(d:ReturnType<typeof islandDevelopment>)=>void){const d=islandDevelopment(p.hero);fn(d);p.hero.combatLoot=JSON.stringify({version:1,island:d});}
function setup(){const host=party(1),donor=party(2);edit(host,d=>d.alliances.allies=[{id:donor.id,name:'Ally',since:1,token}]);edit(donor,d=>d.alliances.allies=[{id:host.id,name:'Ally',since:1,token}]);return {host,donor,parties:[host,donor]};}
async function posted(){const x=setup();const r=await defenceContractAction(x.host,undefined,{action:'post'},local,new Set(),save,at);assert(r.ok,r.message);return {...x,c:islandDevelopment(x.host.hero).inn!.defence!.contract!};}
async function accepted(){const x=await posted(),r=await defenceContractAction(x.donor,x.host,{action:'accept',id:x.c.id},local,new Set(),save,at+1);assert(r.ok,r.message);return x;}
function raid(p:ReinforcementParty,phase:'approach'|'raiding'|'finished'='approach'){edit(p,d=>d.raid={id:'goblin-contract-test',phase,startedAt:at+1000,phaseAt:at+1000,nextAt:at+3600000,landing:{x:0,z:740},target:{x:0,z:700},shipHealth:180,members:Array.from({length:3},()=>({dead:false,escaped:false,looted:false,wood:0,stone:0})),message:'Raid',lostWood:0,lostStone:0,report:newRaidReport()});}
async function deployed(){const x=await accepted();raid(x.host);assert.equal((await advanceDefenceContracts(x.parties,new Set(),save,at+1001)).failed,0);const c=islandDevelopment(x.host.hero).inn!.defence!.contract!,m=islandDevelopment(x.donor.hero).alliances.reinforcements!.missions.find(m=>m.id===c.mission)!;assert(m);return {...x,m};}
function strike(x:Awaited<ReturnType<typeof deployed>>){const h=islandDevelopment(x.host.hero),d=islandDevelopment(x.donor.hero);assert(recordContractStrike(h,d,x.m,x.m.arriveAt+1));x.host.hero.combatLoot=JSON.stringify({version:1,island:h});x.donor.hero.combatLoot=JSON.stringify({version:1,island:d});}
test('host explicitly funds one request and the real 24 gold is held once',async()=>{const {host,c}=await posted();assert.equal(islandDevelopment(host.hero).economy.treasury,976);assert.equal(c.escrow,24);assert.equal(host.hero.gold,81);assert.equal(c.state,'posted');assert(!(await defenceContractAction(host,undefined,{action:'post'},local,new Set(),save,at+1)).ok);assert.equal(islandDevelopment(host.hero).economy.treasury,976);});
test('requests require own Inn/board, on-foot activity, docks, reserves and two paydays',async()=>{for(const bad of ['far','dead','mounted','busy','dock','inn','gold','wages']){const {host}=setup();if(bad==='dead')host.hero.health=0;if(bad==='mounted')host.hero.rideMode='hover';if(bad==='busy')host.hero.castAt=1;edit(host,d=>{if(bad==='dock')d.projects=d.projects.filter(p=>p.id!=='airship-dock');if(bad==='inn')d.projects=d.projects.filter(p=>p.id!=='inn');if(bad==='gold')d.economy.treasury=1;if(bad==='wages')d.residents[0].arrears=1000;});const before=host.hero.combatLoot;assert(!(await defenceContractAction(host,undefined,{action:'post'},bad==='far'?{x:80,z:700}:local,new Set(),save,at)).ok,bad);assert.equal(host.hero.combatLoot,before);}});
test('only current allies with the defence card and spare ready guards can accept',async()=>{for(const bad of ['alliance','card','single','hurt','rest','home-raid','dock','stale']){const x=await posted();edit(x.donor,d=>{if(bad==='alliance')d.alliances.allies=[];if(bad==='card')d.steward.cards=[];if(bad==='single')d.residents[1].present=false;if(bad==='hurt')d.residents.forEach(w=>{if(w.guard){w.guard.health=20;w.guard.hurtAt=at;w.guard.recoverAt=at+60000;}});if(bad==='rest')d.residents.forEach(w=>w.rest=20);if(bad==='dock')d.projects=d.projects.filter(p=>p.id!=='airship-dock');});if(bad==='home-raid')raid(x.donor);const before=JSON.stringify(x.parties);assert(!(await defenceContractAction(x.donor,x.host,{action:'accept',id:bad==='stale'?'fake':x.c.id},local,new Set(),save,at+1)).ok,bad);assert.equal(JSON.stringify(x.parties),before);}});
test('Not now commits no guards or gold; acceptance waits safely at home for a real raid',async()=>{const x=await posted();assert.equal(defenceContractOffers(x.donor,x.parties,at+1).length,1);const before=JSON.stringify(x.parties);assert((await defenceContractAction(x.donor,x.host,{action:'decline'},local,new Set(),save,at+1)).ok);assert.equal(JSON.stringify(x.parties),before);assert((await defenceContractAction(x.donor,x.host,{action:'accept',id:x.c.id},local,new Set(),save,at+2)).ok);await advanceDefenceContracts(x.parties,new Set(),save,at+30000);assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.state,'accepted');assert(!deployedGuard(islandDevelopment(x.donor.hero),'willow',at+30000));assert.equal(islandDevelopment(x.donor.hero).economy.treasury,1000);});
test('failed paired acceptance or dispatch save does not change either kingdom',async()=>{const x=await posted(),before=JSON.stringify(x.parties),locks=new Set<string>();assert(!(await defenceContractAction(x.donor,x.host,{action:'accept',id:x.c.id},local,locks,async()=>{throw Error('disk');},at+1)).ok);assert.equal(JSON.stringify(x.parties),before);assert.equal(locks.size,0);const y=await accepted();raid(y.host);const old=JSON.stringify(y.parties);assert.equal((await advanceDefenceContracts(y.parties,new Set(),async()=>{throw Error('disk');},at+1001)).failed,1);assert.equal(JSON.stringify(y.parties),old);});
test('Steward dispatches one guard by a real airship and retains another at home',async()=>{const x=await deployed(),d=islandDevelopment(x.donor.hero);assert.equal(x.m.guards.length,1);assert.equal(reinforcementPhase(x.m,at+1002),'boarding');assert(deployedGuard(d,x.m.guards[0].resident,at+1002));assert(!guardDuty(d,0,at+1002));assert(guardDuty(d,1,at+1002));assert.equal(contractGuards(d,at+1002).length,0);assert.equal(reinforcementFlights(x.parties,x.m.departAt+1).length,1);assert(validReinforcement(x.host,x.donor,x.m,x.m.arriveAt));assert.equal(readReinforcements(d.alliances.reinforcements)!.missions[0].raid,x.m.raid);});
test('raid reinforcements walk at the host, target real raiders, and do not leave a home copy',async()=>{const x=await deployed(),patrols=new KingdomGuardPatrols(),o=kingdomOrigin(x.host.slot);raid(x.host,'raiding');patrols.update(x.donor,[],x.m.arriveAt);assert(!patrols.views().some(a=>a.resident===x.m.guards[0].resident));patrols.update(x.host,[],x.m.arriveAt,{owner:x.donor,mission:x.m},[{id:'raid:1',x:x.m.to.x,z:x.m.to.z,health:48}]);const actor=patrols.views().find(a=>a.kingdom===x.donor.id&&a.resident===x.m.guards[0].resident)!;assert(actor);assert.equal(actor.defending,x.host.id);assert.equal(actor.state,'attack');assert(Math.hypot(actor.x-x.m.to.x,actor.z-x.m.to.z)<1);});
test('only a deployed, matching actual-hit record counts toward the contract',async()=>{const x=await deployed(),h=islandDevelopment(x.host.hero),d=islandDevelopment(x.donor.hero);assert(!recordContractStrike(h,d,x.m,x.m.arriveAt-1));assert(!recordContractStrike(h,d,{...x.m,raid:'fake'},x.m.arriveAt+1));assert.equal(h.inn!.defence!.contract!.strikes,0);assert(recordContractStrike(h,d,x.m,x.m.arriveAt+1));assert.equal(h.inn!.defence!.contract!.strikes,1);assert.equal(d.inn!.defence!.contract!.strikes,1);});
test('real contribution and a clean finished raid pay the funded reward once, improve relations, and book return',async()=>{const x=await deployed();strike(x);edit(x.host,d=>{d.raid!.phase='finished';});const at=x.m.arriveAt+20000;await advanceDefenceContracts(x.parties,new Set(),save,at);const h=islandDevelopment(x.host.hero),d=islandDevelopment(x.donor.hero),c=d.inn!.defence!.contract!;assert.equal(c.state,'complete');assert.equal(c.paid,24);assert.equal(c.escrow,0);assert.equal(h.economy.treasury,976);assert.equal(d.economy.treasury,1024);assert.equal(h.economy.treasury+d.economy.treasury,2000);assert(d.tradePartners?.length);const back=d.alliances.reinforcements!.missions[0];assert.equal(back.state,'returning');assert(deployedGuard(d,back.guards[0].resident,at));const before=JSON.stringify(x.parties);await advanceDefenceContracts(x.parties,new Set(),save,at+1);assert.equal(JSON.stringify(x.parties),before);await advanceReinforcements(x.parties,new Set(),save,back.arriveAt);assert.equal(islandDevelopment(x.donor.hero).alliances.reinforcements!.missions[0].state,'returned');assert(!deployedGuard(islandDevelopment(x.donor.hero),back.guards[0].resident,back.arriveAt));});
test('no contribution, stolen supplies, a cancelled raid, alliance loss or recall cannot earn the reward',async()=>{for(const bad of ['no-hits','stolen','cancelled','alliance','timeout']){const x=await deployed();if(bad!=='no-hits')strike(x);edit(x.host,d=>{d.raid!.phase='finished';if(bad==='stolen')d.raid!.lostWood=2;if(bad==='cancelled')d.raid!.report!.cancelled=true;if(bad==='alliance')d.alliances.allies=[];if(bad==='timeout')d.raid!.phase='raiding';});await advanceDefenceContracts(x.parties,new Set(),save,bad==='timeout'?x.m.expiresAt:x.m.arriveAt+1000);const d=islandDevelopment(x.donor.hero),h=islandDevelopment(x.host.hero);assert.equal(d.economy.treasury,1000,bad);assert.equal(h.economy.treasury,1000,bad);assert.equal(d.inn!.defence!.contract!.paid,0);assert.equal(d.alliances.reinforcements!.missions[0].state,'returning');}});
test('unused requests refund exact escrow, remain idempotent, and finance treats refunds as returned costs',async()=>{for(const acceptedFirst of [false,true]){const x=acceptedFirst?await accepted():await posted();await advanceDefenceContracts(x.parties,new Set(),save,at+defenceRequestLife);const d=islandDevelopment(x.host.hero);assert.equal(d.economy.treasury,1000);assert.equal(d.inn!.defence!.contract!.state,'cancelled');assert.equal(kingdomFinance(d,at+defenceRequestLife).expenses,0);const before=JSON.stringify(x.parties);await advanceDefenceContracts(x.parties,new Set(),save,at+defenceRequestLife+1);assert.equal(JSON.stringify(x.parties),before);}});
test('a full receiving treasury holds an earned reward until space exists',async()=>{const x=await deployed();strike(x);edit(x.host,d=>d.raid!.phase='finished');edit(x.donor,d=>d.economy.treasury=4294967295);await advanceDefenceContracts(x.parties,new Set(),save,x.m.arriveAt+1);assert.equal(islandDevelopment(x.host.hero).inn!.defence!.contract!.state,'payment-pending');edit(x.donor,d=>d.economy.treasury-=24);await advanceDefenceContracts(x.parties,new Set(),save,x.m.arriveAt+2);assert.equal(islandDevelopment(x.donor.hero).economy.treasury,4294967295);assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.paid,24);});
test('malformed contract saves cannot create rewards or unsafe reinforcement routes',async()=>{assert.equal(readInnDefence(undefined),undefined);for(const contract of [{id:'fake'},{...(await posted()).c,escrow:999},{...(await posted()).c,donor:id(1)},{...(await posted()).c,state:'complete',settledAt:0}])assert.equal(readInnDefence({sequence:1,contract})?.contract,undefined);const x=await deployed();assert.equal(readReinforcements({sequence:1,missions:[{...x.m,raid:'x'.repeat(81)}]})!.missions.length,0);});
test('real raid manager credits an allied hit, saves the donor injury with the host, then pays only after the raid finishes',async()=>{
 const x=await deployed();raid(x.host,'raiding');const now=x.m.arriveAt+10;edit(x.host,d=>d.raid!.phaseAt=now);const combat=new CrownwoodCombat([]),locks=new Set<string>(),writes:[string,any][][]=[];
 const room:any={state:{players:new Map([['host',x.host.hero]]),goblins:[]},combat,clients:[]},manager=new KingdomAirshipRaids(room,()=>({}),locks,async rows=>{writes.push(rows);});
 await manager.tick(x.parties,new Map(),now);const threat=manager.threats(x.host.id)[0];assert(threat);const w=islandDevelopment(x.donor.hero).residents[0],actor={id:x.donor.id+':willow',kingdom:x.donor.id,defending:x.host.id,resident:w.id,mission:x.m.id,ready:true,x:threat.x,z:threat.z,health:120,swingAt:0,hitAt:0};
 const before=combat.goblins[manager.views(now)[0].indices[0]].health;await manager.tick(x.parties,new Map([[actor.id,actor]]),now+2001);
 assert.equal(combat.goblins[manager.views(now)[0].indices[0]].health,before-14);assert.equal(islandDevelopment(x.host.hero).inn!.defence!.contract!.strikes,1);assert.equal(islandDevelopment(x.donor.hero).residents[0].guard!.health,114);assert(writes.some(rows=>rows.some(([k])=>k===x.host.key)&&rows.some(([k])=>k===x.donor.key)));assert.equal(islandDevelopment(x.donor.hero).economy.treasury,1000);
 for(const index of manager.views(now)[0].indices)combat.hitRaidEnemy(index,1000,x.host.hero,now+3000);
 await manager.tick(x.parties,new Map(),now+4000);await manager.tick(x.parties,new Map(),now+35000);
 assert.equal(islandDevelopment(x.host.hero).raid!.phase,'finished');await advanceDefenceContracts(x.parties,locks,save,now+35001);assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.paid,24);assert.equal(islandDevelopment(x.donor.hero).residents[0].guard!.health,114);assert.equal(locks.size,0);
});


test('failed reward save preserves escrow and retries exactly once; guard return blocks a new contract',async()=>{
 const x=await deployed();strike(x);edit(x.host,d=>d.raid!.phase='finished');const now=x.m.arriveAt+1000,before=JSON.stringify(x.parties),locks=new Set<string>();
 assert.equal((await advanceDefenceContracts(x.parties,locks,async()=>{throw Error('disk');},now)).failed,1);assert.equal(JSON.stringify(x.parties),before);assert.equal(locks.size,0);
 await advanceDefenceContracts(x.parties,locks,save,now+1);assert.equal(islandDevelopment(x.donor.hero).economy.treasury,1024);
 assert(!(await defenceContractAction(x.donor,undefined,{action:'post'},local,locks,save,now+2)).ok);
 const saved=JSON.stringify(x.parties);await advanceDefenceContracts(x.parties,locks,save,now+3);assert.equal(JSON.stringify(x.parties),saved);
});


test('guard visibly walks from the Post to the boarding ship, boards once, and is present aboard in flight',async()=>{
 const x=await accepted(),patrols=new KingdomGuardPatrols();patrols.update(x.donor,[],at+500);const home=patrols.views().find(v=>v.resident==='willow')!;assert(home);
 raid(x.host);await advanceDefenceContracts(x.parties,new Set(),save,at+1001);const m=islandDevelopment(x.donor.hero).alliances.reinforcements!.missions[0];
 const boarding=reinforcementFlights(x.parties,at+1002).find(f=>f.key===m.id+':sent')!;assert(boarding);assert.equal(boarding.guardPassengers![0].name,home.name);assert.equal(boarding.destination,m.hostName);
 const samples:any[]=[];for(let t=at+1002;t<m.departAt-3000;t+=250){patrols.update(x.donor,[],t);const a=patrols.views().find(v=>v.resident==='willow')!;if(a)samples.push({x:a.x,z:a.z});}
 assert(samples.length>2);assert(Math.hypot(samples[0].x-home.x,samples[0].z-home.z)<1);const last=samples.at(-1)!;assert(Math.hypot(last.x-m.from.x,last.z-m.from.z)<1.5,'reached dock before boarding');assert(samples.some(p=>Math.hypot(p.x-home.x,p.z-home.z)>3));
 for(const t of [m.departAt-2999,m.departAt-1000,m.departAt+1]){patrols.update(x.donor,[],t);assert(!patrols.views().some(v=>v.resident==='willow'),'no shore copy after boarding');}
 assert.equal(reinforcementFlights(x.parties,m.departAt+1)[0].guardPassengers!.length,1);
});

test('home arrival waits for saved return, walks from the dock and produces one short return notice across reloads',async()=>{
 const x=await deployed();strike(x);edit(x.host,d=>{d.raid!.phase='finished';d.raid!.report!.recoveredWood=2;});edit(x.donor,d=>{d.residents[0].guard!.health=83;d.residents[0].guard!.hurtAt=x.m.arriveAt+1000;d.residents[0].guard!.recoverAt=x.m.arriveAt+31000;});const ended=x.m.arriveAt+1000;
 await advanceDefenceContracts(x.parties,new Set(),save,ended);let d=islandDevelopment(x.donor.hero),m=d.alliances.reinforcements!.missions[0];assert(!defenceReturnNotice(d,ended,''));assert.equal(defenceJourney(d,ended)!.paid,24);assert.match(defenceJourney(d,ended)!.stock,/No timber or stone lost/);assert.match(defenceJourney(d,ended)!.recovered,/2 timber/);assert.match(defenceJourney(d,ended)!.injuries,/83\/120/);
 assert(deployedGuard(d,'willow',m.arriveAt+1),'return remains away until its save commits');assert(!defenceReturnNotice(d,m.arriveAt+1,''));
 const before=x.donor.hero.combatLoot;assert.equal((await advanceReinforcements(x.parties,new Set(),async()=>{throw Error('disk');},m.arriveAt+1)).failed,1);assert.equal(x.donor.hero.combatLoot,before);assert(!defenceReturnNotice(islandDevelopment(x.donor.hero),m.arriveAt+1,''));
 await advanceReinforcements(x.parties,new Set(),save,m.arriveAt+2);d=islandDevelopment(x.donor.hero);const notice=defenceReturnNotice(d,m.arriveAt+2,'')!;assert(notice);assert.match(notice.message,/24 gold/);assert(!defenceReturnNotice(d,m.arriveAt+3,notice.key));assert(!defenceReturnNotice(d,m.arriveAt+300001,''));
 const restored=party(2);restoreProfile(restored.hero,snapshotProfile(x.donor.hero));assert(!defenceReturnNotice(islandDevelopment(restored.hero),m.arriveAt+4,notice.key));assert.equal(defenceJourney(islandDevelopment(restored.hero),m.arriveAt+4)!.injuries,defenceJourney(d,m.arriveAt+4)!.injuries);
 const patrols=new KingdomGuardPatrols();patrols.update(x.donor,[],m.arriveAt+2);const a=patrols.views().find(v=>v.resident==='willow')!;assert(a);assert(Math.hypot(a.x-m.to.x,a.z-m.to.z)<.01);assert(!a.mission);assert(!a.protecting);const start={x:a.x,z:a.z};for(let t=m.arriveAt+252;t<m.arriveAt+10002;t+=250)patrols.update(x.donor,[],t);const walked=patrols.views().find(v=>v.resident==='willow')!;assert(Math.hypot(walked.x-start.x,walked.z-start.z)>3);
});

test('recorded defence outcomes survive later raids; malformed outcome numbers and old arrivals stay quiet',async()=>{
 const x=await deployed();strike(x);edit(x.host,d=>{d.raid!.phase='finished';d.raid!.lostWood=2;d.raid!.report!.recoveredStone=1;});await advanceDefenceContracts(x.parties,new Set(),save,x.m.arriveAt+1);
 const d=islandDevelopment(x.donor.hero),j=defenceJourney(d,x.m.arriveAt+2)!;assert.match(j.stock,/Lost 2 timber/);assert.equal(j.paid,0);raid(x.host);assert.equal(defenceJourney(islandDevelopment(x.donor.hero),x.m.arriveAt+3)!.stock,j.stock);
 const c=d.inn!.defence!.contract!,r=readInnDefence({sequence:1,contract:{...c,raidResult:{lostWood:-1},guards:[{resident:'willow',name:'Guard',health:Infinity}]}})!;assert(!r.contract!.raidResult);assert(!r.contract!.guards);assert(!defenceReturnNotice(d,x.m.arriveAt+3,''));
});


test('a contract accepted during an active raid waits for the next warning instead of dispatching too late',async()=>{
 const x=await accepted();raid(x.host,'raiding');await advanceDefenceContracts(x.parties,new Set(),save,at+1001);assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.state,'accepted');assert(!islandDevelopment(x.donor.hero).alliances.reinforcements?.missions.length);
 edit(x.host,d=>{d.raid!.phase='approach';d.raid!.id='next-raid';});await advanceDefenceContracts(x.parties,new Set(),save,at+1002);assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.state,'deployed');assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.raid,'next-raid');
});


test('saving either kingdom never deletes or resets a deployed guard actor at the ally dock',async()=>{
 const x=await deployed(),now=x.m.arriveAt+1000,guards=new KingdomGuardPatrols();guards.update(x.host,[],now,{owner:x.donor,mission:x.m});const actor=guards.actors.get(x.donor.id+':willow')!;assert(actor);actor.x+=12;const start=actor.x;
 const hostEntry={key:x.host.key,slot:x.host.slot,hero:x.host.hero},donorEntry={key:x.donor.key,slot:x.donor.slot,hero:x.donor.hero},alias=createHash('sha256').update('kingdom:'+x.host.key).digest('hex').slice(0,24);
 const runtime:any=Object.create(SharedKingdomWorld.prototype);Object.assign(runtime,{quarryBattles:new QuarryBattles(),quarryTexts:new Map(),invasions:new KingdomInvasions(),nextInvasion:Infinity,nextGuards:0,records:new Map([[x.host.id,hostEntry],[x.donor.id,donorEntry],[alias,hostEntry]]),keys:new Map([['observer',x.host.key]]),locks:new Set([x.host.key,x.donor.key]),guards,airshipRaids:{threats:()=>[]},dungeonBreaks:{threats:()=>[]},fieldEncounters:{threats:()=>[]},guardTexts:new Map(),room:{state:{players:new Map([['observer',x.host.hero]])},clients:[]}});
 runtime.advanceGuards(now+501);assert.equal(guards.actors.get(actor.id),actor);assert(Math.abs(actor.x-start)<2,'save must not recreate actor at the Dock');assert.equal(actor.mission,x.m.id);
});


test('Mara-type solo defence is Risky and the Steward holds it until local support is ready',async()=>{
 const x=await accepted();edit(x.host,d=>{d.residents.forEach(w=>w.job='rest');});let p=assessDefencePreparation(x.donor,x.host,at+10);assert.equal(p.verdict,'risky');assert.equal(p.requiredHits,15);assert.equal(p.availableHits,14);assert.equal(p.localGuards,0);assert.equal(p.enemyCount,3);
 raid(x.host);edit(x.host,d=>d.raid!.scout={health:32,landedAt:0,spottedAt:0,observedAt:0,returningAt:0,resolvedAt:0,outcome:'pending'});await advanceDefenceContracts(x.parties,new Set(),save,at+1001);let d=islandDevelopment(x.donor.hero);assert.equal(d.inn!.defence!.contract!.state,'accepted');assert.equal(d.inn!.defence!.contract!.preparation!.verdict,'risky');assert(!d.alliances.reinforcements?.missions.length);
 const before=JSON.stringify(x.parties);let writes=0;await advanceDefenceContracts(x.parties,new Set(),async()=>{writes++;},at+1002);assert.equal(JSON.stringify(x.parties),before);assert.equal(writes,0,'unchanged waiting checks must not save both profiles repeatedly');
 edit(x.host,d=>{d.residents[0].job='guard';});p=assessDefencePreparation(x.donor,x.host,at+1003);assert.equal(p.verdict,'ready');assert.equal(p.localGuards,1);await advanceDefenceContracts(x.parties,new Set(),save,at+1003);d=islandDevelopment(x.donor.hero);assert.equal(d.inn!.defence!.contract!.state,'deployed');assert.equal(d.inn!.defence!.contract!.preparation!.verdict,'ready');assert(deployedGuard(d,'willow',at+1003));assert(!deployedGuard(d,'meadow',at+1003));
});

test('readiness notices equipment, healing, blocked travel and shifts rather than granting strength',async()=>{
 for(const condition of ['no-kit','no-dock','shift-ends']){const x=await accepted();const when=condition==='shift-ends'?Date.UTC(2026,11,27,16,24):at+1;
  edit(x.donor,d=>{if(condition==='no-kit')d.residents[0].guard=undefined;if(condition==='no-dock')d.projects=d.projects.filter(p=>p.id!=='airship-dock');if(condition==='shift-ends'){d.schedulesStartedAt=1;d.residents[0].shift='day';d.residents[1].shift='night';}});
  const before=JSON.stringify(x.parties),p=assessDefencePreparation(x.donor,x.host,when);assert.equal(p.verdict,'need-support',condition);assert.equal(JSON.stringify(x.parties),before);if(condition==='shift-ends')assert.match(p.reason,/shift/);
 }
 const x=await accepted();edit(x.host,d=>{d.residents[1].job='rest';d.residents[0].guard={health:72,hurtAt:at,recoverAt:at};});edit(x.donor,d=>{d.residents[0].guard={health:72,hurtAt:at,recoverAt:at};d.residents[1].job='rest';});assert.equal(assessDefencePreparation(x.donor,x.host,at).verdict,'need-support');
});

test('Mara historical strength is Risky; a full local guard makes the same three-raider team Ready',async()=>{
 const x=await accepted();edit(x.host,d=>{d.residents[1].job='rest';d.residents[0].job='rest';});edit(x.donor,d=>{d.residents[0].guard={health:120,hurtAt:at,recoverAt:at};});
 assert.equal(assessDefencePreparation(x.donor,x.host,at).verdict,'risky');edit(x.host,d=>d.residents[0].job='guard');const p=assessDefencePreparation(x.donor,x.host,at);assert.equal(p.verdict,'ready');assert.equal(p.availableHits,28);assert.equal(p.requiredHits,15);
 edit(x.host,d=>{d.residents[0].guard={health:72,hurtAt:at,recoverAt:at};});edit(x.donor,d=>d.residents[0].guard={health:72,hurtAt:at,recoverAt:at});assert.equal(assessDefencePreparation(x.donor,x.host,at).guard,'meadow');edit(x.donor,d=>d.residents[1].guard={health:72,hurtAt:at,recoverAt:at});assert.equal(assessDefencePreparation(x.donor,x.host,at).verdict,'risky');
});

test('readiness flags late arrivals and counts only local guards whose patrol covers supplies',async()=>{
 const x=await accepted();raid(x.host);edit(x.host,d=>{d.residents[1].job='rest';d.residents[0].guard={health:72,hurtAt:at,recoverAt:at};d.raid!.phaseAt=at-44000;});let p=assessDefencePreparation(x.donor,x.host,at);assert.equal(p.verdict,'need-support');assert.match(p.reason,/after the raiders/);
 edit(x.host,d=>{d.raid=undefined;d.projects.find(p=>p.id==='guard-post')!.x=60;});p=assessDefencePreparation(x.donor,x.host,at);assert.equal(p.localGuards,0);assert.equal(p.verdict,'risky');
});

test('readiness updates are paired durable changes and malformed saved estimates cannot enable dispatch',async()=>{
 const x=await accepted();edit(x.host,d=>d.residents.forEach(w=>w.job='rest'));raid(x.host);const before=JSON.stringify(x.parties);assert.equal((await advanceDefenceContracts(x.parties,new Set(),async()=>{throw Error('disk');},at+1001)).failed,1);assert.equal(JSON.stringify(x.parties),before);
 const p=assessDefencePreparation(x.donor,x.host,at);assert(readDefencePreparation(p));assert.equal(readDefencePreparation({...p,verdict:'always-win'}),undefined);assert.equal(readDefencePreparation({...p,requiredHits:Infinity}),undefined);assert.equal(readDefencePreparation({...p,localGuards:999}),undefined);
 const c=islandDevelopment(x.host.hero).inn!.defence!.contract!;assert(!readInnDefence({sequence:1,contract:{...c,preparation:{verdict:'ready'}}})!.contract!.preparation);
});


test('a stale Ready estimate is recalculated before dispatch and a held request still refunds on expiry',async()=>{
 const x=await accepted();edit(x.host,d=>{d.residents.forEach(w=>w.job='rest');d.inn!.defence!.contract!.preparation={verdict:'ready',reason:'Old estimate',checkedAt:at,travelSeconds:1,localGuards:8,enemyCount:0,availableHits:999,requiredHits:0,guard:'willow'};});raid(x.host);edit(x.host,d=>d.raid!.scout={health:32,landedAt:0,spottedAt:0,observedAt:0,returningAt:0,resolvedAt:0,outcome:'pending'});
 await advanceDefenceContracts(x.parties,new Set(),save,at+1001);assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.state,'accepted');assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.preparation!.verdict,'risky');
 await advanceDefenceContracts(x.parties,new Set(),save,at+defenceRequestLife);assert.equal(islandDevelopment(x.host.hero).economy.treasury,1000);assert.equal(islandDevelopment(x.donor.hero).economy.treasury,1000);assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.state,'cancelled');
});


test('raid result reports recovered guard health but preserves an actual fresh injury',async()=>{
 for(const fresh of [false,true]){const x=await deployed(),now=x.m.arriveAt+1000;raid(x.host,'finished');edit(x.donor,d=>{const w=d.residents.find(w=>w.id===x.m.guards[0].resident)!;w.guard={health:fresh?70:36,hurtAt:fresh?now:1,recoverAt:fresh?now+120000:1};});await advanceDefenceContracts(x.parties,new Set(),save,now+1);const c=islandDevelopment(x.donor.hero).inn!.defence!.contract!;assert.equal(c.guards![0].health,fresh?70:120);assert.equal(c.paid,0,'health reporting does not award a combat reward');}
});


test('full assault: real patrols and ordinary combat protect supplies, pay Mara once and return her home',async()=>{
 const x=await deployed(),start=x.m.arriveAt-50000;edit(x.host,d=>{d.residents[1].job='rest';d.raid!.phase='approach';d.raid!.phaseAt=start;d.raid!.startedAt=start;});
 const o=kingdomOrigin(x.host.slot);x.host.hero.x=o.x+40;x.host.hero.z=o.z-40;
 const combat=new CrownwoodCombat([]),locks=new Set<string>(),patrols=new KingdomGuardPatrols(),room:any={state:{players:new Map([['observer',x.host.hero]]),goblins:[]},combat,clients:[]},manager=new KingdomAirshipRaids(room,()=>({}),locks,save);let end=0;
 for(let t=start;t<=start+600000;t+=100){
  patrols.update(x.host,[],t,undefined,manager.threats(x.host.id));patrols.update(x.donor,[],t);
  const mission=islandDevelopment(x.donor.hero).alliances.reinforcements!.missions.find(m=>m.id===x.m.id)!;
  if(['deployed','return-boarding'].includes(reinforcementPhase(mission,t)))patrols.update(x.host,[],t,{owner:x.donor,mission},manager.threats(x.host.id));
  combat.update(new Map(),t,.1);
  if((t-start)%1000===0){await manager.tick(x.parties,patrols.actors,t);await advanceDefenceContracts(x.parties,locks,save,t);await advanceReinforcements(x.parties,locks,save,t);}
  if(islandDevelopment(x.donor.hero).alliances.reinforcements!.missions.find(m=>m.id===x.m.id)!.state==='returned'){end=t;break;}
 }
 const host=islandDevelopment(x.host.hero),donor=islandDevelopment(x.donor.hero),c=donor.inn!.defence!.contract!;
 console.log('FULL_ASSAULT_RESULT',JSON.stringify({end,phase:host.raid!.phase,strikes:c.strikes,paid:c.paid,lostWood:host.raid!.lostWood,lostStone:host.raid!.lostStone,guardHits:host.raid!.report?.guardStrikes,returned:donor.alliances.reinforcements!.missions[0].state}));
 assert(end,'Mara returns on normal transport clocks');assert.equal(host.raid!.phase,'finished');assert(c.strikes>0,'Mara lands real server-owned combat hits');assert(host.raid!.report!.guardStrikes>c.strikes,'local guard also lands real hits');assert(host.raid!.members.every(m=>m.dead),'all three ordinary raiders are defeated');assert.equal(host.raid!.lostWood,0);assert.equal(host.raid!.lostStone,0);assert.equal(c.paid,24);assert.equal(donor.economy.ledger.filter(e=>e.kind==='allied-service').length,1);assert.equal(locks.size,0);
});
