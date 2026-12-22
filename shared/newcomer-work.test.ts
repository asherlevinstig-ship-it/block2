import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {advanceSteward} from './kingdom-steward';
import {matchNewcomerVacancies} from './resident-work-match';
import {newcomerWorkNotice} from './newcomer-work-notice';
import {householdNotice} from './household-notice';
import {readCitizenWork} from './citizen-workforce-model';
import {advanceCitizenWorkforce} from './citizen-workforce';
import {worldDayEpoch,worldDayDurationMs} from './day-night';

const at=worldDayEpoch+worldDayDurationMs*10+600000;
function fixture(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};d.steward.enabled=true;d.steward.initializedAt=at-600000;d.steward.nextAt=at;d.economy.startedAt=at-600000;d.economy.nextPayAt=at+300000;d.economy.treasury=1000;d.meals=30;d.flour=2;d.survey.grain=40;d.stone=100;
 for(const [i,w] of d.residents.entries()){w.present=i<3;if(i<3){d.cottages[i].wood=20;d.cottages[i].builtAt=1;}Object.assign(w,{job:'rest',hunger:100,rest:100,assignedAt:at-600000,lastAt:at,foodAt:at});}
 const w=d.residents[2];w.migration='arriving';w.migrationAt=at-60000;w.jobXP.miller=200;w.citizen={uid:'new-miller',name:'Tess',talent:'miller',origin:'capital',settledAt:at-60000};d.steward.locks=d.residents.slice(0,2).map(w=>w.id);
 d.kingdom.events=[{id:w.id,at:at-60000,kind:'arrival',reason:'Moved into a real cottage'}];
 d.projects=[{id:'mill',x:0,z:675,rotation:0,wood:55,stone:30,builtAt:1,placedAt:1},{id:'bakery',x:25,z:675,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1}];
 return {d,h:{wood:100,combatLoot:''}};
}
test('a skilled new Miller takes a supplied Mill vacancy ahead of a slightly higher baking task',()=>{
 const {d,h}=fixture();advanceSteward(h,d,at);assert.equal(d.residents[2].job,'miller');assert.equal(d.residents[2].citizen?.talent,'miller');assert(!d.steward.locks.includes(d.residents[2].id));
 assert.equal(newcomerWorkNotice(d,at),undefined);const notice=newcomerWorkNotice(d,at+8000)!;assert.match(notice.text,/Tess joined the Mill.*Bakery needs flour/);assert.equal(householdNotice(d,at)!.id.split(':')[0],'growth');assert.equal(householdNotice(d,at+8000)!.id.split(':')[0],'new-job');assert.equal(newcomerWorkNotice(d,at+16000),undefined);
 const restored=readIslandDevelopment(d);assert.deepEqual(newcomerWorkNotice(restored,at+8000),notice);
});

test('a food shortage assigns the newcomer to available baking ahead of their milling talent',()=>{
 const {d,h}=fixture();d.meals=0;d.bread=0;
 advanceSteward(h,d,at);
 assert.equal(d.residents[2].job,'baker');
 assert.equal(d.residents[2].citizen?.talent,'miller');
 assert.equal(d.flour,2);
});

test('a full flour reserve leaves baking as the useful supplied job',()=>{
 const {d,h}=fixture();d.flour=8;
 advanceSteward(h,d,at);
 assert.equal(d.residents[2].job,'baker');
});
test('emergency priorities always outrank a newcomer preference, and no new vacancy is invented',()=>{
 const {d}=fixture(),tasks=[{job:'miller' as const,priority:72},{job:'cook' as const,priority:110},{job:'build' as const,priority:102}];
 const before=JSON.stringify(d);assert.deepEqual(matchNewcomerVacancies(tasks,d,[2],at).map(t=>t.job),['cook','build','miller']);assert.equal(JSON.stringify(d),before);assert.deepEqual(matchNewcomerVacancies([],d,[2],at),[]);
});
test('an unpacking, manually locked or exhausted newcomer is not forced into work',()=>{
 for(const kind of ['unpacking','locked','exhausted','funding']){const {d,h}=fixture();if(kind==='unpacking')d.residents[2].migrationAt=at-1000;if(kind==='locked')d.steward.locks.push(d.residents[2].id);if(kind==='exhausted')d.residents[2].rest=5;if(kind==='funding')d.economy.treasury=d.steward.reserve;
 advanceSteward(h,d,at);assert.equal(d.residents[2].job,'rest',kind);assert.equal(newcomerWorkNotice(d,at+8000),undefined);
 }
});
test('old assignments, changed jobs and disabled automation cannot replay a welcome-to-work notice',()=>{
 const {d,h}=fixture();advanceSteward(h,d,at);assert.equal(newcomerWorkNotice(d,at-1),undefined);assert.equal(newcomerWorkNotice(d,at+3600000),undefined);d.residents[2].job='rest';assert.equal(newcomerWorkNotice(d,at+8000),undefined);d.steward.enabled=false;assert.equal(newcomerWorkNotice(d,at+8000),undefined);
});
test('citizen first-job history survives saves but rejects malformed jobs or timestamps',()=>{
 const base={job:'miller',lastAt:at,savings:0,xp:0,completed:0,status:'Working',firstAssignment:{at,job:'miller'}};
 assert.deepEqual(readCitizenWork(base)?.firstAssignment,{at,job:'miller'});assert.equal(readCitizenWork({...base,firstAssignment:{at:-1,job:'miller'}})?.firstAssignment,undefined);assert.equal(readCitizenWork({...base,firstAssignment:{at,job:'rest'}})?.firstAssignment,undefined);
});
test('a penniless household citizen rests when stores are full instead of chopping for wages alone',()=>{
 const {d}=fixture();d.population.workforce={enabled:true,startedAt:at-30000,lastAt:at-30000,paid:0,completed:0};d.meals=12;d.vegetables=30;d.bread=32;d.flour=8;d.visitors.shelves.bakery.target=0;d.visitors.shelves.bakery.autoTarget=false;
 d.population.citizens=[{id:'new-worker',name:'Iris',home:'willow',appearance:0,personality:'industrious',joinedAt:at-120000}];
 const h={wood:100,x:8,z:704};advanceCitizenWorkforce(h,d,at);assert.equal(d.population.citizens[0].work?.job,'rest');assert.equal(d.population.citizens[0].work?.savings,0);assert.equal(d.population.citizens[0].work?.firstAssignment,undefined);assert.equal(h.wood,100);
 h.wood=0;advanceCitizenWorkforce(h,d,at+30000);const c=d.population.citizens[0];assert.equal(c.work?.task?.job,'wood');assert.deepEqual(c.work?.firstAssignment,{job:'wood',at:at+30000});assert.match(newcomerWorkNotice(d,at+30001)!.text,/Iris joined timber gathering/);
 advanceCitizenWorkforce(h,d,at+150000);assert(h.wood>0);assert.equal(c.work?.savings,1);assert.equal(d.economy.wagesPaid,1);assert.equal(newcomerWorkNotice(d,at+150000),undefined);
});
