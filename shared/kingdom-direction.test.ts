import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {stewardAction,stewardTasks} from './kingdom-steward';
import {kingdomDirections,recommendedDirection,directionFromCards,cardWorkBias} from './kingdom-direction';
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

test('equipped cards set the project direction while preserving locks, reserves and paused help',()=>{
 const {d,h}=village();d.steward.locks=['willow'];
 h.combatLoot=JSON.stringify({version:1,island:d});
 for(const choice of kingdomDirections){
  assert(stewardAction(h,{action:'focus-cards',cards:[choice.policies[0]]},at).ok);
  const saved=islandDevelopment(h);
  assert.equal(saved.steward.direction,choice.id);assert.equal(saved.steward.focus,choice.focus);
  assert.equal(saved.steward.enabled,false);assert.equal(saved.steward.reserve,60);
  assert(saved.steward.cards?.includes(choice.policies[0]));assert.deepEqual(saved.steward.locks,['willow']);
  assert.equal(saved.economy.treasury,400);assert.equal(h.wood,100);assert.equal(h.gold,27);
 }
 const restored={...h};restoreProfile(restored,snapshotProfile(h));
 assert.equal(islandDevelopment(restored).steward.direction,'industry');
});

test('invalid choices and remote changes are rejected without changing the save',()=>{
 const {h}=village();
 for(const direction of ['trade','unknown',null,{},2]){
  const before=h.combatLoot;assert(!stewardAction(h,{action:'direction',direction},at).ok);assert.equal(h.combatLoot,before);
 }
 h.x=500;const before=h.combatLoot;
 assert(!stewardAction(h,{action:'direction',direction:'trade'},at).ok);assert.equal(h.combatLoot,before);
 assert.equal(readKingdomSteward({direction:'unknown'}).direction,undefined);
});

test('directions suggest different useful unlocked buildings from the same safe kingdom',()=>{
 const {d,h}=village();d.steward.enabled=true;
 const expected={military:'guard-post',trade:'airship-dock',village:'tavern',industry:'stoneworks'};
 for(const direction of kingdomDirections){
  d.steward.cards=[direction.policies[0]];
  assert.equal(stewardBuildSuggestion(h,d,at)?.id,expected[direction.id]);
 }
 assert.equal(recommendedDirection(d.resources),'industry');
 d.resources!.fertility=95;assert.equal(recommendedDirection(d.resources),'village');
 d.meals=0;assert.equal(stewardBuildSuggestion(h,d,at),undefined);
});

test('every card keeps its own work preferences and food emergencies remain first',()=>{
 const {d,h}=village();d.steward.enabled=true;
 assert(cardWorkBias(['strength-protects'],'smith')>0);
 assert(cardWorkBias(['knowledge-is-wealth'],'teacher')>0);
 assert(cardWorkBias(['our-island-our-future'],'wood')<0);
 for(const choice of kingdomDirections){d.steward.cards=[choice.policies[0]];d.meals=0;d.vegetables=2;const task=stewardTasks(h,d,at)[0];assert.equal(task.job,'cook');assert(task.priority>=100);}
});

test('legacy independent choices cannot override equipped cards, and unrelated values retain their actual purpose',()=>{
 assert.equal(readKingdomSteward({direction:'industry',cards:['trade-builds-bridges']}).direction,'trade');
 assert.equal(readKingdomSteward({direction:'industry'}).direction,undefined);
 for(const id of ['knowledge-is-wealth','fortune-favours-bold','our-island-our-future'] as const)assert.equal(directionFromCards([id]),undefined);
 assert.equal(directionFromCards(['strength-protects']),'military');
 assert.equal(directionFromCards(['everyone-has-a-home','trade-builds-bridges','no-one-left-behind']),'village');
});

test('changing or removing cards updates future projects without cancelling a placed building',()=>{
 const {d,h}=village();d.steward.cards=[null,'earn-your-place'];
 d.projects.push({id:'lumberyard',x:-30,z:690,rotation:0,wood:5,stone:2,builtAt:0,placedAt:at});
 h.combatLoot=JSON.stringify({version:1,island:d});
 assert(stewardAction(h,{action:'focus-cards',cards:['everyone-has-a-home']},at+1).ok);
 const changed=islandDevelopment(h);assert.equal(changed.steward.direction,'village');assert.notEqual(changed.steward.directionProject?.target,'lumberyard');
 assert.equal(changed.projects.find(p=>p.id==='lumberyard')!.wood,5);assert.equal(changed.projects.find(p=>p.id==='lumberyard')!.stone,2);
 assert(stewardAction(h,{action:'focus-cards',cards:[]},at+2).ok);
 const cleared=islandDevelopment(h);assert.equal(cleared.steward.direction,undefined);assert.equal(cleared.steward.directionProject,undefined);assert.equal(cleared.steward.focus,'balanced');assert(cleared.projects.some(p=>p.id==='lumberyard'));
});
