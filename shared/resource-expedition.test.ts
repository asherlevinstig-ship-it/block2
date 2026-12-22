import test from 'node:test';
import assert from 'node:assert/strict';
import {islandDevelopment,readIslandDevelopment} from './island-development';
import {stewardAction} from './kingdom-steward';
import {frontierPlayerAction} from './frontier-actions';
import {frontierSites,frontierJourneyPoint,frontierWalkable} from './frontier-model';
import {advanceResourceExpedition,resourceExpeditionView} from './resource-expedition';
import {commissionTownUpgrade,advanceTownUpgrade} from './town-upgrades';
import {townUpgradeComplete} from './town-upgrades-model';
import {advanceResidents} from './resident-jobs';
import {newAdultLife} from './citizen-life-model';
import {guildLocalAction,guildDispatchFrontier,advanceAdventurersGuild,type GuildParty} from './adventurers-guild';
import {buildFerryRoutes} from './kingdom-ferries';
import {kingdomOrigin} from './kingdom-atlas';
import {validBuilderSite} from './resident-building';
const at=1800000000000,site=frontierSites.find(s=>s.id==='stonevein')!;
function town(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};d.stone=0;d.meals=12;d.economy.startedAt=at;d.economy.treasury=500;d.economy.nextPayAt=at+300000;
 d.steward={initializedAt:at-1,enabled:true,focus:'balanced',reserve:20,nextAt:at,locks:[],status:'',events:[]};
 d.projects=[{id:'stoneworks',x:25,z:675,rotation:0,wood:20,stone:10,builtAt:1,placedAt:1},{id:'adventurers-guild',x:-9,z:675,rotation:0,wood:40,stone:25,builtAt:1,placedAt:1}];
 d.cottages[0].wood=20;d.cottages[0].builtAt=1;
 const hero={x:8,z:704,wood:100,gold:73,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};return hero;
}
function edit(h:ReturnType<typeof town>,f:(d:ReturnType<typeof islandDevelopment>)=>void){const d=islandDevelopment(h);f(d);h.combatLoot=JSON.stringify({version:1,island:d});}
function recover(h:ReturnType<typeof town>){assert(stewardAction(h,{action:'resource-expedition',choice:'player'},at).ok);Object.assign(h,{x:site.x,z:site.z});assert(frontierPlayerAction(h,{action:'resource',site:site.id},[],at+1000).ok);}

