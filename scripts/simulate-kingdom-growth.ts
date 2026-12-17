import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {readIslandDevelopment,cottageBuilt,islandDevelopment} from '../shared/island-development';
import {advanceResidents} from '../shared/resident-jobs';
import {kingdomExpansion} from '../shared/kingdom-expansion';
const at=1800000000000;
function fixture(){
 const d=readIslandDevelopment();d.worldSlot=0;d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};
 d.kingdom={...d.kingdom,startedAt:at-3600000,lastAt:at,nextArrivalAt:at+300000,reputation:90};
 d.steward={...d.steward,enabled:true,initializedAt:at-3600000,nextAt:at,reserve:80,enterprise:{enabled:true,startedAt:at-3600000,kind:'hearthcraft',nextAt:at,work:0,status:'',crafted:0,listed:0}};
 d.economy.startedAt=at-3600000;d.economy.nextPayAt=at+300000;d.economy.treasury=2000;
 d.economy.ledger=[{kind:'capital-sale',at:at-60000,amount:100},{kind:'wages',at:at-60000,amount:10}];
 d.meals=24;d.vegetables=30;d.bread=16;d.stone=100;
 for(const [i,w] of d.residents.entries())if(i<3){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(w,{present:true,job:i===0?'wood':'rest',assignedAt:at-600000,lastAt:at,foodAt:at,hunger:100,rest:100,happiness:90});}else w.present=false;
 d.projects=[{id:'vegetable-patch',x:-40,z:701,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1},{id:'airship-dock',x:14,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'kitchen',x:-14,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1}];
 return d;
}

const results=[];
for(const scenario of ['community','defence','deposit-then-trade','loss-making']){
 const d=fixture();d.steward.cards=scenario==='defence'?[null,null,'strength-protects']:['everyone-has-a-home'];
 if(scenario==='deposit-then-trade')d.economy.ledger=[{kind:'deposit',amount:100,at:at-60000},{kind:'wages',amount:10,at:at-60000}];
 if(scenario==='loss-making')d.economy.ledger=[{kind:'capital-sale',amount:100,at:at-60000},{kind:'wages',amount:1000,at:at-60000}];
 const hero={name:'Growth test',x:8,z:704,wood:0,gold:77,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};
 const initial=kingdomExpansion(d,at),timeline=[];let blueprint=false,road=false,built=false,arrival=false;
 for(let elapsed=30000;elapsed<=1200000;elapsed+=30000){
  advanceResidents(hero,at+elapsed);const state=islandDevelopment(hero),home=state.cottages[3];
  for(const [key,value] of [['blueprint',!!home.layout],['road',!!state.constructionRoads?.tasks.some(t=>t.id==='cottage:brook'&&t.state==='done')],['built',cottageBuilt(home)],['arrival',state.residents[3].present]] as const){
   const previous={blueprint,road,built,arrival}[key];if(value&&!previous){timeline.push({seconds:elapsed/1000,event:key});if(key==='blueprint')blueprint=true;if(key==='road')road=true;if(key==='built')built=true;if(key==='arrival')arrival=true;}
  }
 }
 const end=islandDevelopment(hero);assert.equal(hero.gold,77);
 results.push({scenario,initial:initial.reason||'Ready',timeline,homes:end.cottages.filter(cottageBuilt).length,residents:end.residents.filter(w=>w.present).length,guardPost:!!end.projects.find(p=>p.id==='guard-post'),materialsGranted:0,timber:hero.wood,treasury:end.economy.treasury,wagesPaid:end.economy.wagesPaid,arrears:end.residents.reduce((n,w)=>n+w.arrears,0),personalGold:hero.gold});
}
mkdirSync('../../outputs/village-growth',{recursive:true});writeFileSync('../../outputs/village-growth/results.json',JSON.stringify({minutes:20,setup:'Three established residents; recent recorded sale 100g and wages 10g, 2000g treasury, zero timber, finite food. Deposit-then-trade replaces the historical sale with a deposit; it may expand after ordinary trade earns income. Loss-making starts with 100g recorded trade and 1000g paid wages and must recover before expansion. Ordinary work, trade and migration remain active.',results},null,2));console.log(JSON.stringify(results,null,2));
