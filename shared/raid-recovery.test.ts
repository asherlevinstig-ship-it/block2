import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {advanceRaidRecovery,raidRecoveryLine,raidRecoveryNotice} from './raid-recovery';
import {recordRaidReplacement,recordRaidBuildingWork,readRaidRecovery} from './raid-recovery-model';
import {advanceSteward,stewardTasks} from './kingdom-steward';
import {advanceResidents} from './resident-jobs';
import {recoveredGuardHealth} from './kingdom-guards-model';
import {readKingdomRaid,newRaidReport} from './kingdom-raid-model';
import {storeQuarriedStone,advanceTownUpgrade,townUpgradeWaitingForOwner} from './town-upgrades';
import {raidRecoveryTasks} from './raid-recovery';
const at=1800000000000;
function village(){
 const d=readIslandDevelopment({hall:{wood:30,builtAt:1,tier:2},cottages:['willow','meadow','sunrise','brook'].map(id=>({id,wood:20,builtAt:1})),steward:{enabled:true,initializedAt:at-60000,nextAt:at,reserve:20},economy:{treasury:500},meals:20,vegetables:20,projects:[{id:'kitchen',x:30,z:720,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'vegetable-patch',x:36,z:700,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1},{id:'lumberyard',x:-34,z:688,rotation:0,wood:0,stone:0,builtAt:0,placedAt:at-60000}]});
 d.residents.forEach((w,i)=>{w.present=i<4;w.job='rest';w.assignedAt=w.lastAt=w.foodAt=at;w.hunger=w.rest=100;w.fedUntil=at+1200000;});
 d.residents[0].job='guard';d.residents[0].guard={health:36,hurtAt:at-1000,recoverAt:at+20000};
 d.raid={id:'raid-recovery-check',phase:'finished',startedAt:at-90000,phaseAt:at,nextAt:at+3600000,landing:{x:48,z:700},target:{x:15,z:680},shipHealth:180,members:Array.from({length:3},()=>({dead:false,escaped:true,looted:true,wood:0,stone:0})),lostWood:2,lostStone:1,message:'Raid over',report:{...newRaidReport(),releasedAt:at}};
 const h={x:0,z:707,wood:0,gold:99,combatLoot:JSON.stringify({version:1,island:d})};return {d,h};
}

test('recovery uses one real potion, keeps the guard assignment and records no invented supplies',()=>{
 const {d,h}=village();d.potions=2;advanceSteward(h,d,at);
 assert.equal(d.potions,1);assert.equal(d.residents[0].guard!.health,76);assert.equal(d.residents[0].job,'guard');
 assert.equal(d.raid!.recovery!.wood,0);assert.equal(d.raid!.recovery!.stone,0);assert.equal(h.wood,0);assert.equal(d.stone,0);
 advanceRaidRecovery(d,at+1000);assert.equal(d.potions,1);assert.equal(h.gold,99);assert.equal(d.economy.treasury,500);
 const saved=readIslandDevelopment(JSON.parse(JSON.stringify(d)));advanceRaidRecovery(saved,at+2000);assert.equal(saved.potions,1);
 assert.deepEqual(readKingdomRaid(saved.raid)?.recovery,saved.raid!.recovery);
});

test('replacement counts real extraction, survives spending and ignores old or invalid output',()=>{
 const {d}=village();advanceRaidRecovery(d,at);recordRaidReplacement(d,'wood',2,at-1);recordRaidReplacement(d,'wood',-1,at);recordRaidReplacement(d,'wood',NaN,at);assert.equal(d.raid!.recovery!.wood,0);
 recordRaidReplacement(d,'wood',6,at+1000);storeQuarriedStone(d,2,at+1000);
 assert.equal(d.raid!.recovery!.wood,2);assert.equal(d.raid!.recovery!.stone,1);assert.equal(d.raid!.recovery!.suppliesAt,at+1000);
 d.stone=0;advanceRaidRecovery(d,at+2000);assert.equal(d.raid!.recovery!.stone,1);assert.equal(d.raid!.recovery!.resumedAt,0);
 recordRaidBuildingWork(d,'build','kitchen',at+2000);assert.equal(d.raid!.recovery!.resumedAt,0);
 recordRaidBuildingWork(d,'build','lumberyard',at+3000);advanceRaidRecovery(d,at+200000);assert(d.raid!.recovery!.completedAt);assert.match(raidRecoveryLine(d,at+200001),/Builders are back/);
});

