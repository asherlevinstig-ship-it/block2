import test from 'node:test';import assert from 'node:assert/strict';
import {islandDevelopment,readIslandDevelopment} from './island-development';
import {readCombatLoot} from './combat-loot';
import {startKingdomRaid,raidTargets,takeRaidCargo,raidCooldown} from './kingdom-raids';
import {raidShelter,readKingdomRaid,raidShipPose,raidEnemyHealth} from './kingdom-raid-model';
import {KingdomAirshipRaids} from '../server/kingdom-airship-raids';
import {CrownwoodCombat} from './combat';
const at=1800000000000;
function setup(){const d=readIslandDevelopment({hall:{wood:30,builtAt:1,tier:3},cottages:['willow','meadow','sunrise','brook'].map(id=>({id,wood:20,builtAt:1})),stone:40,meals:50,economy:{treasury:500}}),h:any={name:'Scout check',x:-45,z:730,health:100,gold:12,wood:80,rideMode:'off',swordDrawn:true,swingAt:0,castAt:0,dodgeAt:0,hitAt:0,pvpShieldUntil:0,pvpAt:0,relics:0,heading:0,windglassSword:false,combatLoot:JSON.stringify({version:1,island:d}),powers:'{}',fishCollection:'{}'};
 const combat=new CrownwoodCombat([]),state={players:new Map([['owner',h]]),goblins:[] as any[]},party={id:'scout-check',key:'scout-key',slot:0,hero:h};let fail=false;const locks=new Set<string>(),room={combat,state,clients:[]},raids=new KingdomAirshipRaids(room,()=>({}),locks,async()=>{if(fail)throw Error('save unavailable');});
 return {d,h,combat,state,party,raids,locks,setFail(v:boolean){fail=v;},async spawn(){await raids.tick([party],new Map(),at);await raids.tick([party],new Map(),at+121000);await raids.tick([party],new Map(),at+166000);await raids.tick([party],new Map(),at+178000);}};
}
function store(s:ReturnType<typeof setup>,d:ReturnType<typeof islandDevelopment>){const b=readCombatLoot(s.h.combatLoot);b.island=d;s.h.combatLoot=JSON.stringify(b);}
test('valuable exposed supplies beat guarded supplies, and empty stock is never selected',()=>{
 const {d,h}=setup();d.projects=(['guard-post','lumberyard','stoneworks'] as const).map((id,i)=>({id,x:i===1?40:0,z:700,rotation:0,wood:100,stone:100,builtAt:1,placedAt:1}));Object.assign(d.residents[0],{job:'guard',guard:{health:120,hurtAt:0,recoverAt:0},hunger:100,rest:100});
 assert.equal(raidTargets(d,h,at)[0].id,'lumberyard');d.residents[0].missedPaydays=2;assert.equal(raidTargets(d,h,at)[0].id,'hall');h.wood=30;assert(raidTargets(d,h,at).every(p=>p.id!=='lumberyard'));d.stone=12;assert.equal(raidTargets(d,h,at).length,0);
});
test('scouts never take cargo or shelter the town; defeat buys two quiet hours',async()=>{
 const s=setup();await s.spawn();const view=s.raids.views(at+178000)[0],scout=s.combat.goblins[view.indices[0]];let r=islandDevelopment(s.h).raid!;assert.equal(r.phase,'scouting');assert.equal(s.raids.threats(s.party.id).length,1);assert(!raidShelter(r,at+178000));assert.equal(takeRaidCargo(islandDevelopment(s.h),s.h,0),false);
 scout.health=0;await s.raids.tick([s.party],new Map(),at+179000);assert.equal(islandDevelopment(s.h).raid!.scout?.outcome,'defeated');await s.raids.tick([s.party],new Map(),at+209000);r=islandDevelopment(s.h).raid!;assert.equal(r.phase,'finished');assert.equal(r.nextAt,at+209000+2*raidCooldown);assert.equal(s.h.wood,80);assert.equal(islandDevelopment(s.h).stone,40);assert.deepEqual(readKingdomRaid(r),r);
});
test('an escaped informed scout returns by airship with three raiders; shelter starts at their landing',async()=>{
 const s=setup();await s.spawn();const view=s.raids.views(at+178000)[0],enemy=s.combat.goblins[view.indices[0]],r=islandDevelopment(s.h).raid!;Object.assign(enemy,r.target);await s.raids.tick([s.party],new Map(),at+179000);await s.raids.tick([s.party],new Map(),at+185000);assert(islandDevelopment(s.h).raid!.scout!.observedAt);Object.assign(enemy,r.landing);await s.raids.tick([s.party],new Map(),at+186000);
 let saved=islandDevelopment(s.h).raid!;assert.equal(saved.phase,'rallying');assert.equal(saved.scout!.outcome,'reported');assert.equal(islandDevelopment(s.h).steward.raiderStronghold?.raid,saved.id);assert(!raidShelter(saved,at+186000));assert.equal(raidShipPose(saved,{x:0,z:700},at+198000).y,29);assert(view.indices.every(i=>s.combat.goblins[i].health===0));
 await s.raids.tick([s.party],new Map(),at+216000);assert.equal(islandDevelopment(s.h).raid!.phase,'approach');await s.raids.tick([s.party],new Map(),at+261000);saved=islandDevelopment(s.h).raid!;assert.equal(saved.phase,'landing');assert(raidShelter(saved,at+261000));assert.equal(saved.report!.landedAt,at+261000);await s.raids.tick([s.party],new Map(),at+273000);assert.equal(islandDevelopment(s.h).raid!.phase,'raiding');assert.deepEqual(view.indices.map(i=>s.combat.goblins[i].health),[48,48,90]);assert.equal(s.state.goblins.length,4);
});
test('a scout that cannot learn a route withdraws instead of inventing intelligence',async()=>{
 const s=setup();await s.spawn();await s.raids.tick([s.party],new Map(),at+268000);let r=islandDevelopment(s.h).raid!;assert(r.scout!.returningAt);assert.equal(r.scout!.observedAt,0);const enemy=s.combat.goblins[s.raids.views(at+268000)[0].indices[0]];Object.assign(enemy,r.landing);await s.raids.tick([s.party],new Map(),at+269000);r=islandDevelopment(s.h).raid!;assert.equal(r.scout!.outcome,'withdrawn');assert.equal(r.phase,'retreat');await s.raids.tick([s.party],new Map(),at+299000);assert.equal(islandDevelopment(s.h).raid!.nextAt,at+299000+2*raidCooldown);
});
test('scout health and returning intent survive reload; legacy raids still resume as assaults',async()=>{
 const s=setup();await s.spawn();const view=s.raids.views(at+178000)[0];Object.assign(s.combat.goblins[view.indices[0]],islandDevelopment(s.h).raid!.target);s.combat.goblins[view.indices[0]].health=13;await s.raids.tick([s.party],new Map(),at+179000);let d=islandDevelopment(s.h);assert.equal(d.raid!.scout!.health,13);d.raid!.scout!.returningAt=at+179000;store(s,d);
 const restored=new KingdomAirshipRaids({combat:s.combat,state:s.state,clients:[]},()=>({}),new Set(),async()=>{});await restored.tick([s.party],new Map(),at+180000);const v=restored.views(at+180000)[0];assert.equal(s.combat.goblins[v.indices[0]].health,13);assert.equal(v.scout!.returningAt,at+179000);
 d=islandDevelopment(s.h);delete d.raid!.scout;d.raid!.phase='raiding';assert.deepEqual([0,1,2].map(i=>raidEnemyHealth(d.raid!,i)),[48,48,90]);assert(readKingdomRaid(d.raid));assert(!readKingdomRaid({...d.raid,phase:'scouting'}));
});
test('failed scout transition does not commit the report and retry uses the same bounded pool',async()=>{
 const s=setup();await s.spawn();let d=islandDevelopment(s.h),r=d.raid!;r.scout!.observedAt=r.scout!.returningAt=at+178000;store(s,d);const enemy=s.combat.goblins[s.raids.views(at+178000)[0].indices[0]];Object.assign(enemy,r.landing);s.setFail(true);await s.raids.tick([s.party],new Map(),at+179000);assert.equal(islandDevelopment(s.h).raid!.phase,'scouting');assert.equal(s.locks.size,0);assert.equal(s.state.goblins.length,4);s.setFail(false);Object.assign(enemy,r.landing);await s.raids.tick([s.party],new Map(),at+180000);assert.equal(islandDevelopment(s.h).raid!.phase,'rallying');assert.equal(s.state.goblins.length,4);
});
test('secured supplies make the scout leave empty-handed; theft matches the selected store',async()=>{
 const s=setup();await s.spawn();let d=islandDevelopment(s.h);s.h.wood=30;d.stone=12;store(s,d);await s.raids.tick([s.party],new Map(),at+179000);assert(islandDevelopment(s.h).raid!.scout!.returningAt);assert.equal(islandDevelopment(s.h).raid!.scout!.observedAt,0);
 for(const id of ['lumberyard','stoneworks'] as const){const {d,h}=setup();d.projects.push({id,x:20,z:700,rotation:0,wood:100,stone:100,builtAt:1,placedAt:1});assert(startKingdomRaid(d,h,at));const r=d.raid!;r.targetId=id;r.scout!.outcome='reported';r.phase='raiding';assert(takeRaidCargo(d,h,2));assert.equal(r.members[2].wood,id==='lumberyard'?4:0);assert.equal(r.members[2].stone,id==='stoneworks'?1:0);d.projects=[];assert(takeRaidCargo(d,h,1));assert.equal(r.members[1].wood+r.members[1].stone,0);}
});
test('malformed scout data never falls back to a legacy assault',()=>{
 const {d,h}=setup();startKingdomRaid(d,h,at);const r=d.raid!;assert(!readKingdomRaid({...r,scout:{...r.scout,health:99}}));assert(!readKingdomRaid({...r,phase:'rallying'}));assert(!readKingdomRaid({...r,scout:{...r.scout,position:{x:Infinity,z:700}}}));
});
