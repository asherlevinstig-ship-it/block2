import test from 'node:test';import assert from 'node:assert/strict';
import {dungeonPreview} from './dungeon-preview';import {dungeonSnapshot,readKingdomDungeon} from './kingdom-dungeon-model';
import {readIslandDevelopment,islandDevelopment} from './island-development';import {admitDungeonRun,settleDungeonRun} from './kingdom-dungeon';import {dungeonAdvert} from './dungeon-adverts';
const layout=[{id:1,kind:'sentinel' as const,x:7,z:246,rotation:0,stored:false},{id:2,kind:'channeler' as const,x:-7,z:224,rotation:0,stored:false}];
test('preview matches paid player rewards and owner income, including fractional share rounding',()=>{
 for(const kind of ['boss','core','stand'] as const)for(const share of [0,17,30]){
 const d=readIslandDevelopment();d.projects=[{id:'dungeon-gate',x:15,z:675,rotation:0,wood:45,stone:35,builtAt:1,placedAt:1}];d.economy.treasury=200;
 Object.assign(d.dungeon,{open:true,risk:'controlled',fee:7,share,layout,finale:{kind,seconds:60,waves:[[1],[2],[1]]}});
 const before=JSON.stringify(d.dungeon),p=dungeonPreview(dungeonSnapshot(d.dungeon));assert.equal(JSON.stringify(d.dungeon),before);
 const admission=admitDungeonRun(d,'Player','preview','human',1000);assert(admission.ok);const owner={combatLoot:JSON.stringify({version:1,island:d})},player={gold:100-7,combatLoot:''};
 const r=settleDungeonRun(owner,player,'preview',true,2000,.99,true,0,kind==='stand'?'stand':kind==='core'?'escaped':undefined);assert(r.ok);
 assert.equal(player.gold-(100-7),p.clearGold+p.bonusGold);assert.equal(JSON.parse(player.combatLoot).bag.scrap,p.scrap+p.bonusScrap);
 assert.equal(islandDevelopment(owner).economy.treasury-200,p.entry-p.operatingCost+p.ownerClearGold+p.bonusOwnerGold);
 assert.equal(p.bonusOptional,kind==='core');
 }
});
test('challenge guide increases with real enemies, risk, level, traps and wave load; stored pieces do not count',()=>{
 const base=dungeonSnapshot(readKingdomDungeon({finale:{kind:'boss',seconds:60}})),easy=dungeonPreview(base);assert.equal(easy.difficulty,'easy');assert.equal(easy.bosses,2);assert.equal(easy.monsters,3);
 const stand=dungeonPreview({...base,layout,finale:{kind:'stand',seconds:60,waves:[[1],[2],[1]]}});assert.equal(stand.difficulty,'dangerous');assert.equal(stand.waves,3);assert.equal(stand.monsters,5);assert.equal(stand.bonusGold,40);assert.equal(stand.bonusScrap,4);
 const deadly=dungeonPreview({...base,risk:'overcharged',level:5,layout:[...layout,{id:3,kind:'saw',x:8,z:240,rotation:0,stored:false}]});assert.equal(deadly.difficulty,'deadly');assert.equal(deadly.traps,1);
 const stored=dungeonPreview({...base,layout:layout.map(p=>({...p,stored:true}))});assert.equal(stored.monsters,easy.monsters);assert.equal(stored.difficulty,easy.difficulty);
});
test('public advert carries the same safe preview as gate terms without exposing layout or kingdom finances',()=>{
 const d=readIslandDevelopment();d.projects=[{id:'dungeon-gate',x:15,z:675,rotation:0,wood:45,stone:35,builtAt:1,placedAt:1}];d.economy.treasury=100;Object.assign(d.dungeon,{open:true,advertise:true,layout,finale:{kind:'stand',seconds:60,waves:[[1],[2],[1]]}});
 const ad=dungeonAdvert('public','Island','Owner',d)!;assert.deepEqual(ad.preview,dungeonPreview(dungeonSnapshot(d.dungeon)));assert(!JSON.stringify(ad.preview).includes('layout'));assert(!('treasury' in ad.preview!));assert.equal(ad.preview!.bonusGold,40);
});
