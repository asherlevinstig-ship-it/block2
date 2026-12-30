import test from 'node:test';
import assert from 'node:assert/strict';
import {dungeonDesignReview} from './dungeon-design-review';
import {dungeonSnapshot,readKingdomDungeon} from './kingdom-dungeon-model';
import {starterDungeonRooms} from './dungeon-room-plan';
import type {DungeonPiece} from './dungeon-building-model';
import {dungeonPieceReason} from './dungeon-building';

const base=()=>dungeonSnapshot(readKingdomDungeon({rooms:starterDungeonRooms(),fee:2,share:17,finale:{kind:'boss',seconds:60}}));
test('review preserves exact run economics and excludes unbuilt or disconnected optional loot',()=>{
 const s=base(),before=JSON.stringify(s),r=dungeonDesignReview(s);assert.equal(r.preview.clearGold,24);assert.equal(r.preview.operatingCost,3);assert.equal(r.entryNet,-1);assert.equal(r.optionalGold,0);assert.equal(r.warnings.length,0);assert.equal(JSON.stringify(s),before);
 s.rooms!.rooms.push('west');assert(dungeonDesignReview(s).warnings.some(w=>w.id==='route'));assert.equal(dungeonDesignReview(s).optionalGold,0);
 s.rooms!.links.push('hall-treasure');assert.equal(dungeonDesignReview(s).optionalGold,12);assert.equal(dungeonDesignReview(s).optionalScrap,2);
 assert.equal(dungeonDesignReview(s).preview.clearGold,r.preview.clearGold,'Optional challenge loot is earned separately, never promised as base clear loot');
});
test('stored traps do not warn; arrival traps and a short trapped escape do',()=>{
 const s=base();s.finale={kind:'core',seconds:45};s.layout=[{id:1,kind:'saw',x:5,z:265,rotation:0,stored:true}];assert.equal(dungeonDesignReview(s).warnings.length,0);
 s.layout[0].stored=false;const r=dungeonDesignReview(s);assert(r.warnings.some(w=>w.id==='arrival'&&w.category==='devices'));assert(r.warnings.some(w=>w.id==='escape'&&w.category==='finale'));assert.equal(r.preview.bonusGold,41);assert.equal(r.preview.bonusOptional,true);
});
test('risk raises actual rewards and cost; finale waves add danger with a fixed bonus',()=>{
 const s=base(),low=dungeonDesignReview(s);const high=dungeonDesignReview(dungeonSnapshot(readKingdomDungeon({risk:'overcharged',finale:{kind:'boss',seconds:60}})));assert(high.preview.clearGold>low.preview.clearGold);assert(high.preview.operatingCost>low.preview.operatingCost);assert.equal(high.preview.difficulty,'deadly');
 const layout:DungeonPiece[]=[{id:1,kind:'sentinel',x:7,z:246,rotation:0,stored:false},{id:2,kind:'channeler',x:-7,z:224,rotation:0,stored:false}];
 const one=dungeonDesignReview({...s,layout,finale:{kind:'stand',seconds:60,waves:[[1]]}}),three=dungeonDesignReview({...s,layout,finale:{kind:'stand',seconds:60,waves:[[1,2],[1,2],[1,2]]}});assert.equal(one.preview.bonusGold,three.preview.bonusGold);assert.equal(one.preview.bonusScrap,three.preview.bonusScrap);assert.equal(three.preview.waves,3);assert.equal(three.preview.difficulty,'dangerous');
});
test('valid crowded defenders and full waves give advice without adding unearned loot',()=>{
 const layout:DungeonPiece[]=[];for(const [x,z]of [[7,242],[11,242],[7,246],[11,238]]){assert.equal(dungeonPieceReason(layout,'sentinel',x,z,0),'');layout.push({id:layout.length+1,kind:'sentinel',x,z,rotation:0,stored:false});}
 const s={...base(),layout,finale:{kind:'stand' as const,seconds:60 as const,waves:[[1,2,3,4]]}};const r=dungeonDesignReview(s);assert(r.warnings.some(w=>w.id==='crowd'&&w.category==='mobs'));assert(r.warnings.some(w=>w.id==='waves'&&w.category==='finale'));assert.equal(r.preview.monsters,6);assert.equal(r.preview.bonusScrap,4);
 const stored=dungeonDesignReview({...s,layout:layout.map(p=>({...p,stored:true})),finale:{kind:'boss',seconds:60}});assert(!stored.warnings.some(w=>w.id==='crowd'));assert.equal(stored.preview.monsters,2);
});
