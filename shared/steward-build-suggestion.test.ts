import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {stewardBuildSuggestion,stewardBuildCompletion} from './steward-build-suggestion';
import {seedIslandResources} from './island-resource-generation';

const now=1800000000000;
function town(){
 const d=readIslandDevelopment({hall:{tier:1,wood:30,builtAt:1},
  kingdom:{homeArrivalAt:1},economy:{startedAt:1,treasury:200},
  steward:{enabled:true,initializedAt:1},meals:12,vegetables:12});
 d.cottages[0].wood=20;d.cottages[0].builtAt=1;
 d.residents.forEach((w,i)=>w.present=i===0);
 return d;
}

test('food infrastructure comes before an island workshop and reading creates no work or spending',()=>{
 const d=town();d.resources=seedIslandResources(d,101);
 const before=JSON.stringify(d),suggestion=stewardBuildSuggestion({wood:30},d,now);
 assert.equal(suggestion?.id,'kitchen');
 assert.equal(suggestion?.state,'suggested');
 assert.equal(JSON.stringify(d),before);
 d.projects.push({id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1});
 assert.equal(stewardBuildSuggestion({wood:30},d,now)?.id,'vegetable-patch');
});

test('one active blueprint becomes a progress card with the real supply shortage',()=>{
 const d=town();d.projects.push({id:'stoneworks',x:-34,z:688,rotation:0,wood:3,stone:1,builtAt:0,placedAt:now});
 d.stone=0;
 const card=stewardBuildSuggestion({wood:5},d,now)!;
 assert.equal(card.id,'stoneworks');assert.equal(card.state,'building');
 assert.equal(card.reason,'Still needs 12 timber and 9 stone.');
 assert.equal(card.delivered,4);assert.equal(card.total,30);
 d.steward.enabled=false;
 assert.equal(stewardBuildSuggestion({wood:5},d,now)?.reason,'Steward paused.');
});

test('a funded kingdom with occupied homes suggests one unlocked cottage',()=>{
 const d=town();
 d.projects=[{id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},
  {id:'vegetable-patch',x:-34,z:710,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1}];
 d.population.citizens=[{id:'one',name:'Ivo',home:'willow',appearance:0,personality:'quiet',joinedAt:1},
  {id:'two',name:'Cora',home:'willow',appearance:1,personality:'curious',joinedAt:1}];
 d.population.households=1;
 assert.equal(stewardBuildSuggestion({wood:30},d,now)?.id,'cottage:meadow');
 d.economy.treasury=20;
 assert.equal(stewardBuildSuggestion({wood:30},d,now),undefined);
});

test('completion reports require a fully supplied saved building and its actual completion time',()=>{
 const d=town();d.projects=[{id:'stoneworks',x:-34,z:688,rotation:0,wood:20,stone:9,builtAt:0,placedAt:now}];
 d.cottages[0].builtAt=0;
 assert.equal(stewardBuildCompletion(d,now),undefined);
 Object.assign(d.projects[0],{stone:10,builtAt:now+1000});
 assert.equal(stewardBuildCompletion(d,now),undefined);
 assert.match(stewardBuildCompletion(d,now+1000)!.benefit,/3 stone instead of 2/);
 d.cottages[0].builtAt=now+2000;
 assert.equal(stewardBuildCompletion(d,now+2000)?.id,'cottage:willow');
});
