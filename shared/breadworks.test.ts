import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment,type IslandDevelopment} from './island-development';
import {advanceBreadWork,breadWorkPossible,breadWorkStatus,breadWorkPoint,breadworksCapacity,breadReserve,flourReserve,supplyBreadMeals} from './breadworks';
import {readBreadworks} from './breadworks-model';
import {advanceResidents,assignResident} from './resident-jobs';
import {advanceSteward,stewardTasks} from './kingdom-steward';
import {advanceCitizenWorkforce} from './citizen-workforce';
import {newAdultLife} from './citizen-life-model';
import {marketReserve,marketStock,collectMarketPurchase} from './kingdom-market';
import {advanceEnterprise} from './kingdom-enterprise';
import {buildIslandProject,planIslandBuilding} from './island-planning';
import {advanceResidentFood,mealCapacity} from './island-food';
import {advanceHouseholds} from './kingdom-population';
const at=10000000;
function hero(){const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:0};d.cottages[0].wood=20;d.cottages[0].builtAt=1;d.residents.forEach(w=>w.present=false);Object.assign(d.residents[0],{present:true,job:'rest',rest:100,hunger:100,lastAt:at,assignedAt:at,foodAt:at,fedUntil:at+10000000});d.population.citizens=[];d.profilesStartedAt=at;d.steward.enabled=false;d.steward.reserve=20;d.economy.treasury=1000;d.economy.startedAt=at;d.economy.nextPayAt=at+300000;d.stone=100;d.survey.grain=20;d.projects=[{id:'mill',x:15,z:675,rotation:0,wood:55,stone:30,builtAt:1,placedAt:1},{id:'bakery',x:-9,z:675,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1}];return {x:8,z:704,wood:150,gold:50,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};}
function put(h:ReturnType<typeof hero>,d:IslandDevelopment){h.combatLoot=JSON.stringify({version:1,island:d});}

