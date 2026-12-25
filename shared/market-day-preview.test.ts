import test from 'node:test';
import assert from 'node:assert/strict';
import {retryTestMarketDay,prepareTestTailorMarket} from '../server/test-market-day-preview';
import {readIslandDevelopment} from './island-development';
import {readCombatLoot} from './combat-loot';
import {snapshotProfile} from './profile';
test('requested cancelled-fair retry changes only the two scheduling clocks',()=>{
 const at=1800000000000,d=readIslandDevelopment();d.visitors.marketDay={nextAt:at+1200000,sequence:1,last:{id:1,at:at-60000,arrivals:0,served:0,sales:0,gold:0,treasury:0,wanted:{},cancelled:true}};
 const p=snapshotProfile({gold:100,wood:30,combatLoot:JSON.stringify({version:1,island:d})}),before=readCombatLoot(String(p.combatLoot)),r=retryTestMarketDay(p,at),after=readCombatLoot(String(r.profile.combatLoot));
 assert.equal(r.added.length,1);assert.equal(after.island!.visitors.marketDay!.nextAt,at);assert.equal(after.island!.visitors.nextWaveAt,at+15000);
 after.island!.visitors.marketDay!.nextAt=before.island!.visitors.marketDay!.nextAt;after.island!.visitors.nextWaveAt=before.island!.visitors.nextWaveAt;assert.deepEqual(after,before);assert.equal(r.profile.gold,p.gold);assert.equal(r.profile.wood,p.wood);
 assert.equal(retryTestMarketDay(r.profile,at).profile,r.profile);
 delete d.visitors.marketDay!.last!.cancelled;p.combatLoot=JSON.stringify({version:1,island:d});assert.equal(retryTestMarketDay(p,at).profile,p);
});
test('Tailor rehearsal changes only Test scheduling and requires the missed-demand report',()=>{
 const at=1800000000000,d=readIslandDevelopment();d.visitors.marketDay={nextAt:at+1200000,sequence:2,last:{id:2,at:at-60000,arrivals:11,served:11,sales:11,gold:60,treasury:60,wanted:{tailor:2}}};
 const p=snapshotProfile({gold:100,wood:30,combatLoot:JSON.stringify({version:1,island:d})}),before=readCombatLoot(String(p.combatLoot)),r=prepareTestTailorMarket(p,at),after=readCombatLoot(String(r.profile.combatLoot));
 assert.equal(r.added.length,1);assert.equal(after.island!.visitors.marketDay!.nextAt,at);assert.equal(after.island!.visitors.nextWaveAt,at+15000);
 after.island!.visitors.marketDay!.nextAt=before.island!.visitors.marketDay!.nextAt;after.island!.visitors.nextWaveAt=before.island!.visitors.nextWaveAt;assert.deepEqual(after,before);assert.equal(r.profile.gold,p.gold);assert.equal(r.profile.wood,p.wood);
 assert.equal(prepareTestTailorMarket(r.profile,at).profile,r.profile);
});
