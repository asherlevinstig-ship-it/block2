import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {stewardAction,stewardTasks} from './kingdom-steward';
import {kingdomDirections,recommendedDirection} from './kingdom-direction';
import {readKingdomSteward} from './kingdom-steward-model';
import {stewardBuildSuggestion} from './steward-build-suggestion';
import {generateIslandResources} from './island-resources';
import {snapshotProfile,restoreProfile} from './profile';

const at=1800000000000;
function village(){
 const d=readIslandDevelopment({hall:{tier:1,wood:30,builtAt:1},kingdom:{homeArrivalAt:1},
  economy:{startedAt:1,treasury:400},steward:{enabled:false,initializedAt:1,reserve:60},
  meals:12,vegetables:20,herbs:12,stone:50});
 d.cottages[0].wood=20;d.cottages[0].builtAt=1;
 d.residents.forEach((w,i)=>{w.present=i===0;w.hunger=w.rest=100;});
 d.projects=[{id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},
  {id:'vegetable-patch',x:-34,z:710,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1}];
 d.resources=generateIslandResources(1);d.resources.timber=30;d.resources.stone=90;
 return {d,h:{x:8,z:704,wood:100,gold:27,health:100,combatLoot:JSON.stringify({version:1,island:d})}};
}

test('players can switch direction through the saved action while keeping their policies, locks and reserve',()=>{
 const {d,h}=village();d.steward.cards=['everyone-has-a-home'];d.steward.locks=['willow'];
 h.combatLoot=JSON.stringify({version:1,island:d});
 for(const choice of kingdomDirections){
  assert(stewardAction(h,{action:'direction',direction:choice.id},at).ok);
  const saved=islandDevelopment(h);
  assert.equal(saved.steward.direction,choice.id);assert.equal(saved.steward.focus,choice.focus);
  assert.equal(saved.steward.enabled,false);assert.equal(saved.steward.reserve,60);
  assert.equal(saved.steward.cards?.[0],'everyone-has-a-home');assert.deepEqual(saved.steward.locks,['willow']);
  assert.equal(saved.economy.treasury,400);assert.equal(h.wood,100);assert.equal(h.gold,27);
 }
 const restored={...h};restoreProfile(restored,snapshotProfile(h));
 assert.equal(islandDevelopment(restored).steward.direction,'industry');
});

test('invalid choices and remote changes are rejected without changing the save',()=>{
 const {h}=village();
 for(const direction of ['unknown',null,{},2]){
  const before=h.combatLoot;assert(!stewardAction(h,{action:'direction',direction},at).ok);assert.equal(h.combatLoot,before);
 }
 h.x=500;const before=h.combatLoot;
 assert(!stewardAction(h,{action:'direction',direction:'trade'},at).ok);assert.equal(h.combatLoot,before);
 assert.equal(readKingdomSteward({direction:'unknown'}).direction,undefined);
});

test('directions suggest different useful unlocked buildings from the same safe kingdom',()=>{
 const {d,h}=village();d.steward.enabled=true;
 const expected={trade:'airship-dock',village:'tavern',industry:'stoneworks'};
 for(const direction of kingdomDirections){
  d.steward.direction=direction.id;
  assert.equal(stewardBuildSuggestion(h,d,at)?.id,expected[direction.id]);
 }
 assert.equal(recommendedDirection(d.resources),'industry');
 d.resources!.fertility=95;assert.equal(recommendedDirection(d.resources),'village');
 d.meals=0;assert.equal(stewardBuildSuggestion(h,d,at),undefined);
});

test('industry changes real gathering priorities while food emergencies stay ahead of every direction',()=>{
 const {d,h}=village();d.steward.enabled=true;h.wood=0;
 const normal=stewardTasks(h,d,at).find(t=>t.job==='wood')!.priority;
 d.steward.direction='industry';
 assert.equal(stewardTasks(h,d,at).find(t=>t.job==='wood')!.priority,normal+6);
 for(const direction of kingdomDirections){
  d.steward.direction=direction.id;d.steward.focus=direction.focus;d.meals=0;d.vegetables=2;
  const task=stewardTasks(h,d,at)[0];
  assert.equal(task.job,'cook');assert(task.priority>=100);
 }
});
