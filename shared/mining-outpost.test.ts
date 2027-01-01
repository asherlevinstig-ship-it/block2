import {runOutpostBattle} from './outpost-battle-fixture';
import {advanceSteward} from './kingdom-steward';
import {advanceAdventurerTownWorld} from './adventurer-town';
import {adventurerExpeditionBonus} from './adventurer-profile';
import {readCombatLoot} from './combat-loot';
import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {frontierPlayerAction} from './frontier-actions';
import {advanceMiningOutposts,clearMiningRaid,stepMiningOutpost} from './mining-outpost';
import {miningPlotReason,readMiningOutpost} from './mining-outpost-model';
import {miningTripPose,miningWorkerPose} from './mining-outpost-plan';
import {buildFerryRoutes,ferryAt} from './kingdom-ferries';
import {kingdomOrigin} from './kingdom-atlas';
import {newAdultLife} from './citizen-life-model';
import {citizenWorldAway} from './citizen-world-mobility-model';
import {stewardAction} from './kingdom-steward';
import {guildCitizenReady,guildLocalAction,guildDispatchFrontier,advanceAdventurersGuild,type GuildParty} from './adventurers-guild';
import {resolveFrontierMission} from './frontier-expeditions';
import {MiningOutpostRaids} from '../server/mining-outpost-raids';
import {CrownwoodCombat,newGoblin} from './combat';
import {advanceCitizenWorkforce} from './citizen-workforce';
import {FrontierPresence} from './frontier-presence';
const at=1800000000000,save=async()=>{};
function setup(){
 const d=readIslandDevelopment();d.worldSlot=0;d.kingdom.publicId='a';d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};d.cottages[0].wood=20;d.cottages[0].builtAt=1;d.meals=24;d.stone=0;d.economy.startedAt=at;d.economy.treasury=500;d.economy.nextPayAt=at+300000;
 d.steward={initializedAt:at-5000,enabled:true,focus:'balanced',reserve:20,nextAt:at,locks:[],events:[],status:'',resourceExpedition:{mode:'player',acceptedAt:at-4000,collectedAt:at-3000,returnedAt:at-2000,commissionedAt:0,completedAt:0}};
 d.projects=[{id:'granary',x:25,z:675,rotation:0,wood:35,stone:20,builtAt:1,placedAt:1},{id:'adventurers-guild',x:-9,z:675,rotation:0,wood:40,stone:25,builtAt:1,placedAt:1}];
 d.population.citizens=['Asha','Bryn'].map((name,i)=>({id:'worker:'+i,name,home:'willow',appearance:i,personality:'industrious' as const,joinedAt:at-1000000,life:newAdultLife('worker:'+i,at-1000000)}));
 const hero={x:1160,z:124,wood:60,gold:123,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})},party:GuildParty={id:'a',key:'a-key',slot:0,hero};
 const routes=buildFerryRoutes([{id:'a',owner:'a',name:'Test',slot:0,population:2,appeal:50,online:false,...kingdomOrigin(0)}],true),locks=new Set<string>();return {hero,party,routes,locks};
}
type Fixture=ReturnType<typeof setup>;
async function assistDefence(x:Fixture){const room={state:{goblins:[] as any[],players:new Map<string,any>()},combat:new CrownwoodCombat([])},manager=new MiningOutpostRaids(room,()=>newGoblin({x:0,z:0},'wolf'));return runOutpostBattle({...x,room,manager} as any,save,8);}
const data=(x:Fixture)=>islandDevelopment(x.hero),outpost=(x:Fixture)=>data(x).steward.miningOutpost!;
function edit(x:Fixture,fn:(d:ReturnType<typeof data>)=>void){const d=data(x);fn(d);x.hero.combatLoot=JSON.stringify({version:1,island:d});}
function place(x:Fixture){assert(frontierPlayerAction(x.hero,{action:'outpost-place',site:'stonevein',x:1160,z:124},[],at).ok);}
async function tick(x:Fixture,now:number,cleared=new Set<string>()){const r=await advanceMiningOutposts([x.party],x.routes,x.locks,save,now,8,cleared);assert.equal(r.failed,0);}
async function until(x:Fixture,predicate:()=>boolean,now=at){for(let i=0;i<100&&!predicate();i++){const o=outpost(x);now=Math.max(now+30000,o.trip?.readyAt??o.nextAt);await tick(x,now);}assert(predicate(),outpost(x).status);return now;}

