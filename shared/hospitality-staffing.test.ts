import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {hospitalityStaffing} from './hospitality-staffing';
import {stewardTasks,advanceSteward} from './kingdom-steward';
import {recordHospitality} from './hospitality-finance';
import {newKingdomInn} from './kingdom-inn-model';

const at=1800000000000;
function fixture(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};
 d.steward.enabled=true;d.steward.initializedAt=at-600000;d.steward.nextAt=at;d.steward.reserve=80;
 d.economy.startedAt=at-600000;d.economy.nextPayAt=at+300000;d.economy.treasury=1000;
 d.meals=30;d.bread=32;d.flour=8;d.survey.grain=40;d.stone=100;
 for(const c of d.cottages){c.wood=20;c.builtAt=1;}
 d.projects=[['bakery',25,50,25],['mill',0,55,30],['inn',-28,60,30]].map(([id,x,wood,stone])=>({id:id as any,x:Number(x),z:675,rotation:0,wood:Number(wood),stone:Number(stone),builtAt:1,placedAt:1}));
 d.inn=newKingdomInn();for(const r of d.inn.rooms){r.ready=true;r.preparedAt=at-1;}
 d.visitors.shelves.bakery.stock=5;
 for(const [i,w] of d.residents.entries())Object.assign(w,{present:i===0,job:'rest',assignedAt:at-600000,lastAt:at-600000,foodAt:at,hunger:100,rest:100});
 const h={wood:100,combatLoot:''};return {d,h};
}
test('ready shelves and rooms release unlocked idle workers after the job hold',()=>{
 const {d,h}=fixture();d.residents[0].job='innkeeper';
 assert(!hospitalityStaffing(d,at).inn);advanceSteward(h,d,at);
 assert.notEqual(d.residents[0].job,'innkeeper');assert(d.steward.events.some(e=>e.job!=='innkeeper'));
});
test('manual locks and minimum assignment time survive demand reduction',()=>{
 for(const locked of [true,false]){const {d,h}=fixture();d.residents[0].job='innkeeper';
 if(locked)d.steward.locks=[d.residents[0].id];else d.residents[0].assignedAt=at-1000;
 advanceSteward(h,d,at);assert.equal(d.residents[0].job,'innkeeper');}
});
test('quiet surplus export tasks do not keep baking or milling indefinitely',()=>{
 const {d,h}=fixture();d.visitors.shelves.bakery.target=0;d.visitors.shelves.bakery.autoTarget=false;d.steward.enterprise={enabled:true,startedAt:at-1,kind:'hearthcraft',nextAt:at,work:0,status:'',crafted:0,listed:0};
 d.projects.push({id:'airship-dock',x:14,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1});
 assert(!stewardTasks(h,d,at).some(t=>t.job==='baker'||t.job==='miller'));
 d.bread=0;d.flour=0;const t=stewardTasks(h,d,at);assert(t.some(t=>t.job==='miller'));assert(hospitalityStaffing(d,at).bakery);
});
test('an occupied Inn retains care even without new arrivals or surplus meals',()=>{
 const {d,h}=fixture();d.meals=0;d.inn!.rooms[0].guest={id:1,name:'Guest',arrivalAt:at-30000,until:at+600000};
 assert(hospitalityStaffing(d,at).inn);assert(stewardTasks(h,d,at).some(t=>t.job==='innkeeper'));
});
test('room preparation respects the resident meal reserve and real incoming guests reopen reception',()=>{
 const {d}=fixture();for(const r of d.inn!.rooms)r.ready=false;
 assert(hospitalityStaffing(d,at).inn);d.meals=0;assert(!hospitalityStaffing(d,at).inn);
 d.visitors.active=[{id:1,name:'Guest',store:'bakery',arrivalAt:at+30000,buyAt:at+60000,endAt:at+180000,budget:8,roomBudget:6,outcome:'pending',paid:0}];
 assert(hospitalityStaffing(d,at).inn);
});
test('sustained loss requires two finished negative windows and is read-only',()=>{
 const {d}=fixture();recordHospitality(d,at-1800000,{wages:10});recordHospitality(d,at-900000,{wages:10});
 const saved=JSON.stringify(d);assert(hospitalityStaffing(d,at).losing);assert.match(hospitalityStaffing(d,at).status,/losing gold/);assert.equal(JSON.stringify(d),saved);
 assert(!hospitalityStaffing(d,at-900000).losing);recordHospitality(d,at-600000,{credited:20,bakerySales:20});assert(!hospitalityStaffing(d,at).losing);
});

test('busy affordable counters retain ordinary trade staffing until demand expires',()=>{
 const {d,h}=fixture();d.visitors.shelves.bakery.price=5;d.bread=16;
 d.visitors.receipts=[{at:at-300000,name:'A',store:'bakery',source:'capital',outcome:'bought',gold:5},{at:at-100000,name:'B',store:'bakery',source:'capital',outcome:'bought',gold:5}];
 assert(hospitalityStaffing(d,at).busyBakery);assert(stewardTasks(h,d,at).some(t=>t.job==='baker')===false);
 assert(!hospitalityStaffing(d,at+600001).busyBakery);
});
