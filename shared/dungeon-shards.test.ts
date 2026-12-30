import test from 'node:test';import assert from 'node:assert/strict';
import {readDungeonShards,earnDungeonShard,spendDungeonShard,dungeonShardTerms} from './dungeon-shards';
import {readCombatLoot} from './combat-loot';
import {dungeonLootTable,rollDungeonEquipment} from './dungeon-loot-model';
import {readKingdomDungeon,dungeonSnapshot} from './kingdom-dungeon-model';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {admitDungeonRun,settleDungeonRun} from './kingdom-dungeon';
import {chooseDungeonRegular,rememberDungeonVisit,regularLevel,regularRank} from './dungeon-regulars';
import {scheduleDungeonVisitor,advanceDungeonVisitor} from './dungeon-visitors';
const a='a'.repeat(24),b='b'.repeat(24);
function fixture(){const d=readIslandDevelopment({hall:{wood:30,builtAt:1,tier:2},economy:{treasury:500}});d.kingdom.publicId=a;d.projects=[{id:'airship-dock',x:-9,z:675,rotation:0,wood:999,stone:999,builtAt:1,placedAt:1},{id:'dungeon-gate',x:15,z:675,rotation:0,wood:999,stone:999,builtAt:1,placedAt:1}];d.dungeon.open=d.dungeon.advertise=true;d.dungeon.hold=true;return d;}
test('shards are bounded, persist as personal inventory and cannot spend across dungeons',()=>{
 const book=readCombatLoot();assert(earnDungeonShard(book,a,'A'));assert(!spendDungeonShard(book,b));assert(earnDungeonShard(book,b,'B'));const saved=readCombatLoot(JSON.stringify(book));assert.equal(saved.dungeonShards!.length,2);assert(spendDungeonShard(saved,a));assert.equal(saved.dungeonShards!.length,1);assert(!spendDungeonShard(saved,a));const malformed=readDungeonShards([{dungeon:'fake',count:99},{dungeon:a,name:'A',count:1},{dungeon:a,count:2},{dungeon:b,count:100}]);assert.equal(malformed.length,1);book.dungeonShards![0].count=99;assert(!earnDungeonShard(book,a,'A'));assert.equal(book.dungeonShards![0].count,99);
});
test('challenge conditions lock real damage and time while improving the equipment roll exactly once',()=>{
 const d=fixture(),normal=dungeonSnapshot(d.dungeon),r=admitDungeonRun(d,'A','empowered','human',1000,undefined,true);assert(r.ok);if(!r.ok)return;assert.equal(r.run.snapshot.damage,normal.damage*1.25);assert.equal(r.run.expiresAt-r.run.at,600000);assert.equal(r.run.snapshot.shard!.dungeon,a);assert.equal(dungeonLootTable(r.run.snapshot).id,'veteran');assert.equal(d.dungeon.risk,'controlled');assert.equal(d.dungeon.fee,normal.fee);const round=readKingdomDungeon(JSON.parse(JSON.stringify(d.dungeon)));assert.equal(round.runs[0].snapshot.damage,r.run.snapshot.damage);assert.deepEqual(round.runs[0].snapshot.shard,r.run.snapshot.shard);
 let standard=0,shard=0;for(let i=0;i<10000;i++){if(rollDungeonEquipment(normal,i/10000).weapon)standard++;if(rollDungeonEquipment(r.run.snapshot,i/10000).weapon)shard++;}assert(shard>standard);const top=dungeonSnapshot(readKingdomDungeon({risk:'overcharged'}));let topNormal=0,topShard=0;for(let i=0;i<10000;i++){if(rollDungeonEquipment(top,i/10000).weapon)topNormal++;if(rollDungeonEquipment(dungeonShardTerms(top,a),i/10000).weapon)topShard++;}assert(topShard>topNormal);
});
test('a real clear earns one bound shard once, while failure and timeout earn none',()=>{
 for(const outcome of ['clear','failed','timeout']){const d=fixture();const admission=admitDungeonRun(d,'P',outcome,'human',1000);assert(admission.ok);const owner={combatLoot:JSON.stringify({version:1,island:d})},player={gold:0,combatLoot:''};assert(settleDungeonRun(owner,player,outcome,outcome!=='failed',outcome==='timeout'?999999:2000,1).ok);assert.equal(readCombatLoot(player.combatLoot).dungeonShards?.[0]?.count??0,outcome==='clear'?1:0);const before=JSON.stringify([owner,player]);assert(!settleDungeonRun(owner,player,outcome,true,3000,1).ok);assert.equal(JSON.stringify([owner,player]),before);if(outcome==='clear')assert.equal(readCombatLoot(player.combatLoot).dungeonShards![0].dungeon,a);}
});
test('returning adventurers retain funds, equipment, levels, shop memories and recommendations after reload',()=>{
 const d=fixture();assert(scheduleDungeonVisitor(d,1000));const v=d.dungeon.visitor!,r=d.dungeon.regulars!.find(r=>r.id===v.regular)!;v.outcome='cleared';v.wallet=49;v.shop={store:'blacksmith',point:{x:3,z:680},arriveAt:3000,buyAt:4000,outcome:'bought',paid:14,treasuryGold:14};rememberDungeonVisit(d,v,5000);assert.equal(r.wallet,49);assert.equal(r.gear,1);assert.equal(r.shards,1);assert.equal(regularLevel(r),2);assert.equal(regularRank(r),'E');assert.equal(r.preferred,'blacksmith');assert(r.recommended);assert.equal(d.dungeon.regulars!.length,4);const saved=readIslandDevelopment(JSON.parse(JSON.stringify(d)));assert.deepEqual(saved.dungeon.regulars,d.dungeon.regulars);assert(saved.dungeon.regulars!.find(r=>r.id===v.regular)!.readyAt>5000);assert.notEqual(chooseDungeonRegular(saved,5001)?.id,r.id);
});
test('cautious visitors wait after failure and avoid dungeons above their ability',()=>{
 const d=fixture();chooseDungeonRegular(d,1000);const r=d.dungeon.regulars!.find(r=>r.trait==='cautious')!,v={...d.dungeon.visitor!,regular:r.id,outcome:'failed' as const,wallet:33,note:''};rememberDungeonVisit(d,v,1000);assert.equal(r.readyAt,1801000);assert.equal(r.wallet,33);assert.match(r.note,/too hard/);d.dungeon.risk='overcharged';assert.equal(chooseDungeonRegular(d,2000000),undefined);r.gear=3;assert(chooseDungeonRegular(d,2000000));
});
test('a qualified bold regular consumes its own dungeon shard only on admitted challenge entry',()=>{
 const d=fixture();chooseDungeonRegular(d,1000);const bold=d.dungeon.regulars!.find(r=>r.trait==='bold')!;bold.xp=30;bold.shards=1;d.dungeon.regulars!.forEach(r=>{if(r!==bold)r.readyAt=999999;});assert(scheduleDungeonVisitor(d,2000));const v=d.dungeon.visitor!;assert.equal(v.regular,bold.id);advanceDungeonVisitor({gold:0},d,v.entryAt,(name,id,at,shard)=>admitDungeonRun(d,name,id,'npc',at,undefined,shard));assert(v.shardUsed);assert.equal(bold.shards,0);assert(d.dungeon.runs[0].snapshot.shard);assert.equal(v.phase,'inside');
});
