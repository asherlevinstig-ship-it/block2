import {advanceGuildOrders} from './guild-orders';
import {strongholdRaidAftermath} from './raider-stronghold';
import {finishKingdomRaid} from './kingdom-raids';
import {newRaidReport,type KingdomRaid} from './kingdom-raid-model';
import test from 'node:test';import assert from 'node:assert/strict';
import {islandDevelopment,readIslandDevelopment} from './island-development';
import {discoverRaiderStronghold,collectStronghold,deliverStronghold,advanceStrongholdUpgrade} from './raider-stronghold';
import {readRaiderStronghold,strongholdFoeTrail,strongholdSuppressionMs,raiderStrongholdSite} from './raider-stronghold-model';
import {stewardAction} from './kingdom-steward';
import {frontierPlayerAction} from './frontier-actions';
import {frontierFoes} from './frontier-model';
import {newGoblin} from './combat';
import {canRaid} from './kingdom-raids';
import {commissionTownUpgrade,advanceTownUpgrade} from './town-upgrades';
import {townUpgradeComplete,readTownUpgrades} from './town-upgrades-model';
import {guardPatrolRange} from './kingdom-guards-model';
import {defenceStores} from './kingdom-defence';
import {advanceResidents} from './resident-jobs';
import {newAdultLife} from './citizen-life-model';
import {guildDispatchFrontier,advanceAdventurersGuild,type GuildParty} from './adventurers-guild';
import {buildFerryRoutes} from './kingdom-ferries';
import {kingdomOrigin} from './kingdom-atlas';
const at=1800000000000;
function town(id='a'){
 const d=readIslandDevelopment({hall:{wood:30,builtAt:1,tier:3},cottages:['willow','meadow','sunrise','brook'].map(id=>({id,wood:20,builtAt:1})),projects:[{id:'guard-post',x:-12,z:706,rotation:0,wood:35,stone:25,builtAt:1,placedAt:1},{id:'adventurers-guild',x:-9,z:675,rotation:0,wood:40,stone:25,builtAt:1,placedAt:1}],stone:50,meals:100,economy:{treasury:500},steward:{enabled:true,initializedAt:at-1,nextAt:at,reserve:20}});
 d.residents.forEach((w,i)=>{w.present=i<4;w.job='rest';w.assignedAt=w.lastAt=w.foodAt=at;w.hunger=w.rest=100;w.fedUntil=at+1200000;});
 const h:any={name:id,x:8,z:704,wood:100,gold:17,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};return {d,h};
}
function store(h:any,d:ReturnType<typeof islandDevelopment>){h.combatLoot=JSON.stringify({version:1,island:d});}
function known(){const s=town();assert(discoverRaiderStronghold(s.d,'scout-raid',at));store(s.h,s.d);return s;}
const defeated=()=>frontierFoes.slice(6).map(f=>({...newGoblin(f,f.kind),health:0,phase:'down' as const}));
test('discovery and one-time state persist; fabricated suppression is ignored',()=>{
 const {d}=known();assert(!discoverRaiderStronghold(d,'second-raid',at+1));const e=d.steward.raiderStronghold!;assert.equal(readRaiderStronghold({...e,suppressedUntil:at+1e12})!.suppressedUntil,0);assert(!readRaiderStronghold({...e,raid:''}));assert.equal(readIslandDevelopment(JSON.parse(JSON.stringify(d))).steward.raiderStronghold!.raid,'scout-raid');
});
test('the chest requires the accepted player expedition and all three actual defeated defenders',()=>{
 const {h}=known();Object.assign(h,raiderStrongholdSite);assert(!frontierPlayerAction(h,{action:'stronghold',site:'crownroot'},defeated(),at+1).ok);Object.assign(h,{x:8,z:704});assert(stewardAction(h,{action:'raider-stronghold',choice:'player'},at+2).ok);Object.assign(h,raiderStrongholdSite);
 assert(!frontierPlayerAction(h,{action:'stronghold',site:'crownroot'},[],at+3).ok);const foes=defeated();foes[0].health=240;foes[0].x=1800;assert(!frontierPlayerAction(h,{action:'stronghold',site:'crownroot'},foes,at+3).ok);foes[0].health=0;h.rideMode='air';assert(!frontierPlayerAction(h,{action:'stronghold',site:'crownroot'},foes,at+3).ok);h.rideMode='off';assert(frontierPlayerAction(h,{action:'stronghold',site:'crownroot'},foes,at+4).ok);
 let d=islandDevelopment(h);assert.equal(d.economy.treasury,500);assert.equal(d.survey.iron,0);assert.equal(h.gold,17);assert.equal(d.steward.raiderStronghold!.suppressedUntil,at+4+strongholdSuppressionMs);assert(!frontierPlayerAction(h,{action:'stronghold',site:'crownroot'},foes,at+5).ok);assert(!canRaid(d,h,at+5));assert(canRaid(d,h,at+4+strongholdSuppressionMs));
 assert(!stewardAction(h,{action:'raider-stronghold',choice:'unload'},at+6).ok);Object.assign(h,{x:8,z:704});assert(stewardAction(h,{action:'raider-stronghold',choice:'unload'},at+7).ok);d=islandDevelopment(h);assert.equal(d.economy.treasury,575);assert.equal(d.survey.iron,9);assert(!stewardAction(h,{action:'raider-stronghold',choice:'unload'},at+8).ok);assert.equal(islandDevelopment(h).survey.iron,9);
});
test('the blueprint gates paid construction; residents complete it and the wider patrol is real',()=>{
 const {d,h}=known();assert(!commissionTownUpgrade(d,'guard-post',at).ok);d.steward.raiderStronghold!.mode='player';d.steward.raiderStronghold!.acceptedAt=at;assert(collectStronghold(d,at+1));assert(!commissionTownUpgrade(d,'guard-post',at+2).ok);assert(deliverStronghold(d,at+2));assert(advanceStrongholdUpgrade(d,at+3));assert.equal(d.economy.treasury,530);assert.equal(guardPatrolRange(d),30);assert(!advanceStrongholdUpgrade(d,at+4));store(h,d);
 for(let i=1;i<=60&&!townUpgradeComplete(islandDevelopment(h),'guard-post');i++)advanceResidents(h,at+i*30000);
 const end=islandDevelopment(h);assert(townUpgradeComplete(end,'guard-post'));assert.equal(guardPatrolRange(end),42);assert.equal(readTownUpgrades(end.townUpgrades)![0].kind,'watchtower');assert(h.wood<=82);assert(end.stone<=38);assert.equal(h.gold,17);
 end.projects.push({id:'lumberyard',x:24,z:706,rotation:0,wood:20,stone:8,builtAt:1,placedAt:1});assert(defenceStores(end).find(s=>s.id==='lumberyard')!.covered);end.townUpgrades=[];assert(!defenceStores(end).find(s=>s.id==='lumberyard')!.covered);
});
test('full storage and protected payroll cannot silently discard rewards or grant a free Watchtower',()=>{
 const {d}=known();d.steward.raiderStronghold!.mode='player';d.steward.raiderStronghold!.acceptedAt=at;collectStronghold(d,at+1);d.survey.iron=4294967295;assert(!deliverStronghold(d,at+2));assert.equal(d.economy.treasury,500);assert.equal(d.steward.raiderStronghold!.returnedAt,0);d.survey.iron=0;assert(deliverStronghold(d,at+3));d.economy.treasury=20;assert(!advanceStrongholdUpgrade(d,at+4));assert(!d.townUpgrades?.length);
});
function guild(id='a'){
 const {d,h}=known();d.kingdom.publicId=id;d.worldSlot=0;d.population.citizens=Array.from({length:25},(_,i)=>({id:'hh:'+i,name:'Scout '+i,home:'willow',appearance:0,personality:'curious' as const,joinedAt:1,life:newAdultLife('hh:'+i,at-60000)}));const c=d.population.citizens[0];c.life!.adventurer={xp:60,recoveryUntil:0,duty:'guild-member'};d.adventurersGuild={sequence:0,members:[c.id],history:[],scrap:0,discoveries:[]};store(h,d);assert(stewardAction(h,{action:'raider-stronghold',choice:'guild'},at+1).ok);Object.assign(h,{x:-9,z:680.5});const a:GuildParty={id,key:id,slot:0,hero:h},routes=buildFerryRoutes([{id,name:id,slot:0,owner:id,online:true,appeal:60,population:25,...kingdomOrigin(0)}],true);return {a,h,routes,request:{citizen:c.id,kind:'loot',site:'raider-stronghold'},locks:new Set<string>()};
}
test('Guild missions use real return transport and deliver the special reward once, even after a failed save',async()=>{
 const {a,h,routes,request,locks}=guild('b');const dispatch=await guildDispatchFrontier(a,request,h,routes,locks,async()=>{},at+2);assert(dispatch.ok,dispatch.message);let d=islandDevelopment(h),m=d.adventurersGuild!.mission!;assert.equal(m.stronghold,'scout-raid');assert.equal(d.economy.treasury,495);assert.equal(d.meals,10);assert(m.outward.length&&m.inward.length);assert(!(await guildDispatchFrontier(a,request,h,routes,locks,async()=>{},at+3)).ok);
 await advanceAdventurersGuild([a],locks,async()=>{},m.resolveAt);d=islandDevelopment(h);assert(d.adventurersGuild!.mission!.success);assert(d.steward.raiderStronghold!.collectedAt);assert.equal(d.steward.raiderStronghold!.returnedAt,0);assert.equal(d.survey.iron,0);const before=h.combatLoot;assert.equal((await advanceAdventurersGuild([a],locks,async()=>{throw Error('disk');},m.returnAt)).failed,1);assert.equal(h.combatLoot,before);await advanceAdventurersGuild([a],locks,async()=>{},m.returnAt);d=islandDevelopment(h);assert.equal(d.economy.treasury,570);assert.equal(d.survey.iron,9);assert(d.steward.raiderStronghold!.returnedAt);assert(!d.adventurersGuild!.mission);await advanceAdventurersGuild([a],locks,async()=>{},m.returnAt+1);assert.equal(islandDevelopment(h).economy.treasury,570);assert.equal(locks.size,0);
});
test('failed Guild expedition returns injured without a blueprint, suppression or special reward',async()=>{
 const {a,h,routes,request,locks}=guild('a');const dispatch=await guildDispatchFrontier(a,request,h,routes,locks,async()=>{},at+2);assert(dispatch.ok,dispatch.message);const m=islandDevelopment(h).adventurersGuild!.mission!;await advanceAdventurersGuild([a],locks,async()=>{},m.returnAt);const d=islandDevelopment(h);assert.equal(d.steward.raiderStronghold!.collectedAt,0);assert.equal(d.steward.raiderStronghold!.suppressedUntil,0);assert.equal(d.survey.iron,0);assert.equal(d.economy.treasury,495);assert(!d.steward.raiderStronghold!.mission);assert(d.population.citizens![0].life!.adventurer!.recoveryUntil>m.returnAt);
});
test('captain and sentry identities stay separate from Elderwild cache protectors and ordinary wildlife',()=>{assert.equal(strongholdFoeTrail(frontierFoes[6]),'raider-captain:6');assert.equal(newGoblin(frontierFoes[7],'lookout').trail,'raider-sentry:7');assert.equal(newGoblin(frontierFoes[0],'wolf').trail,'[]');assert.equal(newGoblin(frontierFoes[0],'wolf').encounterTag,'elderwild-fangwood:0');assert.equal(newGoblin({x:1,z:1},'wolf').trail,'[]');});
test('failed dispatch, insufficient training and missing return routes preserve supplies and expedition choice',async()=>{
 const {a,h,routes,request,locks}=guild('b');let before=h.combatLoot;assert(!(await guildDispatchFrontier(a,request,h,routes,locks,async()=>{throw Error('disk');},at+2)).ok);assert.equal(h.combatLoot,before);assert.equal(locks.size,0);
 assert(!(await guildDispatchFrontier(a,request,h,[],locks,async()=>{},at+2)).ok);assert.equal(h.combatLoot,before);const d=islandDevelopment(h);d.population.citizens![0].life!.adventurer!.xp=20;store(h,d);before=h.combatLoot;assert(!(await guildDispatchFrontier(a,request,h,routes,locks,async()=>{},at+2)).ok);assert.equal(h.combatLoot,before);
});


