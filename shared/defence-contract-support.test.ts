import {advanceResidentRest} from './resident-schedules';
import {advanceResidentCare} from './resident-care';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {readCombatLoot} from './combat-loot';
import {islandBuildingTypes} from './island-building-types';
import {readFocusCards} from './kingdom-focus-model';
import {defenceContractAction,defenceContractOffers,advanceDefenceContracts} from './inn-defence';
import {advanceSteward} from './kingdom-steward';
import {prepareDefenceContractSupport} from './defence-contract-support';
import {defenceSupportDepartureNotice} from './inn-defence-journey';
import {prepareKingdomDefence,policyGuardOreTarget} from './defence-readiness';
import {KingdomGuardPatrols} from './kingdom-guards';
import {kingdomOrigin} from './kingdom-atlas';
import {readDefenceLocalSupport} from './defence-support-model';
const at=Date.UTC(2026,11,27,16,6),save=async()=>{},local={x:8,z:704};
function party(n:number){const d=readIslandDevelopment();d.kingdom.publicId=String(n).repeat(24);d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.economy.treasury=1000;d.survey.iron=6;d.meals=100;d.vegetables=100;Object.assign(d.steward,{enabled:true,initializedAt:at-60000,nextAt:at+60000,reserve:20,cards:readFocusCards(['strength-protects']),philosophyDevelopment:{nextAt:at+7200000,plans:[],declined:[]}});
 d.projects=['inn','airship-dock','guard-post','blacksmith','kitchen','vegetable-patch'].map((id,i)=>{const t=islandBuildingTypes.find(t=>t.id===id)!;return {id:t.id,x:i<3?-30+i*18:40,z:i<3?675:700+(i-3)*15,rotation:0,wood:t.wood,stone:t.stone,placedAt:1,builtAt:1};});
 d.residents.forEach((w,i)=>{d.cottages[i].wood=i<4?20:0;d.cottages[i].builtAt=i<4?1:0;Object.assign(w,{present:i<4,job:n===2&&i<2?'guard':i===2?'cook':i===3?'farmer':'rest',assignedAt:at,lastAt:at,foodAt:at,fedUntil:at+1200000,hunger:100,rest:100,migration:'',guard:n===2&&i<2?{health:120,hurtAt:at,recoverAt:at}:undefined});});
 const o=kingdomOrigin(n);return {id:d.kingdom.publicId,key:'support'+n,slot:n,hero:{name:'King'+n,x:o.x+8,z:o.z+4,health:100,rideMode:'off',castAt:0,woodcutTree:'',wood:100,gold:99,combatLoot:JSON.stringify({version:1,island:d})}};}
function edit(p:ReturnType<typeof party>,fn:(d:ReturnType<typeof islandDevelopment>)=>void){const d=islandDevelopment(p.hero);fn(d);const b=readCombatLoot(p.hero.combatLoot);b.island=d;p.hero.combatLoot=JSON.stringify(b);}
async function setup(){const host=party(1),donor=party(2),token=host.id+':1';edit(host,d=>d.alliances.allies=[{id:donor.id,name:'Test',since:1,token}]);edit(donor,d=>d.alliances.allies=[{id:host.id,name:'Trial',since:1,token}]);let r=await defenceContractAction(host,undefined,{action:'post'},local,new Set(),save,at);assert(r.ok,r.message);// Legacy accepted contracts must also recover safely after an upgrade.
 edit(host,d=>delete d.inn!.defence!.contract!.localSupport);const id=islandDevelopment(host.hero).inn!.defence!.contract!.id;r=await defenceContractAction(donor,host,{action:'accept',id},local,new Set(),save,at+1);assert(r.ok,r.message);assert(islandDevelopment(host.hero).inn!.defence!.contract!.preparation!.supportRequired);return {host,donor,parties:[host,donor]};}
function steward(p:ReturnType<typeof party>,time:number){const d=islandDevelopment(p.hero);advanceSteward(p.hero,d,time);const b=readCombatLoot(p.hero.combatLoot);b.island=d;p.hero.combatLoot=JSON.stringify(b);return d;}
function warn(p:ReturnType<typeof party>){edit(p,d=>d.raid={id:'support-raid',phase:'approach',startedAt:at+2000,phaseAt:at+2000,nextAt:at+3600000,landing:{x:0,z:740},target:{x:0,z:700},shipHealth:180,members:Array.from({length:3},()=>({dead:false,escaped:false,looted:false,wood:0,stone:0})),lostWood:0,lostStone:0,message:'Raid',scout:{health:32,landedAt:0,spottedAt:0,observedAt:0,returningAt:0,resolvedAt:0,outcome:'pending'}});}

