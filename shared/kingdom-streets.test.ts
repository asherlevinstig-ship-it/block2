import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {kingdomStreetDestinations,streetCharacter} from './kingdom-streets';
import {constructionRoadRoute,roadSite} from './construction-roads';
import {planStewardPublicWorks,advancePublicWorksBuilder,civicPlacementReason,civicInterval,publicWorksSupplyGoal} from './steward-public-works';
import {advanceCitizenWorkforce} from './citizen-workforce';
import {citizenPublicSeats} from './citizen-social-preferences';
import {pathTileReason} from './island-paths';
import {islandProjectEntrance} from './island-planning';
import {busyShopRoute} from './kingdom-appearance';
import {worldDayEpoch,worldDayDurationMs} from './day-night';
const at=worldDayEpoch+worldDayDurationMs*10+600000;
function town(){const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.cottages[0].wood=20;d.cottages[0].builtAt=1;Object.assign(d.residents[0],{present:true,job:'rest',hunger:100,rest:100,foodAt:at,lastAt:at,assignedAt:at});d.meals=12;d.vegetables=30;d.stone=100;d.economy.startedAt=at;d.economy.treasury=500;d.steward={initializedAt:at,enabled:true,focus:'balanced',reserve:20,nextAt:at,locks:[],status:'',events:[]};return {d,h:{wood:200,x:8,z:704,gold:73}};}
test('completed homes, workshops and docks get safe automatic connections before decorative spending',()=>{
 const {d,h}=town();d.projects=[{id:'lumberyard',x:30,z:686,rotation:0,wood:20,stone:8,builtAt:at,placedAt:at-1}];
 const destinations=kingdomStreetDestinations(d);assert(destinations.some(p=>p.id==='lumberyard'));assert(destinations.some(p=>p.id==='cottage:willow'));assert(destinations.some(p=>p.id==='public-mooring'));
 assert(roadSite(d,'public-mooring'));assert(planStewardPublicWorks(h,d,at));const t=d.steward.publicWorks!.task!;assert.equal(t.kind,'path');assert.match(t.reason,/Lumberyard/);assert(t.tiles.every(p=>!pathTileReason(d,p)));
 advancePublicWorksBuilder(h,d,'public-works',at+30000);advancePublicWorksBuilder(h,d,'public-works',at+60000);assert.equal(d.paths.length,t.tiles.length);assert.equal(h.gold,73);
});
test('household home connections use their placed entrance and ignore unfinished homes',()=>{
 const {d}=town();d.population.housing={sequence:2,homes:[{id:'home:1',x:30,z:686,rotation:0,wood:30,stone:10,builtAt:at,placedAt:at-1},{id:'home:2',x:-40,z:720,rotation:0,wood:0,stone:0,builtAt:0,placedAt:at}]};
 assert(kingdomStreetDestinations(d).some(p=>p.id==='home:1'));assert(!kingdomStreetDestinations(d).some(p=>p.id==='home:2'));assert(constructionRoadRoute(d,'home:1')?.length);assert(!planStewardPublicWorks({wood:200},d,at),'planned housing keeps priority over cosmetics');
});
test('household builders finish funded public works automatically without a named resident or job assignment',()=>{
 const {d,h}=town();d.residents.forEach(w=>w.present=false);d.cottages.forEach(c=>{c.wood=20;c.builtAt=1;});d.constructionRoads={enabled:false,tasks:[]};d.population.workforce={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};d.population.citizens=[{id:'builder',name:'Ellis',home:'willow',appearance:0,personality:'industrious',joinedAt:at-120000}];
 assert(planStewardPublicWorks(h,d,at));const cost=d.economy.treasury;for(let n=1;n<=20&&!d.decor.length;n++)advanceCitizenWorkforce(h,d,at+n*30000);
 assert(d.decor.some(p=>p.kind==='village-square'),JSON.stringify({task:d.steward.publicWorks?.task,worker:d.population.citizens[0].work,decor:d.decor}));assert(!d.steward.publicWorks!.task);assert(d.economy.treasury<cost,'ordinary wages paid');assert.equal(d.population.citizens[0].work?.manual,undefined);assert.equal(h.gold,73);
});
test('trade cards light an already paved, genuinely busy route while caring cards favour gardens',()=>{
 const {d,h}=town();d.steward.cards=[null,'trade-builds-bridges'];assert.equal(streetCharacter(d),'market');const shop={id:'tailor' as const,x:15,z:675,rotation:0,wood:25,stone:10,builtAt:1,placedAt:1};d.projects=[shop];d.visitors.shelves.tailor.stock=5;const door=islandProjectEntrance(shop),tiles=[];for(let x=-60;x<=60;x+=2)for(let z=650;z<=750;z+=2)if(Math.hypot(x-door.x,z-door.z)<8&&!pathTileReason(d,{x,z}))tiles.push({x,z});d.paths=tiles.slice(0,8);
 d.visitors.receipts=[at-600000,at-300000,at].map(time=>({at:time,name:'Buyer',store:'tailor' as const,outcome:'bought' as const,gold:18}));
 // All safe entrance connections are already complete; every busy route tile is paved.
 const done=kingdomStreetDestinations(d).map(p=>'road:'+p.id+':'+roadSite(d,p.id)!.signature);d.steward.publicWorks={nextAt:0,done,events:[],paved:[...d.paths]};assert.equal(busyShopRoute(d,'tailor',at).length,0);assert(busyShopRoute(d,'tailor',at,true).length);
 assert(planStewardPublicWorks(h,d,at));const t=d.steward.publicWorks!.task!;assert.equal(t.kind,'lantern');assert.match(t.reason,/busy route.*Tailor/);assert(!civicPlacementReason(d,'lantern',t.x,t.z));advancePublicWorksBuilder(h,d,'public-works',at+30000);advancePublicWorksBuilder(h,d,'public-works',at+60000);assert(d.decor.some(p=>p.kind==='lantern'));
 const care=town();care.d.constructionRoads={enabled:false,tasks:[]};care.d.decor=[{id:'square',kind:'village-square',x:7,z:716,rotation:0,placedAt:1}];care.d.steward.cards=['our-island-our-future'];assert.equal(streetCharacter(care.d),'garden');assert(planStewardPublicWorks(care.h,care.d,at));assert.equal(care.d.steward.publicWorks!.task!.kind,'garden');
});
test('household wages and food distress prevent optional public spending',()=>{
 for(const stop of ['payroll','food']){const {d,h}=town();d.constructionRoads={enabled:false,tasks:[]};d.population.citizens=Array.from({length:8},(_,i)=>({id:'hh'+i,name:'Worker '+i,home:'willow',appearance:i,personality:'industrious' as const,joinedAt:1,work:{job:'wood' as const,lastAt:at,savings:0,xp:0,completed:0,status:'Working',task:{job:'wood' as const,target:'tree',startedAt:at,endsAt:at+120000,from:{x:0,z:700},to:{x:3,z:700}}}}));if(stop==='payroll')d.economy.treasury=70;else d.population.unhappyTicks=1;const before=[h.wood,d.stone,d.economy.treasury];assert(!planStewardPublicWorks(h,d,at),stop);assert.deepEqual([h.wood,d.stone,d.economy.treasury],before);}
});