function aftermathRaid(when=at-1000):KingdomRaid{return {id:'escaped-'+when,phase:'finished',startedAt:when,phaseAt:at,nextAt:at+3600000,landing:{x:48,z:700},target:{x:8,z:704},shipHealth:180,members:Array.from({length:3},()=>({dead:false,escaped:true,looted:true,wood:0,stone:0})),message:'Raid ended',lostWood:6,lostStone:2,report:{...newRaidReport(),stolenWood:8,stolenStone:3,recoveredWood:2,recoveredStone:1,releasedAt:at}};}
test('raid aftermath reveals the trail and records net escaped cargo once across reloads',()=>{
 const {d,h}=town(),r=aftermathRaid();assert(strongholdRaidAftermath(d,r,at));assert.equal(d.steward.raiderStronghold!.stolenWood,6);assert.equal(d.steward.raiderStronghold!.stolenStone,2);store(h,d);const restored=islandDevelopment(h);assert(!strongholdRaidAftermath(restored,r,at+1));assert.equal(restored.steward.raiderStronghold!.stolenWood,6);assert(strongholdRaidAftermath(restored,{...r,id:'next',startedAt:at+2},at+3));assert.equal(restored.steward.raiderStronghold!.stolenWood,12);
 const cancelled=town();cancelled.d.raid={...aftermathRaid(),phase:'raiding',report:undefined};finishKingdomRaid(cancelled.d,cancelled.h,at,true);assert(!cancelled.d.steward.raiderStronghold);const withdrawn=town();assert(!strongholdRaidAftermath(withdrawn.d,{...r,scout:{health:32,outcome:'withdrawn',landedAt:0,spottedAt:0,observedAt:0,returningAt:at,resolvedAt:at}},at));
});

