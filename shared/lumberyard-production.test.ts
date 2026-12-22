import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {advanceResidents,residentCycle} from './resident-jobs';
import {generateIslandResources} from './island-resources';
import {readLumberyardProduction,recordLumberyardHarvest} from './lumberyard-production';

const start=1000000;
function town(yard:boolean,quality=50,stock=0){
 const d=readIslandDevelopment({hall:{wood:30,builtAt:1},cottages:[{id:'willow',wood:20,builtAt:1}]});
 d.resources=generateIslandResources(1);d.resources.timber=quality;
 const w=d.residents[0];w.job='wood';w.assignedAt=w.lastAt=start;
 w.timberBonus=.27;w.jobXP.wood=210;w.tools=1;
 w.goods.blacksmith=1;
 if(yard)d.projects=[{id:'lumberyard',x:-34,z:688,rotation:0,wood:20,stone:8,builtAt:start,placedAt:start}];
 return {x:8,z:704,health:100,rideMode:'off',castAt:0,woodcutTree:'',wood:stock,combatLoot:JSON.stringify({version:1,island:d})};
}

test('recorded gain matches real paired harvests across island yields, fractional bonuses and save reloads',()=>{
 for(const quality of [10,40,60,80,95,99]){
  const boosted=town(true,quality),ordinary=town(false,quality);
  for(let step=1;step<=12;step++){
   const at=start+step*residentCycle;
   advanceResidents(boosted,at);advanceResidents(ordinary,at);
   boosted.combatLoot=JSON.stringify({version:1,island:readIslandDevelopment(islandDevelopment(boosted))});
  }
  const stats=islandDevelopment(boosted).lumberyardProduction!;
  assert(stats.harvests>0);
  assert.equal(stats.extra,boosted.wood-ordinary.wood,'quality '+quality);
  assert.equal(stats.timber,boosted.wood);
  const saved=boosted.combatLoot;
  assert(!advanceResidents(boosted,start+12*residentCycle));
  assert.equal(boosted.combatLoot,saved);
 }
});

test('full storage records no invented timber and partial room only counts the actual gain',()=>{
 for(const room of [0,1,10]){
  const boosted=town(true,50,4294967295-room),ordinary=town(false,50,4294967295-room);
  advanceResidents(boosted,start+residentCycle);advanceResidents(ordinary,start+residentCycle);
  const stats=islandDevelopment(boosted).lumberyardProduction!;
  assert.equal(stats.timber,Math.min(room,boosted.wood-(4294967295-room)));
  assert.equal(stats.extra,boosted.wood-ordinary.wood);
 }
});

test('unbuilt Lumberyards and malformed records cannot manufacture a production history',()=>{
 const h=town(false),d=islandDevelopment(h);
 assert.equal(recordLumberyardHarvest(d,0,start,8,6,1,0,100),0);
 assert.equal(d.lumberyardProduction,undefined);
 assert.equal(readLumberyardProduction({since:-1,timber:100,extra:100}),undefined);
 const parsed=readLumberyardProduction({since:start,harvests:2,timber:8,extra:90,baseline:{willow:{worker:'one',credit:Infinity},intruder:{worker:'two',credit:.2}}})!;
 assert.equal(parsed.extra,8);assert.deepEqual(parsed.baseline,{});
});
