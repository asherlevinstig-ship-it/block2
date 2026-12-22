import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {residentValuesThought,ambientValuesCandidate} from './resident-values';
import {kingdomLifeAction} from './kingdom-life-opportunities';
import {residentLifePlan} from './resident-life';
import {philosophyDecisionBias} from './kingdom-focus-model';
import {worldDayEpoch,worldDayDurationMs} from './day-night';

function world(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.schedulesStartedAt=1;
 for(let i=0;i<3;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{present:true,job:'rest',hunger:100,rest:100,happiness:80});}
 d.decor=[{id:'garden',kind:'garden',x:-15,z:710,rotation:0,placedAt:1}];d.projects=[{id:'blacksmith',x:15,z:675,rotation:0,wood:35,stone:20,builtAt:1,placedAt:1}];
 return d;
}
test('cards change actual available leisure choices, without changing personality or assigning a job',()=>{
 const cases=[['earn-your-place',0,75,100,'garden','workshop'],['our-island-our-future',25,50,100,'workshop','garden'],['no-one-left-behind',50,0,25,'garden','socialise'],['trade-builds-bridges',50,75,0,'socialise','shopping-street']] as const;
 for(const [card,sociability,ambition,curiosity,before,after] of cases){
  const d=world(),p={sociability,ambition,curiosity,generosity:50,caution:50,diligence:75};d.residents[0].personality=p;d.steward.cards=[];
  const at=worldDayEpoch+worldDayDurationMs*.67;assert.equal(residentLifePlan(d,0,at)?.activity,before,card);
  d.steward.cards=[card];const saved=JSON.stringify(d);assert.equal(residentLifePlan(d,0,at)?.activity,after,card);assert.equal(JSON.stringify(d),saved);assert.equal(d.residents[0].job,'rest');
 }
});
test('reading, home workbenches and hosting now receive the correct card preference',()=>{
 const traits={sociability:75,ambition:80,curiosity:100,generosity:70,caution:40,diligence:90};
 assert.equal(kingdomLifeAction('home-reading'),'reading');assert.equal(kingdomLifeAction('home-workbench'),'workbench');assert.equal(kingdomLifeAction('home-hosting'),'community');assert.equal(kingdomLifeAction('bench','Reading at my favourite quiet bench'),'reading');
 assert(philosophyDecisionBias(['knowledge-is-wealth'],traits,kingdomLifeAction('home-reading'))>0);
 assert(philosophyDecisionBias(['earn-your-place'],traits,kingdomLifeAction('home-workbench'))>0);
});
test('support refers to an actual relevant activity, concerns reflect an independent personality',()=>{
 const d=world();d.steward.cards=['earn-your-place'];d.residents[0].personality={sociability:50,ambition:100,curiosity:50,generosity:0,caution:50,diligence:100};
 const craft={activity:'workshop',task:'Curious about the makers and their work',hunger:100,rest:100};
 assert.equal(residentValuesThought(d,'resident','willow',craft)?.sentiment,'support');assert.equal(residentValuesThought(d,'resident','willow',{task:'Taking a quiet walk'}),undefined);
 d.residents[0].personality={sociability:50,ambition:0,curiosity:50,generosity:100,caution:50,diligence:0};
 const saved=JSON.stringify(d),thought=residentValuesThought(d,'resident','willow',{task:'Taking a quiet walk'});
 assert.equal(thought?.sentiment,'concern');assert.match(thought!.text,/relaxing/);assert.equal(JSON.stringify(d),saved);
 assert.equal(residentValuesThought(d,'resident','willow',{task:'Building',working:true,job:'build'}),undefined);
});
test('urgent needs, travel, missing people and unequipped cards suppress cultural bubbles',()=>{
 const d=world();d.steward.cards=['earn-your-place'];d.residents[0].personality={sociability:50,ambition:100,curiosity:50,generosity:0,caution:50,diligence:100};
 const activity={task:'Making things at my workbench',activity:'home-workbench'};
 for(const override of [{hunger:10},{rest:5},{incoming:true},{task:'Waiting for wages'},{task:'Eating a meal'}])assert.equal(residentValuesThought(d,'resident','willow',{...activity,...override}),undefined);
 assert.equal(residentValuesThought(d,'resident','unknown',activity),undefined);d.steward.cards=[];assert.equal(residentValuesThought(d,'resident','willow',activity),undefined);
});
test('household citizens use their own saved personality and the same equipped values',()=>{
 const d=world();d.steward.cards=['trade-builds-bridges'];d.population.citizens=[{id:'shopper',name:'Different neighbour',home:'willow',appearance:0,personality:'sociable',personalityProfile:{sociability:100,ambition:100,curiosity:50,generosity:50,caution:0,diligence:50},joinedAt:1}];
 assert.equal(residentValuesThought(d,'citizen','shopper',{task:'Browsing the tailor street'})?.card,'trade-builds-bridges');
});
test('ambient bubbles are brief, nearby, bounded and stable across input ordering',()=>{
 const people=[{key:'resident:b',distance:5,urgent:false,reaction:{}},{key:'resident:a',distance:10,urgent:false,reaction:{}},{key:'urgent',distance:1,urgent:true,reaction:{}},{key:'far',distance:20,urgent:false,reaction:{}}];
 for(const at of [0,7999,14000,90000,NaN])assert.equal(ambientValuesCandidate(people,at),undefined);
 assert.equal(ambientValuesCandidate(people,9000),'resident:a');assert.equal(ambientValuesCandidate([...people].reverse(),9000),'resident:a');assert.equal(ambientValuesCandidate(people,99000),'resident:b');assert.equal(ambientValuesCandidate([],9000),undefined);
});