test('player stronghold cargo restores stolen stock only after homecoming and never twice',()=>{
 const {d,h}=town();strongholdRaidAftermath(d,aftermathRaid(),at);store(h,d);assert(stewardAction(h,{action:'raider-stronghold',choice:'player'},at+1).ok);let next=islandDevelopment(h);assert(collectStronghold(next,at+2));store(h,next);h.wood=4294967295;const before=h.combatLoot;assert(!stewardAction(h,{action:'raider-stronghold',choice:'unload'},at+3).ok);assert.equal(h.combatLoot,before);h.wood=100;assert(stewardAction(h,{action:'raider-stronghold',choice:'unload'},at+4).ok);next=islandDevelopment(h);assert.equal(h.wood,106);assert.equal(next.stone,52);assert.equal(next.economy.treasury,575);assert.equal(next.survey.iron,9);assert(!stewardAction(h,{action:'raider-stronghold',choice:'unload'},at+5).ok);assert.equal(h.wood,106);
});

test('one Send adventurer order dispatches autonomously and saves stolen cargo atomically on return',async()=>{
 const {a,h,routes,locks}=guild('b');let d=islandDevelopment(h);d.steward.raiderStronghold!.stolenWood=6;d.steward.raiderStronghold!.stolenStone=2;store(h,d);
 await advanceGuildOrders([a],routes,locks,async()=>{},at+2);d=islandDevelopment(h);const m=d.adventurersGuild!.mission!;assert(m?.stronghold);assert(m.outward.length&&m.inward.length);assert.equal(d.economy.treasury,495);assert.equal(d.meals,10);assert(!d.adventurersGuild!.orders);
 await advanceAdventurersGuild([a],locks,async()=>{},m.resolveAt);assert(!stewardAction(h,{action:'raider-stronghold',choice:'unload'},m.resolveAt+1).ok,'Guild cargo cannot be claimed before its return');assert.equal(h.wood,100);assert.equal(islandDevelopment(h).stone,50);const before=h.combatLoot;await advanceAdventurersGuild([a],locks,async()=>{throw Error('disk');},m.returnAt);assert.equal(h.combatLoot,before);assert.equal(h.wood,100);
 await advanceAdventurersGuild([a],locks,async()=>{},m.returnAt);d=islandDevelopment(h);assert.equal(h.wood,106);assert.equal(d.stone,52);assert.equal(d.economy.treasury,570);assert.equal(d.survey.iron,9);assert(d.steward.raiderStronghold!.returnedAt);assert(!d.adventurersGuild!.mission);assert(!canRaid(d,h,m.returnAt));
 await advanceGuildOrders([a],routes,locks,async()=>{},m.returnAt+60000);assert.equal(islandDevelopment(h).adventurersGuild!.sequence,1);assert.equal(h.wood,106);assert.equal(locks.size,0);
});

