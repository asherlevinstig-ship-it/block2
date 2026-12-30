import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {advanceDungeonSteward,dungeonStewardFreeGold} from './dungeon-steward';
import {dungeonManagementChoice,readDungeonManagement,managedDungeonEntryReason} from './dungeon-management-model';
import {admitDungeonRun,advanceKingdomDungeon,kingdomDungeonAction} from './kingdom-dungeon';
import {readKingdomDungeon} from './kingdom-dungeon-model';
import {advanceDungeonBreak} from './dungeon-threat-model';
import {starterDungeonRooms} from './dungeon-room-plan';
const at=10000000;
function fixture(mode:'cards'|'welcome'|'treasure'|'safe'='safe'){
 const d=readIslandDevelopment({hall:{wood:30,builtAt:1,tier:2},stone:20,economy:{treasury:500}});d.kingdom.publicId='a'.repeat(24);d.steward.enabled=true;d.steward.reserve=20;d.projects=[{id:'dungeon-gate',x:15,z:675,rotation:0,wood:45,stone:35,builtAt:1,placedAt:1}];Object.assign(d.dungeon,{open:true,hold:true,nextAt:at+300000,management:{enabled:true,mode,nextAt:0,events:[]}});return d;
}
test('cards choose a meaningful default with safety winning conflicts and manual priority overriding it',()=>{
 assert.equal(dungeonManagementChoice({mode:'cards'},['fortune-favours-bold']).priority.id,'treasure');assert.equal(dungeonManagementChoice({mode:'cards'},['fortune-favours-bold','strength-protects']).priority.id,'safe');assert.equal(dungeonManagementChoice({mode:'cards'},['no-one-left-behind']).priority.id,'welcome');assert.equal(dungeonManagementChoice({mode:'cards'},[]).priority.id,'safe');assert.equal(dungeonManagementChoice({mode:'treasure'},['strength-protects']).priority.id,'treasure');
 const d=fixture('cards');d.steward.cards=['fortune-favours-bold'];assert(advanceDungeonSteward(d,at));assert.equal(d.dungeon.risk,'adventurous');d.steward.cards=['strength-protects'];assert(advanceDungeonSteward(d,at+300000));assert.equal(dungeonManagementChoice(d.dungeon.management!,d.steward.cards).priority.id,'safe');
});
test('welcome and treasure use bounded real risk and fees without changing a design or frozen run',()=>{
 const d=fixture('welcome');d.dungeon.risk='dangerous';d.dungeon.fee=80;d.dungeon.finale={kind:'boss',seconds:60};d.dungeon.layout=[{id:1,kind:'sentinel',x:7,z:246,rotation:0,stored:false}];const shape=JSON.stringify([d.dungeon.layout,d.dungeon.finale]);const r=admitDungeonRun({...d,dungeon:{...d.dungeon,management:undefined}},'A','locked','human',at-1000);assert(r.ok);if(!r.ok)return;const frozen=JSON.stringify(r.run.snapshot);d.dungeon.runs.push(r.run);advanceDungeonSteward(d,at);assert.equal(d.dungeon.risk,'controlled');assert.equal(d.dungeon.fee,3);assert(d.dungeon.advertise);assert.equal(JSON.stringify([d.dungeon.layout,d.dungeon.finale]),shape);assert.equal(JSON.stringify(d.dungeon.runs[0].snapshot),frozen);
 d.dungeon.management!.mode='treasure';advanceDungeonSteward(d,at+300000);assert.equal(d.dungeon.risk,'adventurous');assert.equal(d.dungeon.fee,5);assert.equal(d.dungeon.level,1);
});
test('Steward closes before a break, pays actual repair costs, then resumes only its own closure',()=>{
 const d=fixture();d.dungeon.instability=70;d.dungeon.condition=65;assert(advanceDungeonSteward(d,at));assert.equal(d.dungeon.instability,30);assert.equal(d.dungeon.condition,100);assert.equal(d.stone,16);assert.equal(d.economy.treasury,480);assert.equal(d.dungeon.costs,20);assert(d.dungeon.open);assert(!d.dungeon.management!.held);assert(d.dungeon.management!.events.some(e=>e.text.includes('20 kingdom gold')));assert(d.dungeon.management!.events.some(e=>e.text.includes('paused new entries')));assert(d.dungeon.management!.events.some(e=>e.text.includes('reopened')));
 const manual=fixture();manual.dungeon.open=false;const before=JSON.stringify(manual);assert(!advanceDungeonSteward(manual,at));assert.equal(JSON.stringify(manual),before);
});
test('missing supplies pause entries; cooldown prevents repeat spending and additional stone enables recovery',()=>{
 const d=fixture();d.stone=0;d.dungeon.instability=70;advanceDungeonSteward(d,at);assert(!d.dungeon.open);assert(d.dungeon.management!.held);assert.match(d.dungeon.helpNote!,/2 stone/);d.stone=4;assert(!advanceDungeonSteward(d,at+1));assert.equal(d.stone,4);advanceDungeonSteward(d,at+300000);assert(d.dungeon.open);assert.equal(d.stone,0);assert.equal(d.dungeon.costs,20);
});
test('wages, reserve and two payrolls are protected across repairs, admissions and upkeep',()=>{
 const d=fixture();d.residents[0].job='guard';d.residents[0].arrears=10;d.residents[0].wageAccrued=2;d.economy.treasury=42;d.dungeon.instability=70;d.dungeon.condition=30;assert.equal(dungeonStewardFreeGold(d),0);advanceDungeonSteward(d,at);assert.equal(d.economy.treasury,42);assert.equal(d.dungeon.costs,0);assert(!d.dungeon.open);assert(!admitDungeonRun(d,'B','no','human',at+1).ok);advanceKingdomDungeon(d,at+300000);assert.equal(d.economy.treasury,42);assert.equal(d.dungeon.costs,0);
});
test('new entries stop at the policy limit while existing locked expeditions remain active',()=>{
 const d=fixture();d.dungeon.management!.nextAt=at+300000;const r=admitDungeonRun(d,'A','ongoing','human',at);assert(r.ok);d.dungeon.instability=60;assert.match(managedDungeonEntryReason(d.dungeon,d.steward),/maintenance/);assert(!admitDungeonRun(d,'B','blocked','human',at+1).ok);advanceDungeonSteward(d,at+1);assert(!d.dungeon.open);assert.equal(d.dungeon.runs[0].status,'active');assert.equal(d.dungeon.runs.length,1);
});
test('automation respects pauses, licences and disconnected plans',()=>{
 const d=fixture('treasure');d.hall.tier=1;advanceDungeonSteward(d,at);assert.equal(d.dungeon.risk,'controlled');assert(!d.dungeon.advertise);
 const disabled=fixture();disabled.dungeon.management!.enabled=false;disabled.dungeon.instability=80;let before=JSON.stringify(disabled);assert(!advanceDungeonSteward(disabled,at));assert.equal(JSON.stringify(disabled),before);disabled.dungeon.management!.enabled=true;disabled.steward.enabled=false;before=JSON.stringify(disabled);assert(!advanceDungeonSteward(disabled,at));assert.equal(JSON.stringify(disabled),before);
 const broken=fixture();broken.dungeon.open=false;broken.dungeon.management!.held=true;broken.dungeon.rooms=starterDungeonRooms();broken.dungeon.rooms.links=[];advanceDungeonSteward(broken,at);assert(!broken.dungeon.open);assert.match(broken.dungeon.helpNote!,/Connect/);
});
test('warning containment can be repaired but an active break is never bypassed',()=>{
 const d=fixture();d.dungeon.instability=100;advanceDungeonBreak(d.dungeon,at,true);advanceDungeonSteward(d,at);assert.equal(d.dungeon.break!.phase,'averted');assert.equal(d.dungeon.instability,60);assert(!d.dungeon.open);assert(!d.dungeon.management!.held,'A break-sealed or manually closed gate is not a Steward closure');advanceDungeonSteward(d,at+300000);assert(!d.dungeon.open);
 const active=fixture();active.dungeon.instability=100;advanceDungeonBreak(active.dungeon,at,true);advanceDungeonBreak(active.dungeon,at+120000,true);const before=JSON.stringify(active);assert(!advanceDungeonSteward(active,at+121000));assert.equal(JSON.stringify(active),before);
});
test('owner setting validates and persists; closing manually cancels automatic reopening',()=>{
 const d=fixture();d.dungeon.open=false;d.dungeon.management!.held=true;const h={x:15,z:680.5,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};assert(!kingdomDungeonAction(h,{action:'steward',enabled:true,mode:'made-up'},at).ok);assert(kingdomDungeonAction(h,{action:'steward',enabled:true,mode:'cards'},at).ok);assert.equal(islandDevelopment(h).dungeon.management!.mode,'cards');assert(kingdomDungeonAction(h,{action:'configure',risk:'controlled',fee:0,share:0,theme:'highland',open:false,hold:true},at+1).ok);assert(!islandDevelopment(h).dungeon.management!.held);assert(!islandDevelopment(h).dungeon.open);assert(readKingdomDungeon(islandDevelopment(h).dungeon).management);assert.equal(readDungeonManagement({enabled:true,mode:'bad'}),undefined);
});
test('one real invitation is funded with protected gold and not repeated next shift',()=>{
 const d=fixture('welcome');d.dungeon.instability=40;advanceDungeonSteward(d,at);assert(d.dungeon.advertise);assert.equal(d.dungeon.contract?.reward,20);assert.equal(d.economy.treasury,480);assert.equal(d.dungeon.costs,0,'An invitation is escrow until a visitor earns it');advanceDungeonSteward(d,at+300000);assert.equal(d.economy.treasury,480);assert.equal(d.dungeon.contract?.id,1);assert(d.dungeon.management!.events.some(e=>e.text.includes('20-gold')));
 const poor=fixture('welcome');poor.economy.treasury=39;poor.dungeon.instability=40;advanceDungeonSteward(poor,at);assert(!poor.dungeon.contract);assert.equal(poor.economy.treasury,39);
});
