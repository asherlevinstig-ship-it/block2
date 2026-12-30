import test from 'node:test';import assert from 'node:assert/strict';
import {dungeonResults,captureDungeonDefeat,readDungeonDefeats} from './dungeon-results-model';
import {readKingdomDungeon,dungeonSnapshot} from './kingdom-dungeon-model';
import {admitDungeonRun,settleDungeonRun,advanceKingdomDungeon,kingdomDungeonAction} from './kingdom-dungeon';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {CrownwoodCombat,type CombatHero} from './combat';
import {supplyDefaults} from './supply-run';
import {world} from './world';
import {starterDungeonRooms} from './dungeon-room-plan';

function fixture(){const d=readIslandDevelopment();d.projects=[{id:'dungeon-gate',x:15,z:675,rotation:0,wood:45,stone:35,builtAt:1,placedAt:1}];d.economy.treasury=500;d.stone=10;Object.assign(d.dungeon,{open:true,fee:7,share:17,hold:true,nextAt:301000});const h={x:15,z:680.5,health:100,rideMode:'off',castAt:0,woodcutTree:'',gold:0,combatLoot:''};return {d,h};}
test('actual clear, failure, repair and upkeep totals produce the real treasury net once',()=>{
 const {d,h}=fixture();assert(admitDungeonRun(d,'A','clear','human',1000).ok);h.combatLoot=JSON.stringify({version:1,island:d});assert(settleDungeonRun(h,undefined,'clear',true,2000,1,true,1,'escaped',[]).ok);
 let next=islandDevelopment(h);assert(admitDungeonRun(next,'B','failure','human',3000).ok);h.combatLoot=JSON.stringify({version:1,island:next});assert(settleDungeonRun(h,undefined,'failure',false,4000,1,true,0,undefined,[{area:'nave',count:1}]).ok);
 assert(kingdomDungeonAction(h,{action:'repair'},5000).ok);next=islandDevelopment(h);next.dungeon.open=false;advanceKingdomDungeon(next,301000);const r=dungeonResults(next.dungeon);assert.equal(r.net,next.economy.treasury-500);assert.equal(r.clears,1);assert.equal(r.sample,2);assert.equal(r.trouble!.name,'Battle Hall');assert.match(r.suggestion,/Spread out/);assert.equal(r.unlocatedFailures,0);
 const before=JSON.stringify(h);assert(!settleDungeonRun(h,undefined,'failure',false,5000,1,true,0,undefined,[{area:'west',count:9}]).ok);assert.equal(JSON.stringify(h),before);
});
test('combat records the real room before respawn and ignores workshop and missing branch defeats',()=>{
 const rooms=starterDungeonRooms(),run={build:false,ended:false,snapshot:{rooms},defeats:[] as NonNullable<ReturnType<typeof readDungeonDefeats>>};
 const h:CombatHero={...supplyDefaults,x:0,z:235,heading:0,health:1,gold:0,swingAt:0,dodgeAt:0,hitAt:0,castAt:0,pvpShieldUntil:0,pvpAt:0,relics:0,windglassSword:false};const combat=new CrownwoodCombat([]);combat.onHeroDefeated=(_id,p)=>{assert.equal(h.x,0);assert.equal(h.z,235);captureDungeonDefeat(run,p);};combat.environmentalHit('p',h,100,20000,{x:4,z:235});assert.deepEqual(run.defeats,[{area:'nave',count:1}]);assert.equal(h.x,world.spawn.x);assert.equal(h.z,world.spawn.z);
 captureDungeonDefeat({...run,build:true},{x:0,z:235});captureDungeonDefeat(run,{x:-34,z:235});captureDungeonDefeat(run,{x:NaN,z:235});assert.deepEqual(run.defeats,[{area:'nave',count:1}]);
});
test('latest five finished runs exclude active and older records, retaining measured locations through profile reading',()=>{
 const s=dungeonSnapshot(readKingdomDungeon({})),rows=Array.from({length:7},(_,i)=>({id:'r'+i,name:'A',kind:'human',at:i+1,endedAt:i+2,expiresAt:99999,status:i===6?'active':i%2?'cleared':'failed',snapshot:s,...(i===0?{defeats:[{area:'entrance',count:16}]}:i===4?{defeats:[{area:'nave',count:2}]}:{})}));const g=readKingdomDungeon({runs:rows,income:100,costs:125});const r=dungeonResults(g);assert.equal(r.sample,5);assert.equal(r.clears,3);assert.equal(r.active,1);assert.equal(r.net,-25);assert.deepEqual(r.locations,[{area:'nave',name:'Battle Hall',count:2}]);assert.equal(r.unlocatedFailures,1);assert.equal(g.runs[1].defeats,undefined,'Legacy history remains unknown');assert.deepEqual(g.runs[4].defeats,[{area:'nave',count:2}]);
});
test('no history and simulated failures never manufacture combat locations; metadata stays bounded',()=>{
 const g=readKingdomDungeon({});assert.equal(dungeonResults(g).sample,0);assert.equal(dungeonResults(g).trouble,undefined);const f=fixture();assert(admitDungeonRun(f.d,'NPC','npc','npc',1000).ok);f.h.combatLoot=JSON.stringify({version:1,island:f.d});assert(settleDungeonRun(f.h,undefined,'npc',false,2000).ok);const r=dungeonResults(islandDevelopment(f.h).dungeon);assert.equal(r.trouble,undefined);assert.equal(r.unlocatedFailures,1);assert.equal(readDungeonDefeats(undefined),undefined);assert.deepEqual(readDungeonDefeats([{area:'fake',count:1},{area:'nave',count:2},{area:'nave',count:5},{area:'west',count:16}]),[{area:'nave',count:2},{area:'west',count:14}]);
});