test('camp placement requires the completed expedition, local foot travel, a clear plot and one camp per kingdom',()=>{
 const x=setup();assert(miningPlotReason(1160,106));assert(miningPlotReason(1160,124,[{x:1162,z:124}]));assert(!miningPlotReason(1160,124));
 edit(x,d=>delete d.steward.resourceExpedition);assert(!frontierPlayerAction(x.hero,{action:'outpost-place',site:'stonevein',x:1160,z:124},[],at).ok);
 const y=setup();y.hero.x=8;y.hero.z=704;assert(!frontierPlayerAction(y.hero,{action:'outpost-place',site:'stonevein',x:1160,z:124},[],at).ok);Object.assign(y.hero,{x:1160,z:124,rideMode:'airship'});assert(!frontierPlayerAction(y.hero,{action:'outpost-place',site:'stonevein',x:1160,z:124},[],at).ok);y.hero.rideMode='off';place(y);assert(!frontierPlayerAction(y.hero,{action:'outpost-place',site:'stonevein',x:1170,z:124},[],at).ok);assert(!outpost(y).crew.length);assert.equal(y.hero.wood,60);
});
test('the Steward sends actual residents and supplies, mines two paid shipments, and a raid halts further production',async()=>{
 const x=setup();place(x);await tick(x,at);let o=outpost(x),d=data(x);assert.equal(o.crew.length,2);assert.equal(o.trip!.kind,'crew');assert(o.trip!.legs.length>=2);assert.equal(x.hero.wood,48);assert.equal(d.economy.treasury,470);assert.equal(d.meals,20);assert.equal(d.economy.wagesPaid,4);assert(d.population.citizens!.every(c=>citizenWorldAway(c,at)));assert(!guildCitizenReady(d,'worker:0',at));assert.equal(d.population.citizens![0].work!.savings,2);
 await tick(x,o.trip!.readyAt-1);assert.equal(outpost(x).buildWork,0);assert.equal(outpost(x).mined,0);
 const now=await until(x,()=>!!outpost(x).threatAt);o=outpost(x);d=data(x);assert.equal(o.shipments,2);assert.equal(o.delivered,48);assert.equal(d.stone,48);assert.equal(o.spent,42);assert.equal(d.meals,16);assert.equal(d.economy.treasury,458);assert.equal(x.hero.gold,123);assert.equal(o.raid,1);
 await tick(x,now+3600000);assert.equal(outpost(x).mined,6);assert.equal(outpost(x).pack?.stolen,6);assert.equal(outpost(x).delivered,48);assert(outpost(x).threatAt);assert(readMiningOutpost(JSON.parse(JSON.stringify(o)))?.crew.length===2);
});
test('only a completed homebound stone flight credits the kingdom, with atomic save failure and no duplicate cargo',async()=>{
 const x=setup();place(x);let now=await until(x,()=>outpost(x).trip?.kind==='stone');const trip=outpost(x).trip!;assert.equal(data(x).stone,0);await tick(x,trip.readyAt-1);assert.equal(data(x).stone,0);const before=x.hero.combatLoot;
 assert.equal((await advanceMiningOutposts([x.party],x.routes,x.locks,async()=>{throw Error('disk')},trip.readyAt)).failed,1);assert.equal(x.hero.combatLoot,before);assert.equal(data(x).stone,0);assert.equal(x.locks.size,0);
 await tick(x,trip.readyAt);assert.equal(data(x).stone,24);await tick(x,trip.readyAt+1);assert.equal(data(x).stone,24);assert.equal(outpost(x).delivered,24);
});
test('paused automation, unavailable routes, manual jobs and unaffordable wages never create workers or free supplies',async()=>{
 const x=setup();place(x);edit(x,d=>{d.steward.enabled=false;});await tick(x,at);assert(!outpost(x).crew.length);assert.equal(x.hero.wood,60);
 edit(x,d=>{d.steward.enabled=true;d.population.citizens!.forEach(c=>{c.work={job:'rest',manual:'rest',lastAt:at,savings:0,xp:0,completed:0,status:''};});});await tick(x,at+30000);assert(!outpost(x).crew.length);
 edit(x,d=>{d.population.citizens!.forEach(c=>delete c.work);d.economy.treasury=20;});await tick(x,at+60000);assert(!outpost(x).trip);assert.equal(data(x).economy.treasury,20);
 edit(x,d=>d.economy.treasury=500);assert.equal((await advanceMiningOutposts([x.party],[],x.locks,save,at+90000)).failed,0);assert(!outpost(x).trip);assert.equal(x.hero.wood,60);assert.equal(data(x).meals,24);
});
test('recalling returns the same residents by airship and resumes without charging construction timber twice',async()=>{
 const x=setup();place(x);let now=await until(x,()=>!!outpost(x).builtAt);Object.assign(x.hero,{x:8,z:704});assert(stewardAction(x.hero,{action:'mining-outpost',choice:'recall'},now).ok);await tick(x,now+30000);assert.equal(outpost(x).trip!.kind,'recall');const t=outpost(x).trip!;assert(data(x).population.citizens!.every(c=>citizenWorldAway(c,now)));await tick(x,t.readyAt);assert(!outpost(x).crew.length);assert(data(x).population.citizens!.every(c=>!citizenWorldAway(c,t.readyAt)));assert(!outpost(x).enabled);assert(stewardAction(x.hero,{action:'mining-outpost',choice:'resume'},t.readyAt+1).ok);await tick(x,t.readyAt+30000);assert.equal(outpost(x).trip!.kind,'crew');assert.equal(x.hero.wood,48);assert.equal(outpost(x).spent,36);
});
test('shared combat wolves block the outpost until actually defeated; the bounded pool reuses stable non-respawning enemy slots',async()=>{
 const x=setup();place(x);const now=await until(x,()=>!!outpost(x).threatAt),room={state:{goblins:[] as any[]},combat:new CrownwoodCombat([])},manager=new MiningOutpostRaids(room,()=>newGoblin({x:0,z:0},'wolf'));
 assert.equal(manager.update([x.party],now).size,0);assert.equal(room.state.goblins.length,2);assert(room.state.goblins.every(g=>g.health>0));await tick(x,now+30000);assert(outpost(x).threatAt);
 for(const g of room.state.goblins){g.health=0;g.phase='down';g.changedAt=now;}room.combat.update(new Map(),now+60000,.033);assert(room.state.goblins.every(g=>g.health===0));const cleared=manager.update([x.party],now+60000);assert(cleared.has('a:1'));await tick(x,now+60000,cleared);assert.equal(outpost(x).threatAt,0);manager.update([x.party],now+60001);assert.equal(room.state.goblins.length,2);
 const many=Array.from({length:12},(_,i)=>({...x.party,id:'extra:'+i,hero:{...x.hero,combatLoot:x.hero.combatLoot.replace('"threatAt":0','"threatAt":'+(now+70000))}}));manager.update(many,now+70000);assert.equal(room.state.goblins.length,16);assert(!clearMiningRaid(data(x),999,now));
});
test('presentation uses saved real ferry positions and a working miner only after arrival',async()=>{
 const x=setup();place(x);await tick(x,at);const o=outpost(x),t=o.trip!,leg=t.legs[0],route=x.routes.find(r=>r.id===leg.id)!,mid=leg.departureAt+5000,p=miningTripPose(o,t,x.routes,mid),ship=ferryAt(route,leg.variant,mid);assert(Math.hypot(p.x-ship.x,p.z-ship.z)<5);assert(!miningWorkerPose(o,0,x.routes,mid).working);await tick(x,t.readyAt);assert.equal(miningWorkerPose(outpost(x),0,x.routes,t.readyAt).x,o.x-2);
});
test('a trained adventurer can clear the current raid through a real Guild mission; stale successes cannot clear later raids',async()=>{
 const x=setup();place(x);const now=await until(x,()=>!!outpost(x).threatAt);Object.assign(x.hero,{x:-9,z:680.5});edit(x,d=>{d.adventurersGuild={sequence:0,members:[],history:[],scrap:0,discoveries:[],frontier:{chartedAt:at,sites:['landing','stonevein'],opened:[],trips:[]}};d.population.citizens!.push({id:'defender',name:'Cora',home:'willow',appearance:2,personality:'curious',joinedAt:at-1000000,life:newAdultLife('defender',at-1000000)});});assert(guildLocalAction(x.hero,{action:'recruit',citizen:'defender'},now).ok);edit(x,d=>d.population.citizens!.find(c=>c.id==='defender')!.life!.adventurer!.xp=20);
 assert((await guildDispatchFrontier(x.party,{kind:'hunt',site:'stonevein',citizen:'defender'},x.hero,x.routes,x.locks,save,now)).ok);const m=data(x).adventurersGuild!.mission!;assert.equal(m.miningRaid,1);assert(m.outward.length>=2&&m.inward.length>=2);await assistDefence(x);await advanceAdventurersGuild([x.party],x.locks,save,m.resolveAt);assert.equal(outpost(x).threatAt,0);assert(outpost(x).pack?.clearedAt);assert.equal(data(x).stone,48);await tick(x,m.resolveAt+1);assert(outpost(x).pack?.rewardedAt);const rewards=readCombatLoot(x.hero.combatLoot).bag.scrap;assert(rewards>=2);await tick(x,m.resolveAt+2);assert.equal(readCombatLoot(x.hero.combatLoot).bag.scrap,rewards);edit(x,d=>{d.steward.miningOutpost!.raid=2;d.steward.miningOutpost!.threatAt=m.resolveAt+1;});assert(!clearMiningRaid(data(x),1,m.resolveAt+2));
});
test('automatic gatherers finish their current tasks before the Steward sends them abroad',async()=>{
 const x=setup();place(x);edit(x,d=>{d.population.workforce={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};for(const [i,c]of d.population.citizens!.entries()){c.work={job:'wood',lastAt:at,savings:0,xp:0,completed:0,status:'Chopping',task:{job:'wood',target:d.trees[i].id,startedAt:at,endsAt:at+120000,from:{x:0,z:700},to:{x:5,z:700}}};}});
 await tick(x,at);assert.equal(outpost(x).waitingWorkers.length,2);assert(!outpost(x).crew.length);assert(data(x).population.citizens!.every(c=>!!c.work?.task));
 const d=data(x);advanceCitizenWorkforce(x.hero,d,at+120000);assert(d.population.citizens!.every(c=>!c.work?.task));assert(d.population.citizens!.every(c=>c.work!.completed===1));x.hero.combatLoot=JSON.stringify({version:1,island:d});await tick(x,at+120000);assert.equal(outpost(x).crew.length,2);assert.equal(outpost(x).waitingWorkers.length,0);
});
test('remote camp projections preserve shared workers and raids without copying the distant kingdom',async()=>{
 const x=setup();place(x);await tick(x,at);const presence=new FrontierPresence();presence.update([{id:'a',slot:0,combatLoot:x.hero.combatLoot}]);const nearby=presence.nearby({x:1160,z:124},x.routes,at);assert.equal(nearby.length,1);const d=islandDevelopment(nearby[0]);assert.equal(d.steward.miningOutpost!.crew.length,2);assert.equal(d.population.citizens?.length??0,0);assert.equal(d.projects.length,0);assert(!presence.nearby({x:5000,z:5000},x.routes,at).length);presence.update([]);assert(!presence.nearby({x:1160,z:124},x.routes,at).length);
});