test('Steward equips an idle local guard with real stock and automatically releases the held allied departure',async()=>{
 const x=await setup(),before=islandDevelopment(x.host.hero),gold=before.economy.treasury,iron=before.survey.iron;const d=steward(x.host,at+1000),support=d.inn!.defence!.contract!.localSupport!;
 assert.equal(support.state,'ready');assert.equal(d.residents.find(w=>w.id===support.resident)!.job,'guard');assert.equal(d.economy.treasury,gold-25);assert.equal(d.survey.iron,iron-3);assert.equal(d.economy.ledger.filter(e=>e.kind==='guard-kit').length,1);assert.equal(d.residents[2].job,'cook');assert.equal(d.residents[3].job,'farmer');
 warn(x.host);await advanceDefenceContracts(x.parties,new Set(),save,at+2001);const donor=islandDevelopment(x.donor.hero),c=donor.inn!.defence!.contract!;assert.equal(c.state,'deployed');assert.equal(c.preparation!.verdict,'ready');assert.equal(c.localSupport!.resident,support.resident);assert.match(c.result,/Local guard ready/);
 const notice=defenceSupportDepartureNotice(donor,at+2001,'')!;assert(notice);assert.match(notice.message,/is on the way/);assert(!defenceSupportDepartureNotice(donor,at+2002,notice.key));assert(!defenceSupportDepartureNotice(donor,at+302002,''));
 const patrol=new KingdomGuardPatrols();patrol.update(x.host,[],at+2002);const a=patrol.actors.get(x.host.id+':'+support.resident)!;assert(a);assert(Math.hypot(a.goal.x,a.goal.z-700)<=3.01,'local guard patrols the actual supplies');assert.equal(a.protecting,c.hostName);
 const h=islandDevelopment(x.host.hero),spending=h.economy.ledger.filter(e=>e.kind==='guard-kit').length;prepareDefenceContractSupport(h,at+2003,()=>true);assert.equal(h.economy.ledger.filter(e=>e.kind==='guard-kit').length,spending);
});

test('missing materials, buildings, safe wages or an eligible resident keep support waiting without spending',async()=>{
 for(const block of ['iron','smith','post','payroll','food','resident','coverage','disabled']){const x=await setup();edit(x.host,d=>{if(block==='iron')d.survey.iron=0;if(block==='smith')d.projects=d.projects.filter(p=>p.id!=='blacksmith');if(block==='post')d.projects=d.projects.filter(p=>p.id!=='guard-post');if(block==='payroll')d.economy.treasury=45;if(block==='food')d.meals=d.bread=0;if(block==='resident')d.steward.locks=d.residents.map(w=>w.id);if(block==='coverage')d.projects.find(p=>p.id==='guard-post')!.x=70;if(block==='disabled')d.steward.enabled=false;});const d=islandDevelopment(x.host.hero),before=[d.economy.treasury,d.survey.iron];prepareDefenceContractSupport(d,at+1000,()=>true);assert.deepEqual([d.economy.treasury,d.survey.iron],before,block);assert(!d.residents.some(w=>w.job==='guard'),block);if(block!=='disabled')assert.equal(d.inn!.defence!.contract!.localSupport!.block,block);}
});

test('iron arrival lets the Steward finish equipment once, and waiting updates do not churn saves',async()=>{
 const x=await setup();edit(x.host,d=>d.survey.iron=0);let d=steward(x.host,at+1000);assert.equal(d.inn!.defence!.contract!.localSupport!.block,'iron');assert.equal(policyGuardOreTarget(d,at+1000),3);
 const s=JSON.stringify(d.inn!.defence!.contract!.localSupport);prepareDefenceContractSupport(d,at+2000,()=>true);assert.equal(JSON.stringify(d.inn!.defence!.contract!.localSupport),s);
 edit(x.host,d=>d.survey.iron=3);d=steward(x.host,at+61001);assert.equal(d.survey.iron,0);assert.equal(d.economy.ledger.filter(e=>e.kind==='guard-kit').length,1);assert.equal(d.inn!.defence!.contract!.localSupport!.state,'ready');
});