test('a failed commissioned expedition pauses instead of repeatedly spending gold',async()=>{
 const {a,h,routes,locks}=guild('a');await advanceGuildOrders([a],routes,locks,async()=>{},at+2);const m=islandDevelopment(h).adventurersGuild!.mission!;assert(m);await advanceAdventurersGuild([a],locks,async()=>{},m.returnAt);let d=islandDevelopment(h);assert(d.steward.raiderStronghold!.dispatchPaused);assert.equal(d.economy.treasury,495);await advanceGuildOrders([a],routes,locks,async()=>{},m.returnAt+1200000);d=islandDevelopment(h);assert.equal(d.adventurersGuild!.sequence,1);assert.equal(d.economy.treasury,495);assert(!d.steward.raiderStronghold!.collectedAt);
});


test('complete raid-to-expedition loop restores the actual escaped stock and temporarily prevents new raids',async()=>{
 const {a,h,routes,locks}=guild('b');let d=islandDevelopment(h);delete d.steward.raiderStronghold;d.raid={...aftermathRaid(),phase:'retreat'};h.wood=94;d.stone=48;assert(finishKingdomRaid(d,h,at));assert.equal(d.steward.raiderStronghold!.stolenWood,6);assert.equal(d.steward.raiderStronghold!.stolenStone,2);store(h,d);assert(stewardAction(h,{action:'raider-stronghold',choice:'guild'},at+1).ok);
 await advanceGuildOrders([a],routes,locks,async()=>{},at+2);const m=islandDevelopment(h).adventurersGuild!.mission!;assert(m);await advanceAdventurersGuild([a],locks,async()=>{},m.resolveAt);await advanceAdventurersGuild([a],locks,async()=>{},m.returnAt);d=islandDevelopment(h);assert.equal(h.wood,100);assert.equal(d.stone,50);assert.equal(d.survey.iron,9);assert.equal(d.economy.treasury,570);assert(!canRaid(d,h,m.returnAt));assert(canRaid(d,h,d.steward.raiderStronghold!.suppressedUntil));assert.equal(d.adventurersGuild!.sequence,1);
});
