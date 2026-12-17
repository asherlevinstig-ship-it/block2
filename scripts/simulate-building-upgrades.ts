import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {readIslandDevelopment,islandDevelopment} from '../shared/island-development';
import {advanceResidents} from '../shared/resident-jobs';
import {townUpgradeComplete,townUpgradeRecipe} from '../shared/town-upgrades-model';
import {breadworksCapacity} from '../shared/breadworks';
import {citizenHomePlaces} from '../shared/citizen-housing';
const at=1800000000000;
function fixture(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.kingdom={...d.kingdom,startedAt:at-3600000,lastAt:at,nextArrivalAt:at+300000,reputation:90};d.steward.enabled=true;d.steward.initializedAt=at-3600000;d.steward.nextAt=at;d.steward.reserve=80;d.economy.startedAt=at-3600000;d.economy.nextPayAt=at+300000;d.economy.treasury=2000;d.economy.ledger=[{kind:'capital-sale',amount:500,at:at-60000},{kind:'wages',amount:10,at:at-60000}];d.meals=24;d.vegetables=30;d.bread=16;d.flour=8;d.survey.grain=40;d.stone=100;
 for(const [i,w]of d.residents.entries()){w.present=i<3;if(i<3){d.cottages[i].wood=20;d.cottages[i].builtAt=1;}Object.assign(w,{job:i===0?'wood':i===1?'baker':'miller',assignedAt:at-600000,lastAt:at,foodAt:at,hunger:100,rest:100,happiness:90});}
 d.projects=[{id:'vegetable-patch',x:-40,z:701,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1},{id:'airship-dock',x:14,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'kitchen',x:-14,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'mill',x:0,z:675,rotation:0,wood:55,stone:30,builtAt:1,placedAt:1},{id:'bakery',x:29,z:675,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1}];
 d.population.citizens=[{id:'a',name:'A',home:'willow',appearance:0,personality:'quiet',joinedAt:at-600000},{id:'b',name:'B',home:'willow',appearance:1,personality:'curious',joinedAt:at-600000}];d.population.households=1;
 d.visitors.shelves.bakery.stock=0;d.visitors.demand=[420000,240000,60000].map(n=>({at:at-n,store:'bakery' as const,kind:'sale' as const,quantity:3}));return d;
}

const results=[];
for(const scenario of ['community','trade','mill-bottleneck','loss-making']){
 const d=fixture();d.steward.cards=scenario==='community'?['everyone-has-a-home','no-one-left-behind']:['trade-builds-bridges'];if(scenario==='mill-bottleneck')d.flour=2;if(scenario==='loss-making')d.economy.ledger.push({kind:'wages',amount:600,at:at-1000});
 const hero={name:'Upgrade test',x:8,z:704,wood:100,gold:77,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};let first:undefined|{target:string;kind:string;startedAt:number},finished=0,minHunger=100;
 for(let elapsed=30000;elapsed<=1800000;elapsed+=30000){advanceResidents(hero,at+elapsed);const state=islandDevelopment(hero);first??=state.townUpgrades?.[0];if(first&&townUpgradeComplete(state,first.target))finished||=state.townUpgrades!.find(u=>u.target===first!.target)!.completedAt;minHunger=Math.min(minHunger,...state.residents.filter(w=>w.present).map(w=>w.hunger));}
 const end=islandDevelopment(hero),u=first&&end.townUpgrades?.find(u=>u.target===first!.target);assert.equal(hero.gold,77);
 if(scenario!=='loss-making')assert(finished,'The ordinary builders must finish '+scenario);else assert(!first,'Losses must pause upgrades');
 results.push({scenario,first:first?.kind??'none',target:first?.target,commissionedSeconds:first?(first.startedAt-at)/1000:null,completedSeconds:finished?(finished-at)/1000:null,installedTimber:u?.wood??0,installedStone:u?.stone??0,finishingEfforts:u?.work??0,goldCommissioned:first?townUpgradeRecipe(first.kind)!.gold:0,homePlaces:citizenHomePlaces(end,'willow'),flourStorage:breadworksCapacity(end,'flour'),breadStorage:breadworksCapacity(end,'bread'),minHunger,paidWages:end.economy.wagesPaid,arrears:end.residents.reduce((n,w)=>n+w.arrears,0),personalGold:hero.gold});
}
mkdirSync('../../outputs/building-upgrades',{recursive:true});writeFileSync('../../outputs/building-upgrades/results.json',JSON.stringify({minutes:30,setup:'Three employed residents, two household citizens filling one cottage, built food chain, finite stock, 100 timber and 100 stone, 2000 treasury gold, recorded historical trade 500g and wages 10g. Real work and commerce remain active; the loss control adds 600g historical paid wages.',results},null,2));console.log(JSON.stringify(results,null,2));
