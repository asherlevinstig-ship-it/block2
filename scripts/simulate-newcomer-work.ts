import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {readIslandDevelopment,islandDevelopment} from '../shared/island-development';
import {advanceResidents} from '../shared/resident-jobs';
import {worldDayEpoch,worldDayDurationMs} from '../shared/day-night';
import {newcomerWorkNotice} from '../shared/newcomer-work-notice';
const at=worldDayEpoch+worldDayDurationMs*10+600000;
function fixture(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};d.steward.enabled=true;d.steward.initializedAt=at-600000;d.steward.nextAt=at;d.economy.startedAt=at-600000;d.economy.nextPayAt=at+300000;d.economy.treasury=1000;d.meals=30;d.flour=2;d.survey.grain=40;d.stone=100;
 for(const [i,w] of d.residents.entries()){w.present=i<3;if(i<3){d.cottages[i].wood=20;d.cottages[i].builtAt=1;}Object.assign(w,{job:'rest',hunger:100,rest:100,assignedAt:at-600000,lastAt:at,foodAt:at});}
 const w=d.residents[2];w.migration='arriving';w.migrationAt=at-60000;w.jobXP.miller=200;w.citizen={uid:'new-miller',name:'Tess',talent:'miller',origin:'capital',settledAt:at-60000};d.steward.locks=d.residents.slice(0,2).map(w=>w.id);
 d.kingdom.events=[{id:w.id,at:at-60000,kind:'arrival',reason:'Moved into a real cottage'}];
 d.projects=[{id:'mill',x:0,z:675,rotation:0,wood:55,stone:30,builtAt:1,placedAt:1},{id:'bakery',x:25,z:675,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1}];
 return {d,h:{wood:100,combatLoot:''}};
}

const results=[];
for(const scenario of ['trained-miller','urgent-food','no-demand']){
 const {d,h}=fixture();if(scenario==='urgent-food'){d.meals=0;d.bread=0;}if(scenario==='no-demand'){d.bread=32;d.flour=8;d.visitors.shelves.bakery.target=0;d.visitors.shelves.bakery.autoTarget=false;}
 const hero={name:'Work test',x:8,z:704,wood:h.wood,gold:77,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};
 let first='',notice='';
 for(let elapsed=30000;elapsed<=360000;elapsed+=30000){advanceResidents(hero,at+elapsed);const state=islandDevelopment(hero);if(!first&&state.residents[2].job!=='rest'){first=state.residents[2].job;notice=newcomerWorkNotice(state,Math.max(state.residents[2].assignedAt,state.residents[2].migrationAt+68000)+1)?.text??'';}}
 const end=islandDevelopment(hero);assert.equal(hero.gold,77);
 results.push({scenario,firstJob:first||'rest',lastJob:end.residents[2].job,talent:end.residents[2].citizen?.talent,grainUsed:40-end.survey.grain,flour:end.flour,bread:end.bread,paidWages:end.economy.wagesPaid,personalGold:hero.gold,notice});
}
assert.equal(results[0].firstJob,'miller');assert.equal(results[1].firstJob,'baker');assert.equal(results[2].firstJob,'rest');
mkdirSync('../../outputs/newcomer-work',{recursive:true});writeFileSync('../../outputs/newcomer-work/results.json',JSON.stringify({minutes:6,setup:'Three residents, two locked at rest; one newly settled trained Miller, real Mill and Bakery, finite 40 grain and 2 flour. Variants change actual food demand. No personal gold or materials are awarded.',results},null,2));console.log(JSON.stringify(results,null,2));
