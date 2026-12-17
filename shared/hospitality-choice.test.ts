import test from 'node:test';
import assert from 'node:assert/strict';
import {dispatchHospitalityTraveller,type HospitalityKingdom} from './hospitality-choice';
import {hospitalityInterval,hospitalityTravellers} from './hospitality-choice-model';
import {islandDevelopment,readIslandDevelopment} from './island-development';
import {newKingdomInn} from './kingdom-inn-model';
import {buildFerryRoutes} from './kingdom-ferries';
import {kingdomOrigin} from './kingdom-atlas';
import {advanceCapitalVisitors} from './capital-visitors';
import {availableShelfStock} from './retail-stock-model';
import {visitorIntent} from './visitor-intentions';
import {visitorShuttlePose} from './visitor-shuttle';

const at=1800000000000;
const guest=hospitalityTravellers[Math.floor(at/hospitalityInterval)%hospitalityTravellers.length];
const save=async()=>{};

function kingdom(id:string,slot:number){
 const d=readIslandDevelopment();
 d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.kingdom.reputation=80;d.visitorAccess.name=id;
 d.visitors.startedAt=at-1000;d.visitors.lastAt=at-1000;d.visitors.nextWaveAt=at+3600000;
 d.projects=[{id:'inn',x:-28,z:675,rotation:0,wood:60,stone:30,builtAt:1,placedAt:1},{id:'airship-dock',x:14,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'bakery',x:29,z:675,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1}];
 d.decor.push({id:'square',kind:'village-square',x:18,z:699,rotation:0,placedAt:1});
 d.cottages[0].wood=20;d.cottages[0].builtAt=1;
 Object.assign(d.residents[0],{present:true,job:'innkeeper',assignedAt:1,hunger:100,rest:100});
 d.inn=newKingdomInn();d.inn.rooms[0]={ready:true,preparedAt:at-100,servicedAt:at-100,work:0};
 Object.assign(d.visitors.shelves.bakery,{stock:3,price:5,stockedAt:at-100});
 d.economy.startedAt=at-100;d.economy.treasury=100;d.economy.routeIncome=true;
 return {id,key:id,slot,hero:{name:id,gold:50,combatLoot:JSON.stringify({version:1,island:d})}} satisfies HospitalityKingdom;
}
function edit(p:HospitalityKingdom,fn:(d:ReturnType<typeof readIslandDevelopment>)=>void){const d=islandDevelopment(p.hero);fn(d);p.hero.combatLoot=JSON.stringify({version:1,island:d});}
const routes=(parties:HospitalityKingdom[])=>buildFerryRoutes(parties.map(p=>({id:p.id,slot:p.slot,...kingdomOrigin(p.slot),owner:p.id,name:p.id,online:false,appeal:0,population:0})));
function remember(p:HospitalityKingdom){edit(p,d=>d.visitors.growth=[{name:guest,visit:7,lastAt:at-60000,successes:1,happy:true,store:'bakery',shopSuccesses:1,purpose:'guest'}]);}

test('a happy guest chooses a reachable favourite and completes a real paid Bakery visit',async()=>{
 const a=kingdom('A',0),b=kingdom('B',1),parties=[a,b];remember(a);
 const network=routes(parties),result=await dispatchHospitalityTraveller(parties,network,new Set(),save,at);
 assert.equal(result.status,'sent');if(result.status==='sent')assert.equal(result.kingdom,'A');
 const d=islandDevelopment(a.hero),trip=d.visitors.active[0];
 assert.equal(trip.name,guest);assert(trip.returning&&trip.hospitality);assert(trip.arrivalAt>at);assert.equal(d.visitors.shelves.bakery.stock,3);
 assert.equal(availableShelfStock(d,'bakery',at),2);assert.equal(d.economy.treasury,100);
 assert.match(d.visitors.hospitalityChoices![0].text,/returned for your Bakery/);
 assert.equal(visitorShuttlePose(d,trip.arrivalAt-1000)?.phase,'arriving');
 assert.notEqual(visitorIntent(d,0,'bakery',at).name,guest);
 const restarted=await dispatchHospitalityTraveller(parties,network,new Set(),save,at+1000);assert.equal(restarted.status,'already');
 advanceCapitalVisitors(a.hero,d,trip.buyAt);assert.equal(d.visitors.shelves.bakery.stock,2);assert.equal(d.economy.treasury,105);assert(trip.square);
 advanceCapitalVisitors(a.hero,d,trip.square.leaveAt);assert.equal(d.economy.treasury,111);assert(trip.lodging);
});

test('a full favourite Inn loses to a ready room and both reports save together',async()=>{
 const a=kingdom('A',0),b=kingdom('B',1),parties=[a,b];remember(a);
 edit(a,d=>{for(const room of d.inn!.rooms)room.ready=false;});
 const network=routes(parties),before=JSON.stringify(parties),locks=new Set<string>();
 const failed=await dispatchHospitalityTraveller(parties,network,locks,async entries=>{assert.equal(entries.length,2);assert(locks.has('A')&&locks.has('B'));throw Error('save failed');},at);
 assert.equal(failed.status,'retry');assert.equal(JSON.stringify(parties),before);assert.equal(locks.size,0);
 const result=await dispatchHospitalityTraveller(parties,network,locks,save,at);
 assert.equal(result.status,'sent');if(result.status==='sent')assert.equal(result.kingdom,'B');
 assert.match(islandDevelopment(a.hero).visitors.hospitalityChoices![0].text,/chose B because no room was ready/);
 assert.match(islandDevelopment(b.hero).visitors.hospitalityChoices![0].text,/room was ready/);
});

test('an affordable stocked kingdom can earn a referral from a different satisfied traveller',async()=>{
 const a=kingdom('A',0),friend=hospitalityTravellers.find(n=>n!==guest)!;
 edit(a,d=>{d.inn!.reviews=[{id:1,name:friend,at:at-1000,paid:6,score:5,reason:'Good stay'}];});
 assert.equal((await dispatchHospitalityTraveller([a],routes([a]),new Set(),save,at)).status,'sent');
 const d=islandDevelopment(a.hero);assert.equal(d.visitors.active[0].referredBy,friend);assert.equal(d.visitors.active[0].reason,'recommended');
 assert.match(d.visitors.hospitalityChoices![0].text,/recommended/);
});

test('an unsafe, unreachable, overpriced or empty destination cannot reserve stock',async()=>{
 for(const problem of ['route','price','stock','dock','reputation'] as const){
  const a=kingdom('A',0);
  edit(a,d=>{if(problem==='price')d.visitors.shelves.bakery.price=18;if(problem==='stock')d.visitors.shelves.bakery.stock=0;if(problem==='reputation')d.kingdom.reputation=0;if(problem==='dock')d.projects=d.projects.filter(p=>p.id!=='airship-dock');});
  const before=a.hero.combatLoot,result=await dispatchHospitalityTraveller([a],problem==='route'?[]:routes([a]),new Set(),async()=>assert.fail('unexpected save'),at);
  assert.equal(result.status,'idle',problem);assert.equal(a.hero.combatLoot,before);
 }
});
