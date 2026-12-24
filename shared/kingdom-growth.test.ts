import {kingdomStreetDestinations} from './kingdom-streets';
import {roadSite} from './construction-roads';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {householdAppearance,busyShopRoute} from './kingdom-appearance';
import {pathTileReason} from './island-paths';
import {islandProjectEntrance} from './island-planning';
import {planStewardPublicWorks,advancePublicWorksBuilder} from './steward-public-works';
import {advanceResidents} from './resident-jobs';

const at=1800000000000;
function town(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.kingdom.startedAt=at-3600000;d.kingdom.homeArrivalAt=at-3600000;
 for(let i=0;i<3;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{present:true,job:'rest',assignedAt:at,lastAt:at,hunger:100,rest:100,happiness:80,foodAt:at});}
 d.steward={initializedAt:at-60000,enabled:true,focus:'prosperity',reserve:20,nextAt:at,cards:[null,'trade-builds-bridges'],locks:[],status:'',events:[]};
 d.economy.startedAt=at;d.economy.nextPayAt=at+300000;d.economy.treasury=500;d.meals=12;d.vegetables=24;d.stone=100;
 const shop={id:'tailor' as const,x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1};d.projects=[shop];d.steward.publicWorks={nextAt:0,done:kingdomStreetDestinations(d).map(p=>'road:'+p.id+':'+roadSite(d,p.id)!.signature),events:[]};d.visitors.shelves.tailor.stock=5;
 const door=islandProjectEntrance(shop),tiles=[];for(let x=-60;x<=60;x+=2)for(let z=650;z<=750;z+=2)if(Math.hypot(x-door.x,z-door.z)<8&&!pathTileReason(d,{x,z}))tiles.push({x,z});
 d.paths=tiles.sort((a,b)=>Math.hypot(a.x-door.x,a.z-door.z)-Math.hypot(b.x-door.x,b.z-door.z)).slice(0,8);
 d.visitors.receipts=[at-600000,at-300000,at].map(time=>({at:time,name:'Real buyer',store:'tailor' as const,outcome:'bought' as const,gold:18}));
 return {d,h:{x:8,z:704,wood:200,gold:73,combatLoot:''}};
}
test('busy paths require paid activity across distinct periods and never dress from wealth alone',()=>{
 const {d}=town();assert(busyShopRoute(d,'tailor',at).length>=2);d.visitors.receipts=[];assert.equal(busyShopRoute(d,'tailor',at).length,0);
 d.visitors.receipts=Array(6).fill({at,name:'Buyer',store:'tailor',outcome:'bought',gold:18});assert.equal(busyShopRoute(d,'tailor',at).length,0);
});
test('paving is reserved with real costs, completed by builders, saved and not charged twice',()=>{
 const {d,h}=town(),before=d.stone;assert(planStewardPublicWorks(h,d,at));const task=d.steward.publicWorks!.task!;assert(task.pave);assert.equal(d.economy.treasury,496);assert.equal(d.stone,before-task.tiles.length);assert.equal(h.gold,73);assert(!d.steward.publicWorks!.paved?.length);
 advancePublicWorksBuilder(h,d,'public-works',at+30000);assert(!d.steward.publicWorks!.paved?.length);advancePublicWorksBuilder(h,d,'public-works',at+60000);
 const saved=readIslandDevelopment(d);assert.equal(saved.steward.publicWorks!.paved!.length,task.tiles.length);assert(saved.paths.length===d.paths.length);const stone=d.stone;advancePublicWorksBuilder(h,d,'public-works',at+90000);assert.equal(d.stone,stone);assert.equal(d.economy.treasury,496);
});
test('an erased pending route refunds its reserved materials instead of paving a changed site',()=>{
 const {d,h}=town();assert(planStewardPublicWorks(h,d,at));assert(d.steward.publicWorks!.task!.pave);d.paths=[];advancePublicWorksBuilder(h,d,'public-works',at+30000);assert.equal(d.stone,100);assert.equal(d.economy.treasury,500);assert(!d.steward.publicWorks!.paved?.length);
});
test('ordinary automatic staffing completes the walkway without job assignments',()=>{
 const {d,h}=town();assert(planStewardPublicWorks(h,d,at));const expected=d.steward.publicWorks!.task!.tiles.length;h.combatLoot=JSON.stringify({version:1,island:d});const offline=structuredClone(h);
 for(let step=1;step<=20&&!islandDevelopment(h).steward.publicWorks?.paved?.length;step++)advanceResidents(h,at+step*30000);
 advanceResidents(h,at+300000);advanceResidents(offline,at+300000);assert.deepEqual(islandDevelopment(offline).steward.publicWorks?.paved,islandDevelopment(h).steward.publicWorks?.paved);const end=islandDevelopment(h);assert.equal(end.steward.publicWorks!.paved?.length,expected);assert(end.economy.wagesPaid>0);assert(!end.steward.locks.length);assert.equal(h.gold,73);
});
test('household homes grow only after actual occupancy and keep purchased personal touches factual',()=>{
 const {d}=town();d.population.housing={sequence:1,homes:[{id:'home:1',x:-40,z:720,rotation:0,wood:30,stone:10,builtAt:at-2000000,placedAt:at-2100000}]};
 assert(!householdAppearance(d,'home:1',at)!.settled);
 d.population.happiness=80;d.population.citizens=[{id:'new-person',name:'New neighbour',home:'home:1',appearance:0,personality:'sociable',joinedAt:at}];
 assert.equal(householdAppearance(d,'home:1',at)!.state,'new');assert.equal(householdAppearance(d,'home:1',at+400000)!.state,'settled');assert(!householdAppearance(d,'home:1',at+1000000)!.personal);
 d.population.citizens[0].furnishing={nextAt:at,decision:'',bedAt:1,lampAt:1,personal:{item:'garden',placedAt:at}};const saved=JSON.stringify(d);const view=householdAppearance(d,'home:1',at+1000000)!;assert.equal(view.state,'flourishing');assert(view.offsets.side>d.population.housing.homes[0].rotation+5);assert.equal(JSON.stringify(d),saved);
 d.population.citizens=[];assert.equal(householdAppearance(d,'home:1',at+1100000)!.state,'vacant');
});
