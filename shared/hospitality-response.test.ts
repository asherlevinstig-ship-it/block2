import test from 'node:test';
import assert from 'node:assert/strict';
import {islandDevelopment,readIslandDevelopment} from './island-development';
import {hospitalityResponse} from './hospitality-response';
import {type HospitalityProblem,readHospitalityChoices} from './hospitality-choice-model';
import {advanceSteward,stewardTasks} from './kingdom-steward';
import {advanceBreadWork,breadReserve} from './breadworks';
import {advanceInnWork,innAction} from './kingdom-inn';
import {newKingdomInn} from './kingdom-inn-model';
import {kingdomPopulation} from './kingdom-population';

const at=1800000000000;
function fixture(){
 const d=readIslandDevelopment();
 d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};
 d.steward.enabled=true;d.steward.initializedAt=at-1000;d.steward.nextAt=at;d.steward.reserve=80;
 d.kingdom.startedAt=d.kingdom.lastAt=at-1000;d.kingdom.nextArrivalAt=at+3600000;
 d.economy.startedAt=at-1000;d.economy.nextPayAt=at+300000;d.economy.treasury=300;
 d.stone=100;d.meals=15;d.flour=8;d.bread=8;
 d.cottages[0].wood=20;d.cottages[0].builtAt=1;
 d.residents.forEach((w,i)=>Object.assign(w,{present:i===0,job:'rest',assignedAt:at-600000,rest:100,hunger:100}));
 d.projects=[{id:'bakery',x:25,z:675,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1},{id:'inn',x:-28,z:675,rotation:0,wood:60,stone:30,builtAt:1,placedAt:1}];
 d.inn=newKingdomInn();
 return d;
}
function feedback(d:ReturnType<typeof fixture>,problem:HospitalityProblem){
 d.visitors.hospitalityChoices=[{name:'Sylvie',at:at-20000,selected:false,problem,text:'A visitor chose a different kingdom.'},{name:'Cedar',at:at-10000,selected:false,problem,text:'A second visitor chose a different kingdom.'}];
}
const hero=(d:ReturnType<typeof fixture>)=>({x:0,z:707,health:100,rideMode:'off',castAt:0,woodcutTree:'',wood:100,gold:30,combatLoot:JSON.stringify({version:1,island:d})});

test('repeated Bakery turnaways promote a funded Baker and replenish shelves with real flour and surplus',()=>{
 const d=fixture(),h=hero(d);
 feedback(d,'bakery-stock');
 assert(hospitalityResponse(d,at).baking);
 assert.equal(stewardTasks(h,d,at).find(t=>t.job==='baker')?.priority,97);
 advanceSteward(h,d,at);assert.equal(d.residents[0].job,'baker');
 assert(advanceBreadWork(d,'baker',at+30000));assert(advanceBreadWork(d,'baker',at+60000));
 assert.equal(d.flour,6);assert.equal(d.bread,breadReserve(d));assert.equal(d.visitors.shelves.bakery.stock,4);
 assert.match(hospitalityResponse(d,at+60000).status,/4 loaves are available now/);
});

test('repeated room turnaways prioritise an Innkeeper, and the update reports rooms actually prepared',()=>{
 const d=fixture(),h=hero(d);feedback(d,'room-stock');
 d.visitors.shelves.bakery.stock=10;
 assert(hospitalityResponse(d,at).preparing);advanceSteward(h,d,at);assert.equal(d.residents[0].job,'innkeeper');
 const reserve=kingdomPopulation(d).foodPerBreak*2;
 for(let i=1;i<=4;i++)assert(advanceInnWork(d,at+30000*i));
 assert.equal(d.meals,13);assert(d.meals>=reserve);
 assert.match(hospitalityResponse(d,at+120000).status,/2 rooms are ready now/);
});

test('closed reception raises both shifts, and a full Inn cannot create extra rooms',()=>{
 const d=fixture();feedback(d,'reception');d.schedulesStartedAt=at-10000;
 const tasks=stewardTasks(hero(d),d,at).filter(t=>t.job==='innkeeper');
 assert.deepEqual(tasks.map(t=>[t.shift,t.priority]),[['day',94],['night',93]]);
 for(const [i,room]of d.inn!.rooms.entries())room.guest={id:i+1,name:'Guest '+i,arrivalAt:at-1000,until:at+300000};
 assert(!hospitalityResponse(d,at).preparing);assert.match(hospitalityResponse(d,at).status,/Both rooms are occupied/);
});

test('expired, duplicate and paused signals or a protected treasury cannot force new work',()=>{
 const d=fixture();feedback(d,'bakery-stock');d.visitors.hospitalityChoices![1]={...d.visitors.hospitalityChoices![0]};
 d.visitors.receipts.push({at:at-20000,name:'Sylvie',outcome:'empty',source:'capital',store:'bakery',gold:0});
 assert(!hospitalityResponse(d,at).baking);
 feedback(d,'bakery-stock');assert(!hospitalityResponse(d,at+3600001).baking);
 d.visitors.shelves.bakery.target=0;assert(!hospitalityResponse(d,at).baking);
 d.steward.enabled=false;assert(!advanceSteward(hero(d),d,at));
 d.steward.enabled=true;d.visitors.shelves.bakery.target=5;d.economy.treasury=d.steward.reserve;
 advanceSteward(hero(d),d,at);assert.equal(d.residents[0].job,'rest');assert.equal(d.economy.treasury,d.steward.reserve);
});

test('the report price action uses the quoted guest budget, checks access, and keeps existing bookings',()=>{
 const d=fixture();d.inn!.price=12;feedback(d,'room-price');d.visitors.hospitalityChoices![1].roomBudget=7;
 d.inn!.rooms[0].guest={id:1,name:'Existing guest',arrivalAt:at-1000,until:at+300000};
 const h=hero(d),request={action:'inn-lower-from-report',price:1};
 assert.equal(hospitalityResponse(d,at).price,7);assert(!innAction({...h,x:999},request,at).ok);
 assert(!innAction({...h,rideMode:'mounted'},request,at).ok);
 assert(!innAction({...h},request,at+3600001).ok);
 assert(innAction(h,request,at).ok);
 const saved=islandDevelopment(h);assert.equal(saved.inn!.price,7);assert.deepEqual(saved.inn!.rooms[0].guest,d.inn!.rooms[0].guest);
 assert.equal(saved.economy.treasury,300);assert.equal(h.gold,30);assert(!innAction(h,request,at).ok);
 assert.equal(hospitalityResponse(saved,at).price,undefined);
});

test('previously saved price reports are still actionable and missing meals block prep',()=>{
 const d=fixture();d.inn!.price=12;
 d.visitors.hospitalityChoices=readHospitalityChoices([{name:'Sylvie',at:at-10000,selected:false,text:'Sylvie chose Greenhaven because the room cost too much here.'}]);
 assert.equal(hospitalityResponse(d,at).price,6);
 feedback(d,'room-stock');d.meals=kingdomPopulation(d).foodPerBreak*2;
 assert(!hospitalityResponse(d,at).preparing);assert(!advanceInnWork(d,at));assert.match(hospitalityResponse(d,at).status,/surplus meals/);
});