test('Mill and Bakery blueprints require Hall 2 and exact construction materials without granting products',()=>{for(const [id,x,wood,stone] of [['mill',15,55,30],['bakery',-9,50,25]] as const){const h=hero(),d=islandDevelopment(h);d.projects=d.projects.filter(p=>p.id!==id);d.hall.tier=1;put(h,d);assert(!planIslandBuilding(h,{id,x,z:675,rotation:0},at).ok);d.hall.tier=2;put(h,d);assert(planIslandBuilding(h,{id,x,z:675,rotation:0},at).ok);assert(buildIslandProject(h,id,at+1,false,true).ok);assert.equal(h.wood,150-wood);assert.equal(islandDevelopment(h).stone,100-stone);assert.equal(islandDevelopment(h).bread,0);assert.equal(islandDevelopment(h).flour,0);}});
test('two actual milling efforts consume two grain once and two baking efforts consume two flour once',()=>{const d=islandDevelopment(hero());assert(advanceBreadWork(d,'miller',at));assert.equal(d.survey.grain,20);assert.equal(d.flour,0);assert(advanceBreadWork(d,'miller',at+1));assert.equal(d.survey.grain,18);assert.equal(d.flour,2);assert(advanceBreadWork(d,'baker',at+2));assert.equal(d.flour,2);assert.equal(d.bread,0);assert(advanceBreadWork(d,'baker',at+3));assert.equal(d.flour,0);assert.equal(d.bread,4);assert.equal(d.breadworks!.milled,1);assert.equal(d.breadworks!.baked,1);});
test('unbuilt workplaces, missing ingredients and full stores do not create output or advance progress',()=>{const d=islandDevelopment(hero());d.projects[0].builtAt=0;assert(!advanceBreadWork(d,'miller',at));d.projects[0].builtAt=1;d.survey.grain=1;assert(!advanceBreadWork(d,'miller',at));assert(!advanceBreadWork(d,'baker',at));d.survey.grain=20;d.flour=63;assert(!advanceBreadWork(d,'miller',at));d.flour=2;d.bread=30;d.visitors.shelves.bakery.target=0;assert(!advanceBreadWork(d,'baker',at));assert.equal(d.breadworks,undefined);});
test('partial recipe survives saves and rechecks real ingredients at completion',()=>{let d=islandDevelopment(hero());advanceBreadWork(d,'miller',at);d=readIslandDevelopment(d);assert.equal(d.breadworks!.millWork,1);d.survey.grain=0;assert(!advanceBreadWork(d,'miller',at+1));assert.equal(d.breadworks!.millWork,1);d.survey.grain=2;assert(advanceBreadWork(d,'miller',at+2));assert.equal(d.flour,2);assert.equal(d.survey.grain,0);});
test('Granary doubles production limits while imported legacy stock survives the reader',()=>{const d=islandDevelopment(hero());d.projects.push({id:'granary',x:3,z:700,rotation:0,wood:35,stone:20,builtAt:1,placedAt:1});assert.equal(breadworksCapacity(d,'flour'),128);assert.equal(breadworksCapacity(d,'bread'),64);d.flour=200;d.bread=100;assert.equal(readIslandDevelopment(d).bread,100);assert.equal(readIslandDevelopment(d).flour,200);d.visitors.shelves.bakery.target=0;assert(!breadWorkPossible(d,'baker',at));});
test('bread supplies exactly two real meal portions per loaf and respects pantry headroom',()=>{const d=islandDevelopment(hero());d.bread=4;assert.equal(supplyBreadMeals(d,1),1);assert.equal(d.bread,3);assert.equal(d.meals,2);assert.equal(supplyBreadMeals(d,1),0);assert.equal(d.bread,3);d.meals=mealCapacity(d)-1;assert.equal(supplyBreadMeals(d,mealCapacity(d)),0);assert.equal(d.bread,3);d.meals=0;assert.equal(supplyBreadMeals(d,NaN),0);});
test('named residents can eat Bakery bread without a Kitchen and cannot duplicate a meal break',()=>{const d=islandDevelopment(hero()),w=d.residents[0];d.bread=2;w.fedUntil=0;w.foodAt=at-300000;w.hunger=20;assert(advanceResidentFood(d,0,at));assert.equal(d.bread,1);assert.equal(d.meals,1);assert(w.hunger>20);const stock=[d.bread,d.meals,w.hunger];advanceResidentFood(d,0,at);assert.deepEqual([d.bread,d.meals,w.hunger],stock);});
test('household shared breaks can consume bread without invented meal stock or a Kitchen',()=>{const d=islandDevelopment(hero());d.population.startedAt=d.population.lastAt=at;d.population.citizens=[{id:'hh:a',name:'A',home:'willow',appearance:0,personality:'curious',joinedAt:at-600000,life:newAdultLife('hh:a',at-600000)}];d.population.households=1;d.bread=4;d.residents[0].foodAt=at+300000;d.residents[0].fedUntil=at+10000000;advanceHouseholds(d,at+300000);assert(d.bread<4);assert.equal(d.population.lastFedAt,at+300000);assert(d.meals>=0);});
test('real named Millers and Bakers make products through normal work and keep their job/skills on save',()=>{const h=hero();assert(assignResident(h,{id:'willow',job:'miller'},at).ok);for(let i=1;i<=20&&!islandDevelopment(h).flour;i++)advanceResidents(h,at+i*30000);let d=islandDevelopment(h);assert(d.flour>0);assert.equal(d.residents[0].job,'miller');assert((d.residents[0].jobXP.miller??0)>0);Object.assign(d.residents[0],{job:'rest',assignedAt:at,lastAt:at,workCredit:0});put(h,d);assert(assignResident(h,{id:'willow',job:'baker'},at).ok);for(let i=1;i<=20&&!islandDevelopment(h).bread;i++)advanceResidents(h,at+i*30000);d=islandDevelopment(h);assert(d.bread>0);assert.equal(d.residents[0].job,'baker');assert((d.residents[0].jobXP.baker??0)>0);});
test('household Milling uses actual wages and a saved work cursor cannot repeat the output',()=>{const d=islandDevelopment(hero());d.steward.enabled=true;d.population.workforce={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};d.population.citizens=[{id:'hh:miller',name:'Wren',home:'willow',appearance:0,personality:'industrious',joinedAt:at-600000,life:newAdultLife('hh:miller',at-600000),work:{job:'rest',manual:'miller',lastAt:at,savings:0,xp:0,completed:0,status:''}}];for(let i=1;i<=40&&!d.flour;i++)advanceCitizenWorkforce({wood:0},d,at+i*30000);assert(d.flour>0);assert(d.population.workforce.paid>0);assert(d.population.citizens[0].work!.savings>0);const cursor=d.population.workforce.lastAt,flour=d.flour;advanceCitizenWorkforce({wood:0},d,cursor);assert.equal(d.flour,flour);const saved=readIslandDevelopment(d);assert.equal(saved.population.citizens![0].work!.manual,'miller');});
test('Steward selects milling and baking from actual supplies and qualified completed workplaces',()=>{const h=hero(),d=islandDevelopment(h);d.steward.enabled=true;d.steward.initializedAt=at;d.steward.nextAt=at;d.residents[0].assignedAt=at-600000;advanceSteward(h,d,at);assert.equal(d.residents[0].job,'miller');d.flour=2;d.residents[0].job='rest';d.residents[0].assignedAt=at-600000;d.steward.nextAt=at;advanceSteward(h,d,at+1);assert.equal(d.residents[0].job,'baker');});
test('automatic flour/bread listings protect local reserves and use real stock, never grant sale income',()=>{const d=islandDevelopment(hero());d.steward.enabled=true;d.steward.enterprise={enabled:true,kind:'hearthcraft',startedAt:at,nextAt:at,work:0,status:'',crafted:0,listed:0};d.projects.push({id:'airship-dock',x:30,z:700,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1});d.flour=16;d.bread=20;assert.equal(marketReserve(d,'bread'),breadReserve(d));assert.equal(marketReserve(d,'flour'),flourReserve(d));const gold=d.economy.treasury;advanceEnterprise({wood:0},d,at);assert(d.flour>=flourReserve(d));assert(d.bread>=breadReserve(d));assert(d.market.listings.some(l=>l.good==='bread'));assert.equal(d.economy.treasury,gold);assert.equal(marketStock({wood:0},d,'bread'),d.bread);});
test('recipe reader bounds progress and old saves retain zero products without free recipes',()=>{assert.equal(readBreadworks(undefined),undefined);assert.equal(readIslandDevelopment().bread,0);assert.equal(readIslandDevelopment().flour,0);assert.equal(readBreadworks({millWork:999,bakeWork:-1})!.millWork,1);assert.equal(readBreadworks({millWork:999,bakeWork:-1})!.bakeWork,0);});

 test('flour and bread market collections transfer paid stock once and survive save reading',()=>{for(const good of ['flour','bread'] as const){const seller=hero(),buyer=hero(),d=islandDevelopment(seller);buyer.x=3;buyer.z=706;d.market.listings=[{id:1,good,quantity:4,price:3,createdAt:at}];put(seller,d);assert(collectMarketPurchase(buyer as any,seller as any,{listing:1,quantity:2,price:3,seq:1},at+1).ok);assert.equal(islandDevelopment(buyer)[good],2);assert.equal(buyer.gold,44);assert.equal(islandDevelopment(seller).market.listings[0].quantity,2);assert.equal(islandDevelopment(seller).economy.treasury,1006);assert(!collectMarketPurchase(buyer as any,seller as any,{listing:1,quantity:2,price:3,seq:1},at+2).ok);assert.equal(islandDevelopment(buyer)[good],2);}});