test('personal expedition requires acceptance, foot travel and a real return; cargo is claimed once',()=>{
 const h=town();Object.assign(h,{x:site.x,z:site.z});assert(!frontierPlayerAction(h,{action:'resource',site:site.id},[],at).ok);
 Object.assign(h,{x:8,z:704});assert(stewardAction(h,{action:'resource-expedition',choice:'player'},at).ok);
 assert(!frontierPlayerAction(h,{action:'resource',site:site.id},[],at+1).ok);Object.assign(h,{x:site.x,z:site.z,rideMode:'dragon'});assert(!frontierPlayerAction(h,{action:'resource',site:site.id},[],at+1).ok);
 h.rideMode='off';assert(frontierPlayerAction(h,{action:'resource',site:site.id},[],at+1000).ok);assert.equal(islandDevelopment(h).stone,0);assert(!stewardAction(h,{action:'resource-expedition',choice:'unload'},at+2000).ok);
 assert(!frontierPlayerAction(h,{action:'resource',site:site.id},[],at+2000).ok);Object.assign(h,{x:8,z:704});assert(stewardAction(h,{action:'resource-expedition',choice:'unload'},at+3000).ok);
 let d=islandDevelopment(h);assert.equal(d.stone,18);assert.equal(d.economy.treasury,470);assert.equal(d.townUpgrades?.[0].kind,'quarry-yard');assert(!townUpgradeComplete(d,'stoneworks'));
 assert(!stewardAction(h,{action:'resource-expedition',choice:'unload'},at+4000).ok);assert(!stewardAction(h,{action:'resource-expedition',choice:'guild'},at+4000).ok);d=islandDevelopment(h);assert.equal(d.stone,18);assert.equal(h.gold,73);assert(validBuilderSite('town:stoneworks'));
});
test('the Steward waits for wages, permission and prerequisites; builders consume the returned cargo and finish the yard',()=>{
 const h=town();recover(h);Object.assign(h,{x:8,z:704});edit(h,d=>{d.steward.enabled=false;});assert(stewardAction(h,{action:'resource-expedition',choice:'unload'},at+3000).ok);
 const d=islandDevelopment(h);assert(!d.townUpgrades?.length);d.steward.enabled=true;d.economy.treasury=20;assert(!advanceResourceExpedition(d,at+4000));assert.equal(d.stone,18);d.economy.treasury=500;assert(advanceResourceExpedition(d,at+5000));
 assert.equal(d.economy.treasury,470);assert(advanceTownUpgrade({wood:0},d,'town:stoneworks',at+6000));assert.equal(d.townUpgrades![0].wood,0);assert(!townUpgradeComplete(d,'stoneworks'));
 for(let i=1;i<=21;i++)advanceTownUpgrade(h,d,'town:stoneworks',at+6000+i);
 assert(townUpgradeComplete(d,'stoneworks'));assert.equal(d.stone,0);assert.equal(h.wood,88);advanceResourceExpedition(d,at+7000);assert(d.steward.resourceExpedition!.completedAt);assert.match(resourceExpeditionView(d).status,/\+1 base stone/);assert(!commissionTownUpgrade(d,'stoneworks',at+8000).ok);
 const restored=readIslandDevelopment(JSON.parse(JSON.stringify(d)));assert(townUpgradeComplete(restored,'stoneworks'));assert.equal(restored.steward.resourceExpedition!.returnedAt,at+3000);
});
test('automatic resident staffing completes the expedition upgrade without assigning a job manually',()=>{
 const h=town();recover(h);Object.assign(h,{x:8,z:704});edit(h,d=>{for(let i=0;i<3;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{present:true,job:'rest',assignedAt:at,lastAt:at,foodAt:at,hunger:100,rest:100,happiness:80});}});
 assert(stewardAction(h,{action:'resource-expedition',choice:'unload'},at+3000).ok);
 let built=false;for(let i=1;i<=40;i++){advanceResidents(h,at+3000+i*30000);if(townUpgradeComplete(islandDevelopment(h),'stoneworks')){built=true;break;}}
 const d=islandDevelopment(h);assert(built,JSON.stringify({jobs:d.residents.map(w=>[w.job,w.buildReason]),upgrades:d.townUpgrades,stock:d.stone}));assert(d.economy.wagesPaid>0);assert.equal(h.gold,73);
});
test('Guild expedition books round-trip ships, pays real costs and saves rewards atomically only on return',async()=>{
 const hero=town();Object.assign(hero,{x:-9,z:680.5});edit(hero,d=>{d.kingdom.publicId='a';d.population.citizens=[{id:'hh:a',name:'Wren',home:'willow',appearance:0,personality:'curious',joinedAt:1,life:newAdultLife('hh:a',1)}];});
 assert(stewardAction(hero,{action:'resource-expedition',choice:'guild'},at).ok);assert(guildLocalAction(hero,{action:'recruit',citizen:'hh:a'},at).ok);edit(hero,d=>{d.population.citizens![0].life!.adventurer!.xp=20;});
 const a:GuildParty={id:'a',key:'a-key',slot:0,hero},routes=buildFerryRoutes([{id:'a',name:'A',owner:'a',slot:0,online:false,appeal:50,population:1,...kingdomOrigin(0)}],true),locks=new Set<string>(),request={kind:'explore',site:'stonevein',citizen:'hh:a'};
 const before=hero.combatLoot;assert(!(await guildDispatchFrontier(a,request,hero,routes,locks,async()=>{throw Error('disk')},at)).ok);assert.equal(hero.combatLoot,before);
 assert((await guildDispatchFrontier(a,request,hero,routes,locks,async()=>{},at)).ok);let d=islandDevelopment(hero),m=d.adventurersGuild!.mission!;assert.equal(d.economy.treasury,495);assert.equal(d.meals,10);assert.equal(m.site,'stonevein');assert(m.outward.length>=2&&m.inward.length>=2);assert(!stewardAction(hero,{action:'resource-expedition',choice:'player'},at+1).ok);
 await advanceAdventurersGuild([a],locks,async()=>{},m.resolveAt);assert.equal(islandDevelopment(hero).stone,0);assert.equal(islandDevelopment(hero).adventurersGuild!.mission!.phase,'return');
 const prior=hero.combatLoot;assert.equal((await advanceAdventurersGuild([a],locks,async()=>{throw Error('disk')},m.returnAt)).failed,1);assert.equal(hero.combatLoot,prior);
 await advanceAdventurersGuild([a],locks,async()=>{},m.returnAt);d=islandDevelopment(hero);assert.equal(d.stone,18);assert(d.steward.resourceExpedition!.returnedAt);assert(d.adventurersGuild!.frontier!.sites.includes('stonevein'));await advanceAdventurersGuild([a],locks,async()=>{},m.returnAt+1);assert.equal(islandDevelopment(hero).stone,18);
 assert(!(await guildDispatchFrontier(a,request,hero,routes,locks,async()=>{},m.returnAt+12001)).ok);assert.equal(locks.size,0);
});
test('the quarry route stays walkable and uses the southern bypass',()=>{for(let i=0;i<=100;i++){const p=frontierJourneyPoint('stonevein',i/100);assert(frontierWalkable(p.x,p.z));}const end=frontierJourneyPoint('stonevein',1);assert.equal(end.x,site.x);assert.equal(end.z,site.z);});
