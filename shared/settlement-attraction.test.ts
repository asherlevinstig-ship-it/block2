import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {advanceHouseholds} from './kingdom-population';
import {settlerDecision,readHouseholdVisit,settlerAirship,settlerStage} from './household-settlement';
import {settlementAttractionOptions,settlementAttractionView,chooseSettlementAttraction,settlementAttractionFit} from './settlement-attraction';
import {settlerArrivalReason,readSettlerArrival} from './settler-personality-model';
import {advanceCitizenWorkforce} from './citizen-workforce';
import {worldDayEpoch,worldDayDurationMs} from './day-night';
import {seededNpcPersonality} from './npc-decisions';

const at=worldDayEpoch+worldDayDurationMs*10+600000;
function town(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};
 d.kingdom.startedAt=d.kingdom.lastAt=at;d.kingdom.reputation=90;
 for(let i=0;i<3;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{present:true,job:'rest',happiness:85,hunger:100,rest:100,foodAt:at,lastAt:at,migration:''});}
 d.projects=[{id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'tavern',x:0,z:720,rotation:0,wood:35,stone:15,builtAt:1,placedAt:1},{id:'lumberyard',x:-9,z:675,rotation:0,wood:20,stone:8,builtAt:1,placedAt:1},{id:'airship-dock',x:30,z:725,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1}];
 d.meals=100;d.vegetables=30;d.population.startedAt=d.population.lastAt=at;d.population.happiness=85;
 d.economy.startedAt=at;d.economy.treasury=1000;d.steward.enabled=true;d.steward.initializedAt=at;
 d.population.workforce={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};
 return d;
}
function trade(){const d=town();d.steward.cards=['trade-builds-bridges'];d.visitors.shelves.kitchen.stock=4;d.visitors.receipts=[{at,name:'Paying visitor',store:'kitchen',outcome:'bought',gold:4}];return d;}
function safety(){const d=town();d.steward.cards=['strength-protects'];d.projects.push({id:'guard-post',x:-35,z:710,rotation:0,wood:35,stone:25,builtAt:1,placedAt:1});Object.assign(d.residents[0],{job:'guard',guard:{health:120,hurtAt:0,recoverAt:0}});return d;}