test('a Baker refills shelves from a full Granary without flour through the normal resident work clock',()=>{
 const h=hero(),d=islandDevelopment(h);
 d.projects.push({id:'granary',x:3,z:700,rotation:0,wood:35,stone:20,builtAt:1,placedAt:1});
 d.bread=64;d.flour=0;d.survey.grain=0;
 d.steward.enabled=true;d.steward.initializedAt=at;d.steward.nextAt=at;
 d.residents[0].assignedAt=at-600000;
 Object.assign(d.visitors.shelves.bakery,{target:5,targetSetAt:at,autoTarget:true});
 assert(stewardTasks(h,d,at).some(task=>task.job==='baker'));
 d.steward.enabled=false;
 put(h,d);
 assert(assignResident(h,{id:'willow',job:'baker'},at).ok);
 advanceResidents(h,at+30000);
 const saved=islandDevelopment(h);
 assert.equal(saved.bread,59);
 assert.equal(saved.visitors.shelves.bakery.stock,5);
 assert.equal(saved.flour,0);
 assert.equal(saved.breadworks?.baked??0,0);
 advanceResidents(h,at+30000);
 assert.equal(islandDevelopment(h).bread,59);
});

test('a refill moves only surplus, honours saved settings and leaves a partial batch untouched',()=>{
 const d=islandDevelopment(hero());
 Object.assign(d.visitors.shelves.bakery,{target:5,targetSetAt:at+1,autoTarget:true});
 d.bread=breadReserve(d)+1;d.flour=0;
 d.breadworks=readBreadworks({bakeWork:1})!;
 assert(!advanceBreadWork(d,'baker',at));
 assert(advanceBreadWork(d,'baker',at+1));
 assert.equal(d.bread,breadReserve(d));
 assert.equal(d.visitors.shelves.bakery.stock,1);
 assert.equal(d.breadworks.bakeWork,1);
 assert.equal(d.breadworks.baked,0);
 assert(!advanceBreadWork(d,'baker',at+2));
 d.bread+=4;d.visitors.shelves.bakery.autoTarget=false;
 assert(!advanceBreadWork(d,'baker',at+3));
 assert.equal(d.visitors.shelves.bakery.stock,1);
});


test('the Steward protects one grain batch even when an upgraded Mill can process two',()=>{
 const d=islandDevelopment(hero());
 d.steward.enabled=true;
 d.projects.push({id:'farmhouse',x:3,z:700,rotation:0,wood:80,stone:50,builtAt:1,placedAt:1});
 d.townUpgrades=[{target:'mill',kind:'grain-house',startedAt:1,completedAt:2,wood:40,stone:25,work:4}];
 d.survey.grain=2;
 assert.equal(advanceBreadWork(d,'miller',at),false);
 assert.match(breadWorkStatus(d,'miller',at),/Keeping 2 grain/);
 for(const grain of [4,6]){
  d.survey.grain=grain;
  const flour=d.flour;
  assert(advanceBreadWork(d,'miller',at));
  assert(advanceBreadWork(d,'miller',at+1));
  assert.equal(d.survey.grain,2);
  assert.equal(d.flour-flour,grain-2);
 }
 d.projects=d.projects.filter(project=>project.id!=='farmhouse');
 assert(advanceBreadWork(d,'miller',at+2));
 assert(advanceBreadWork(d,'miller',at+3));
 assert.equal(d.survey.grain,0);
});