test('automatic workers gather the small civic stone buffer and finish a gathering place without a material grant',()=>{
 const {d,h}=town();d.residents.forEach(w=>w.present=false);d.cottages.forEach(c=>{c.wood=20;c.builtAt=1;});d.constructionRoads={enabled:false,tasks:[]};d.stone=0;d.resources={version:1,seed:1,biome:'woodland',timber:89,stone:61,fertility:66,herbs:57,water:{kind:'none',x:0,z:700,rx:0,rz:0}};d.survey.found=['quarry'];d.population.workforce={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};d.population.citizens=['Oren','Sera'].map((name,i)=>({id:'worker'+i,name,home:'willow',appearance:i,personality:'industrious',joinedAt:at-120000}));
 assert.deepEqual(publicWorksSupplyGoal(d),{wood:30,stone:18});
 const roles=new Set<string>();for(let i=1;i<=60&&!d.decor.length;i++){const time=at+i*30000;planStewardPublicWorks(h,d,time);advanceCitizenWorkforce(h,d,time);for(const c of d.population.citizens!)if(c.work?.task)roles.add(c.work.task.job);}
 assert(d.decor.some(p=>p.kind==='village-square'||p.kind==='bench'),JSON.stringify({stone:d.stone,works:d.steward.publicWorks,people:d.population.citizens?.map(c=>c.work)}));assert(roles.has('stone')&&roles.has('build'));assert(d.stone>=12);assert.equal(h.gold,73);
 const leisure=worldDayEpoch+worldDayDurationMs*12+worldDayDurationMs*.67;
 const seats=citizenPublicSeats(d,leisure);assert(seats.size>0,'neighbours reserve the actual completed gathering place');assert([...seats.values()].every(s=>d.decor.some(p=>p.id===s.decor)));assert.equal(new Set([...seats.values()].map(s=>s.x+','+s.z)).size,seats.size);
 d.meals=0;assert.equal(publicWorksSupplyGoal(d),undefined);
});