test('cards alone, lifetime sales, empty shelves and unfunded wages do not advertise a trade opportunity',()=>{
 const d=town();d.steward.cards=['trade-builds-bridges'];d.visitors.sales=1000;assert.deepEqual(settlementAttractionOptions(d,at),[]);
 const t=trade();assert.deepEqual(settlementAttractionOptions(t,at),['trade']);
 t.visitors.shelves.kitchen.stock=0;assert.deepEqual(settlementAttractionOptions(t,at),[]);
 t.visitors.shelves.kitchen.stock=4;t.economy.treasury=0;assert.deepEqual(settlementAttractionOptions(t,at),[]);
 t.economy.treasury=1000;t.population.workforce!.enabled=false;assert.deepEqual(settlementAttractionOptions(t,at),[]);t.population.workforce!.enabled=true;
 t.economy.treasury=1000;t.visitors.receipts[0].at=at-1200001;assert.deepEqual(settlementAttractionOptions(t,at),[]);
 t.visitors.receipts[0].at=at+1;assert.deepEqual(settlementAttractionOptions(t,at),[]);
});
test('protected families require a real, healthy, paid and on-duty equipped watch',()=>{
 const d=safety();assert.deepEqual(settlementAttractionOptions(d,at),['safety']);
 d.residents[0].missedPaydays=2;assert.deepEqual(settlementAttractionOptions(d,at),[]);
 d.residents[0].missedPaydays=0;d.residents[0].guard=undefined;assert.deepEqual(settlementAttractionOptions(d,at),[]);
 d.residents[0].guard={health:120,hurtAt:0,recoverAt:0};d.schedulesStartedAt=at-1;d.residents[0].shift='night';assert.deepEqual(settlementAttractionOptions(d,at),[]);
 d.residents[0].shift='day';assert.deepEqual(settlementAttractionOptions(d,at),['safety']);
});
test('welcoming households require happy neighbours and actual social contact rather than an empty venue',()=>{
 const d=town();d.steward.cards=['everyone-has-a-home'];assert.deepEqual(settlementAttractionOptions(d,at),[]);
 d.visitors.receipts=[{at,name:'Neighbour',store:'tavern',outcome:'bought',gold:2}];assert.deepEqual(settlementAttractionOptions(d,at),['community']);
 d.residents.forEach(w=>w.happiness=30);assert.deepEqual(settlementAttractionOptions(d,at),[]);
});
test('a service lost during the tour is checked before anyone settles and cannot award population',()=>{
 const d=safety();advanceHouseholds(d,at+300000);const v=d.population.visit!;assert.equal(v.attraction,'safety');
 d.residents[0].guard=undefined;advanceHouseholds(d,v.decideAt);assert.equal(v.outcome,'declined');assert.equal(d.population.citizens?.length??0,0);
 assert.match(v.reason,/services/);assert.equal(settlementAttractionView(d,v.decideAt),undefined);
});
test('a trading household arrives visibly, preserves its reason and personality, unpacks, then earns through automatic work',()=>{
 const d=trade(),wood={wood:0,x:8,z:704};advanceHouseholds(d,at+300000);const v=d.population.visit!,profiles=structuredClone(v.personalities);
 assert.equal(v.attraction,'trade');assert.equal(v.outcome,'visiting');assert(settlerAirship(v,v.startAt+5000));assert.equal(settlerStage(d,v,v.startAt+5000)?.visible,false);
 assert.equal(readHouseholdVisit(v)?.attraction,'trade');advanceHouseholds(d,v.decideAt);assert.equal(v.outcome,'accepted',v.reason);
 const citizens=d.population.citizens!;assert.equal(citizens.length,2);assert.deepEqual(citizens.map(c=>c.personalityProfile),profiles);
 assert(citizens.every(c=>c.arrival?.evidence==='trade'));assert.match(settlerArrivalReason(citizens[0].arrival!),/paying customers/);
 advanceCitizenWorkforce(wood,d,v.decideAt+30000);assert(citizens.every(c=>!c.work?.task));assert.equal(wood.wood,0);
 advanceCitizenWorkforce(wood,d,v.endAt);assert(citizens.some(c=>c.work?.task?.job==='wood'));assert(citizens.every(c=>!c.work?.manual));
 assert(settlementAttractionView(d,v.endAt)!.jobs.length>0);
 advanceCitizenWorkforce(wood,d,v.endAt+120000);assert(wood.wood>0);assert(citizens.some(c=>(c.work?.completed??0)>0));assert(d.economy.wagesPaid>0);
 const saved=readIslandDevelopment(d);assert.equal(saved.population.visit?.attraction,'trade');assert.equal(saved.population.citizens![0].arrival?.evidence,'trade');
 const count=saved.population.citizens!.length;advanceHouseholds(saved,v.decideAt);assert.equal(saved.population.citizens!.length,count);
});
test('ordinary settlement gates still reject missing food and occupied homes despite attraction',()=>{
 const d=trade();advanceHouseholds(d,at+300000);const v=d.population.visit!;d.meals=0;d.bread=0;assert(!settlerDecision(d,v.home,v.decideAt,v).ok);
 assert.equal(readHouseholdVisit({...v,attraction:'fake'})?.attraction,undefined);assert.equal(readSettlerArrival({at,kingdom:'X',evidence:'fake'}),undefined);
});
test('attraction and saved outcomes agree across incremental and offline population clocks',()=>{
 const a=trade(),b=structuredClone(a);for(let i=1;i<=16;i++)advanceHouseholds(a,at+i*30000);advanceHouseholds(b,at+480000);
 assert.deepEqual(a.population,b.population);assert.equal(a.economy.treasury,b.economy.treasury);
 const p={...seededNpcPersonality('cautious'),caution:95};assert.equal(chooseSettlementAttraction(safety(),at,p),'safety');
});