test('disabled help, active raids, safe outcomes and cancelled blueprints do not invent recovery success',()=>{
 const {d}=village();d.steward.enabled=false;assert(!advanceRaidRecovery(d,at));assert(!d.raid!.recovery);d.steward.enabled=true;d.raid!.phase='raiding';assert(!advanceRaidRecovery(d,at));d.raid!.phase='finished';
 advanceRaidRecovery(d,at);d.projects=d.projects.filter(p=>p.id!=='lumberyard');advanceRaidRecovery(d,at+1);assert(!d.raid!.recovery!.site);assert(!d.raid!.recovery!.resumedAt);
 assert(!readRaidRecovery({startedAt:-1}));
 const safe=village().d;safe.raid!.lostWood=safe.raid!.lostStone=0;safe.residents[0].guard!.health=120;assert(!advanceRaidRecovery(safe,at));
});

test('food emergencies, manual locks and protected wages retain priority over raid replacements',()=>{
 const {d,h}=village();d.meals=0;d.vegetables=2;d.steward.locks=['meadow'];d.residents[1].job='farmer';d.economy.treasury=25;
 advanceSteward(h,d,at);assert.equal(d.residents[1].job,'farmer');assert.equal(d.residents[0].job,'guard');assert(stewardTasks(h,d,at)[0].priority>104);assert.equal(h.gold,99);assert.equal(d.economy.treasury,25);assert.equal(d.raid!.recovery!.wood,0);
});

test('automatic paid work replaces losses and resumes a placed building without job assignments',()=>{
 const {d,h}=village();d.potions=1;h.combatLoot=JSON.stringify({version:1,island:d});let supplied=false,resumed=false;
 for(let step=1;step<=40;step++){
  advanceResidents(h,at+step*30000);const next=islandDevelopment(h),r=next.raid!.recovery;
  if(r?.suppliesAt)supplied=true;if(r?.resumedAt)resumed=true;
  if(r?.completedAt)break;
 }
 const end=islandDevelopment(h),r=end.raid!.recovery!;
 assert(supplied);assert(resumed);assert(r.completedAt);assert.equal(end.residents[0].job,'guard');assert.equal(recoveredGuardHealth(end.residents[0].guard!,r.completedAt),120);
 assert(end.projects.find(p=>p.id==='lumberyard')!.wood>0);assert.equal(h.gold,99);assert(end.steward.events.some(e=>e.reason.includes('stolen')));
 assert(raidRecoveryNotice(end,r.completedAt));assert(!raidRecoveryNotice(end,r.completedAt+61000));
});

test('approved upgrade preview does not block automatic post-raid work, and empty sites release builders',()=>{
 const {d,h}=village();d.townUpgrades=[{target:'willow',kind:'townhouse',startedAt:at-1,wood:45,stone:25,work:0,completedAt:0,watchFinish:true}];
 d.projects=d.projects.filter(p=>p.id!=='lumberyard');advanceRaidRecovery(d,at);assert.equal(d.raid!.recovery!.site!.key,'town:willow');
 assert(townUpgradeWaitingForOwner(d,'town:willow'));
 recordRaidReplacement(d,'wood',2,at+1);recordRaidReplacement(d,'stone',1,at+1);
 assert(!townUpgradeWaitingForOwner(d,'town:willow'));assert(advanceTownUpgrade({wood:0,x:70,z:700},d,'town:willow',at+2));assert.equal(d.townUpgrades[0].work,1);
 const empty=village();advanceRaidRecovery(empty.d,at);recordRaidReplacement(empty.d,'wood',2,at+1);recordRaidReplacement(empty.d,'stone',1,at+1);
 assert(!raidRecoveryTasks(empty.d,0).some(t=>t.job==='build'),'a recovery builder cannot monopolise an unfunded site');assert(raidRecoveryTasks(empty.d,1).some(t=>t.job==='build'));
});

test('the automatic resident loop resumes a funded watched Townhouse after replacing raid losses',()=>{
 const {d,h}=village();d.projects=d.projects.filter(p=>p.id!=='lumberyard');
 d.townUpgrades=[{target:'willow',kind:'townhouse',startedAt:at-1,wood:45,stone:25,work:0,completedAt:0,watchFinish:true}];
 h.combatLoot=JSON.stringify({version:1,island:d});
 for(let step=1;step<=40;step++){advanceResidents(h,at+step*30000);if(islandDevelopment(h).raid?.recovery?.completedAt)break;}
 const end=islandDevelopment(h);assert(end.raid!.recovery!.suppliesAt);assert(end.raid!.recovery!.resumedAt);assert(end.raid!.recovery!.completedAt);
 assert(end.townUpgrades![0].work>0);assert(!end.townUpgrades![0].watchFinish);assert.equal(h.gold,99);
});