test('reusing a rested equipped guard respects manual shifts and does not buy another kit',async()=>{
 const x=await setup(),d=islandDevelopment(x.host.hero);d.schedulesStartedAt=1;const w=d.residents[0];w.job='guard';w.guard={health:120,hurtAt:at,recoverAt:at};w.shift='night';w.shiftLocked=true;d.steward.locks.push(d.residents[1].id);const before=[d.economy.treasury,d.survey.iron];prepareDefenceContractSupport(d,at,()=>true);assert.equal(w.shift,'night');assert.deepEqual([d.economy.treasury,d.survey.iron],before);
 delete w.shiftLocked;prepareDefenceContractSupport(d,at+1,()=>true);assert.equal(w.shift,'day');assert.equal(d.inn!.defence!.contract!.localSupport!.state,'ready');assert.deepEqual([d.economy.treasury,d.survey.iron],before);
});

test('expired contracts cannot recruit; malformed support records cannot send a departure update',async()=>{
 const x=await setup(),d=islandDevelopment(x.host.hero),c=d.inn!.defence!.contract!,before=JSON.stringify(d);assert(!prepareDefenceContractSupport(d,c.expiresAt,()=>true));assert.equal(JSON.stringify(d),before);assert(!defenceSupportDepartureNotice(d,at,''));assert(!readDefenceLocalSupport({state:'ready',at,reason:'x',resident:'fake'}));assert(!readDefenceLocalSupport({state:'ready',at:Infinity,reason:'x',resident:'willow'}));
});

test('guard equipment protects the payroll of household workers as well as named residents',async()=>{
 const x=await setup(),d=islandDevelopment(x.host.hero);d.economy.treasury=80;d.population.citizens=Array.from({length:12},(_,i)=>({id:'worker'+i,name:'Worker',home:'willow',appearance:0,personality:'industrious' as const,joinedAt:1,work:{job:'wood' as const,lastAt:at,savings:0,xp:0,completed:0,status:'Working',task:{job:'wood' as const,target:'tree',startedAt:at,endsAt:at+120000,from:{x:0,z:700},to:{x:2,z:700}}}}));const before=[d.economy.treasury,d.survey.iron];prepareKingdomDefence(d,at,()=>true);assert(!d.residents.some(w=>w.job==='guard'));assert.deepEqual([d.economy.treasury,d.survey.iron],before);
});


test('a failed paired departure save leaves the paid local guard in place but sends no allied guard or alert',async()=>{
 const x=await setup();steward(x.host,at+1000);warn(x.host);const before=JSON.stringify(x.parties);assert.equal((await advanceDefenceContracts(x.parties,new Set(),async()=>{throw Error('disk');},at+2001)).failed,1);assert.equal(JSON.stringify(x.parties),before);assert(!defenceSupportDepartureNotice(islandDevelopment(x.donor.hero),at+2001,''));
 await advanceDefenceContracts(x.parties,new Set(),save,at+2002);assert.equal(islandDevelopment(x.host.hero).economy.ledger.filter(e=>e.kind==='guard-kit').length,1);assert.equal(islandDevelopment(x.donor.hero).inn!.defence!.contract!.state,'deployed');
});

test('a food emergency releases the pending recruit reservation and does not buy equipment',async()=>{
 const x=await setup();edit(x.host,d=>d.survey.iron=0);let d=steward(x.host,at+1000);assert.equal(d.inn!.defence!.contract!.localSupport!.block,'iron');assert(d.inn!.defence!.contract!.localSupport!.resident);
 edit(x.host,d=>{d.meals=d.bread=0;d.vegetables=100;d.residents[2].job='rest';d.residents[2].rest=0;});d=steward(x.host,at+61001);assert.equal(d.inn!.defence!.contract!.localSupport!.block,'food');assert(!d.inn!.defence!.contract!.localSupport!.resident);assert(d.residents.some(w=>w.job==='cook'));assert.equal(d.economy.ledger.filter(e=>e.kind==='guard-kit').length,0);
});


test('accepted support can pause unlocked teaching while preserving food workers and manual assignments',async()=>{
 const x=await setup(),d=islandDevelopment(x.host.hero);d.residents[0].job='teacher';d.residents[1].job='teacher';d.steward.locks.push(d.residents[0].id);const gold=d.economy.treasury,iron=d.survey.iron;
 assert(prepareDefenceContractSupport(d,at+1,()=>true));assert.equal(d.residents[0].job,'teacher');assert.equal(d.residents[1].job,'guard');assert.equal(d.residents[2].job,'cook');assert.equal(d.residents[3].job,'farmer');assert.equal(d.economy.treasury,gold-25);assert.equal(d.survey.iron,iron-3);assert.equal(d.inn!.defence!.contract!.localSupport!.state,'ready');
});

test('routine defence cannot take a teacher without an accepted support request',()=>{
 const p=party(1),d=islandDevelopment(p.hero);d.residents[0].job=d.residents[1].job='teacher';prepareKingdomDefence(d,at,()=>true);assert(!d.residents.some(w=>w.job==='guard'));
});