function craft(){const d=town();d.steward.cards=['earn-your-place'];d.residents[0].craftCareer={carpenter:{made:1,proofs:1,lastWindow:Math.floor(at/300000),lastAt:at,lastGood:'bench'}};return d;}
function adventure(){const d=town();d.steward.cards=['fortune-favours-bold'];d.projects.push({id:'adventurers-guild',x:-32,z:720,rotation:0,wood:100,stone:100,builtAt:1,placedAt:1});d.adventurersGuild={sequence:1,members:['old-volunteer'],history:[],scrap:0,discoveries:[],lastReport:{id:'return:1',at,destination:'Ironreach',kind:'loot',success:true,members:[{name:'Scout',xp:4,recoveryUntil:0}],cargo:{gold:0,scrap:0,leather:0,sabre:0,wood:0,stone:0,iron:12}}};return d;}
test('craft and adventure need matching cards and recent completed activity, not empty buildings',()=>{for(const make of [craft,adventure]){const d=make(),kind=make===craft?'craft':'adventure';assert(settlementAttractionOptions(d,at).includes(kind));assert(!settlementAttractionOptions(d,at+1200001).includes(kind));assert(!settlementAttractionOptions(d,at-1).includes(kind));d.steward.cards=[];assert(!settlementAttractionOptions(d,at).includes(kind));d.steward.cards=[kind==='craft'?'earn-your-place':'fortune-favours-bold'];d.economy.treasury=0;assert(!settlementAttractionOptions(d,at).includes(kind));}const d=adventure();d.adventurersGuild!.lastReport!.success=false;assert(!settlementAttractionOptions(d,at).includes('adventure'));});
test('new household types keep personalities, settle normally, take paid jobs and never gain automatic Guild powers',()=>{for(const make of [craft,adventure]){const d=make(),kind=make===craft?'craft':'adventure',members=[...(d.adventurersGuild?.members??[])];advanceHouseholds(d,at+300000);const v=d.population.visit!;assert.equal(v.attraction,kind);const traits=structuredClone(v.personalities);advanceHouseholds(d,v.decideAt);assert.equal(v.outcome,'accepted',v.reason);const people=d.population.citizens!;assert.equal(people.length,2);assert.deepEqual(people.map(c=>c.personalityProfile),traits);assert(people.every(c=>c.arrival?.evidence===kind));const saved=readIslandDevelopment(d);assert.equal(saved.population.visit!.attraction,kind);assert.equal(saved.population.citizens![0].arrival!.evidence,kind);advanceCitizenWorkforce({wood:0,x:8,z:704},d,v.endAt+120000);assert(people.some(c=>(c.work?.completed??0)>0));assert(people.every(c=>!c.work?.manual&&!c.life?.adventurer));assert.deepEqual(d.adventurersGuild?.members??[],members);const view=settlementAttractionView(d,v.endAt)!;assert(view.household&&view.contribution);const count=people.length;advanceHouseholds(d,v.decideAt);assert.equal(d.population.citizens!.length,count);}});
test('new reasons do not bypass services lost during inspection or create fake attraction records',()=>{for(const make of [craft,adventure]){const d=make();advanceHouseholds(d,at+300000);const v=d.population.visit!;d.steward.enabled=false;advanceHouseholds(d,v.decideAt);assert.equal(v.outcome,'declined');assert.equal(d.population.citizens?.length??0,0);}assert.equal(readSettlerArrival({evidence:'legendary',at,kingdom:'X'}),undefined);});

test('craft and adventure preferences follow existing traits without rewriting the applicant',()=>{const careful={...seededNpcPersonality('candidate'),diligence:95,curiosity:70,ambition:30,caution:95},bold={...careful,diligence:20,curiosity:95,ambition:95,caution:5};const before=JSON.stringify([careful,bold]);assert(settlementAttractionFit('craft',careful)>settlementAttractionFit('craft',bold));assert(settlementAttractionFit('adventure',bold)>settlementAttractionFit('adventure',careful));assert.equal(JSON.stringify([careful,bold]),before);});