test('Brightstone defence pays personal savings once, the Steward staffs a real blade order, and the next voyage carries it',async()=>{
 const x=setup();place(x);const now=await until(x,()=>!!outpost(x).threatAt);Object.assign(x.hero,{x:-9,z:680.5});edit(x,d=>{
 d.adventurersGuild={sequence:0,members:[],history:[],scrap:0,discoveries:[],frontier:{chartedAt:at,sites:['landing','stonevein','fangwood'],opened:[],trips:[]}};
 d.population.citizens!.push({id:'defender',name:'Cora',home:'willow',appearance:2,personality:'curious',joinedAt:at-1000000,life:newAdultLife('defender',at-1000000),work:{job:'rest',lastAt:now,savings:10,xp:0,completed:0,status:'Saving for a blade'}});
 d.projects.push({id:'blacksmith',x:18,z:675,rotation:0,wood:35,stone:20,builtAt:1,placedAt:1});d.survey.iron=2;d.meals=40;
 Object.assign(d.residents[0],{present:true,job:'rest',assignedAt:1,lastAt:now,hunger:100,rest:100,migration:''});
 });assert(guildLocalAction(x.hero,{action:'recruit',citizen:'defender'},now).ok);edit(x,d=>{const a=d.population.citizens!.find(c=>c.id==='defender')!.life!.adventurer!;a.xp=20;a.ambition={kind:'hunter',startedAt:now,baseline:0,partySuccesses:0};});
 const treasury=data(x).economy.treasury,locks=x.locks;
 const failedBefore=x.hero.combatLoot;assert(!(await guildDispatchFrontier(x.party,{kind:'hunt',site:'stonevein',citizen:'defender'},x.hero,x.routes,locks,async()=>{throw Error('disk')},now)).ok);assert.equal(x.hero.combatLoot,failedBefore);
 assert((await guildDispatchFrontier(x.party,{kind:'hunt',site:'stonevein',citizen:'defender'},x.hero,x.routes,locks,save,now)).ok);assert.equal(data(x).economy.treasury,treasury-15);assert.equal(data(x).adventurersGuild!.mission!.defencePay,10);

 const mission=data(x).adventurersGuild!.mission!;await assistDefence(x);await advanceAdventurersGuild([x.party],locks,save,mission.resolveAt);assert(data(x).adventurersGuild!.mission!.success);
 const pending=x.hero.combatLoot;await advanceAdventurersGuild([x.party],locks,async()=>{throw Error('disk')},mission.returnAt);assert.equal(x.hero.combatLoot,pending);
 await advanceAdventurersGuild([x.party],locks,save,mission.returnAt);let d=data(x),c=d.population.citizens!.find(c=>c.id==='defender')!;assert.equal(c.work!.savings,20);assert.equal(d.adventurersGuild!.lastReport!.members[0].gold,10);assert.equal(c.life!.adventurer!.town!.growth!.earned,10);assert.equal(d.economy.treasury,treasury-15);
 const settled=x.hero.combatLoot;await advanceAdventurersGuild([x.party],locks,save,mission.returnAt+1);assert.equal(x.hero.combatLoot,settled);
 const start=mission.returnAt+12001;await advanceAdventurerTownWorld([x.party],locks,save,start);d=data(x);c=d.population.citizens!.find(c=>c.id==='defender')!;assert.equal(c.life!.adventurer!.town!.trip!.kind,'blade');assert.equal(d.residents[0].job,'rest');
 const buyAt=c.life!.adventurer!.town!.trip!.buyAt;advanceSteward(x.hero,d,start);assert(d.residents.some(w=>w.job==='smith'),'Steward must assign the smith');const beforeBladeSale=d.economy.treasury;x.hero.combatLoot=JSON.stringify({version:1,island:d});
 await advanceAdventurerTownWorld([x.party],locks,save,buyAt);d=data(x);c=d.population.citizens!.find(c=>c.id==='defender')!;assert.equal(c.work!.savings,5);assert.equal(d.survey.iron,0);assert.equal(c.life!.adventurer!.equipment!.weapon,'iron-blade');assert.equal(c.life!.adventurer!.town!.growth!.price,15);assert.equal(d.economy.treasury,beforeBladeSale+15);assert(adventurerExpeditionBonus(c.life)>=.02);
 const returnHome=c.life!.adventurer!.town!.trip!.endAt;await advanceAdventurerTownWorld([x.party],locks,save,returnHome);const next=await guildDispatchFrontier(x.party,{kind:'hunt',site:'fangwood',citizen:'defender'},x.hero,x.routes,locks,save,returnHome+1);assert(next.ok,next.message);
 d=data(x);assert.equal(d.adventurersGuild!.mission!.loadout![0].weapon,'iron-blade');assert.equal(d.adventurersGuild!.mission!.loadout![0].bonus,.02);assert.equal(d.population.citizens!.find(c=>c.id==='defender')!.life!.adventurer!.town!.growth!.usedMission,d.adventurersGuild!.mission!.id);
 console.log(JSON.stringify({check:'defence-to-personal-blade',defencePay:10,savingsAfterPurchase:5,ironConsumed:2,automaticSmith:true,nextMissionWeapon:d.adventurersGuild!.mission!.loadout![0].weapon,bonus:.02}));
});