test('posted request rests a resource worker through real care ticks, then equips before acceptance and dispatch',async()=>{
 const host=party(1),donor=party(2),token=host.id+':1';edit(host,d=>{d.alliances.allies=[{id:donor.id,name:'Test',since:1,token}];d.schedulesStartedAt=at-1;d.residents[0].job='stone';d.residents[0].rest=30;d.residents[1].job='teacher';d.steward.locks.push(d.residents[1].id);});edit(donor,d=>d.alliances.allies=[{id:host.id,name:'Trial',since:1,token}]);
 let result=await defenceContractAction(host,undefined,{action:'post'},local,new Set(),save,at);assert(result.ok,result.message);const id=islandDevelopment(host.hero).inn!.defence!.contract!.id;
 const treasury=islandDevelopment(host.hero).economy.treasury,iron=islandDevelopment(host.hero).survey.iron;
 assert.match(defenceContractOffers(donor,[host],at)[0].block,/preparing/);
 result=await defenceContractAction(donor,host,{action:'accept',id},local,new Set(),save,at+1);assert(!result.ok);assert.equal(islandDevelopment(host.hero).inn!.defence!.contract!.state,'posted');
 let d=steward(host,at+1000);assert.equal(d.inn!.defence!.contract!.localSupport!.block,'rest',JSON.stringify({s:d.inn!.defence!.contract!.localSupport,events:d.steward.events}));assert.equal(d.residents[0].job,'rest');assert.equal(d.residents[0].rest,30,'no instant recovery');assert.equal(d.inn!.defence!.contract!.localSupport!.block,'rest');assert.equal(d.economy.treasury,treasury);assert.equal(d.survey.iron,iron);
 let readyAt=0;for(let tick=1;tick<=30;tick++){const t=at+1000+tick*30000;edit(host,d=>{advanceResidentRest(d,0,t);advanceResidentCare(d,0,t);});d=steward(host,t);if(d.inn!.defence!.contract!.localSupport!.state==='ready'){readyAt=t;break;}assert.equal(d.residents[0].job,'rest','reserved recruit is not reassigned');}
 assert(readyAt,'real rest completes before the request expires');assert.equal(d.residents[0].job,'guard');assert.equal(d.residents[1].job,'teacher');assert.equal(d.residents[2].job,'cook');assert.equal(d.residents[3].job,'farmer');assert.equal(d.economy.ledger.filter(e=>e.kind==='guard-kit').length,1);assert.equal(d.survey.iron,iron-3);
 result=await defenceContractAction(donor,host,{action:'accept',id},local,new Set(),save,readyAt+1);assert(result.ok,result.message);warn(host);await advanceDefenceContracts([host,donor],new Set(),save,readyAt+2);assert.equal(islandDevelopment(donor.hero).inn!.defence!.contract!.state,'deployed');
});

test('food emergency releases a resting defence recruit to essential work',async()=>{
 const x=await setup();edit(x.host,d=>{d.residents[0].job='stone';d.residents[0].rest=30;d.steward.locks.push('meadow');});let d=steward(x.host,at+1000);assert.equal(d.inn!.defence!.contract!.localSupport!.block,'rest');
 edit(x.host,d=>{d.meals=d.bread=0;d.residents[2].job='rest';d.residents[2].rest=0;});d=steward(x.host,at+181000);assert.equal(d.inn!.defence!.contract!.localSupport!.block,'food');assert(!d.inn!.defence!.contract!.localSupport!.resident);assert.equal(d.economy.ledger.filter(e=>e.kind==='guard-kit').length,0);
});


test('a stale ready label cannot accept a new request after the local guard becomes unavailable',async()=>{
 const x=await setup();steward(x.host,at+1000);edit(x.host,d=>{d.inn!.defence!.contract!.state='posted';delete d.inn!.defence!.contract!.donor;delete d.inn!.defence!.contract!.acceptedAt;const w=d.residents.find(w=>w.job==='guard')!;w.rest=0;});edit(x.donor,d=>delete d.inn!.defence!.contract);
 const id=islandDevelopment(x.host.hero).inn!.defence!.contract!.id;
 assert.match(defenceContractOffers(x.donor,[x.host],at+1001)[0].block,/Team not ready/);const r=await defenceContractAction(x.donor,x.host,{action:'accept',id},local,new Set(),save,at+1001);assert(!r.ok);assert.equal(islandDevelopment(x.host.hero).inn!.defence!.contract!.state,'posted');
});
