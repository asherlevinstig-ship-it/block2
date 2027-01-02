import {generateIslandResources} from '../shared/island-resources';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {quarryFixture} from './quarry-battle-fixture';
import {resourceAt as at,editResource,resourceRoutes,resourceHall} from './frontier-resource-fixture';
import {islandDevelopment} from '../shared/island-development';
import {islandBuildingTypes,hasIslandBuilding} from '../shared/island-planning';
import {advanceResidents} from '../shared/resident-jobs';
import {advanceMiningOutposts} from '../shared/mining-outpost';
import {commissionTownUpgrade} from '../shared/town-upgrades';
import {quarryGrowthView} from '../shared/quarry-growth';
import {snapshotProfile,restoreProfile} from '../shared/profile';

export async function checkQuarryGrowth(){
 const x=await quarryFixture();const save=async(_rows:[string,any][])=>{};
 // Finite, established QA kingdom with an already approved Mill upgrade. No live profiles or manual jobs.
 editResource(x.challenger,d=>{
  d.steward.cards=[null,null,null,null,'earn-your-place',null];d.steward.locks=[];d.steward.reserve=20;d.steward.nextAt=at;
  for(const id of ['mill','lumberyard','stoneworks','blacksmith','vegetable-patch'] as const)if(!d.projects.some(p=>p.id===id)){const t=islandBuildingTypes.find(t=>t.id===id)!;d.projects.push({id,x:-42+d.projects.length*7%80,z:662,rotation:0,wood:t.wood,stone:t.stone,builtAt:1,placedAt:1});}
  for(let i=2;i<6;i++){const w=d.residents[i];w.present=true;w.job='rest';w.hunger=w.rest=100;w.assignedAt=w.lastAt=w.foodAt=at;d.cottages[i].wood=20;d.cottages[i].builtAt=1;}
  d.resources=generateIslandResources(53);d.survey.found=['soil'];d.economy.treasury=2000;d.economy.nextPayAt=at+300000;d.stone=0;d.steward.miningOutpost!.nextAt=at;assert(commissionTownUpgrade(d,'mill',at+1).ok);
 });x.challenger.hero.wood=180;resourceHall(x.challenger);const routes=resourceRoutes(x.parties),samples:any[]=[],states:any={};
 let now=at;
 for(let n=1;n<=800;n++){now=at+n*1000;await x.engine.tick(x.parties,[],[],x.locks,save,now);if(islandDevelopment(x.challenger.hero).steward.frontierResource?.growth)break;}
 let d=islandDevelopment(x.challenger.hero);assert.equal(d.steward.frontierResource!.battle!.result,'captured');assert(d.steward.frontierResource!.growth);states.won={now,hero:structuredClone(x.challenger.hero)};
 for(let n=0;n<360;n++){
  now+=15000;await x.engine.tick(x.parties,[],[],x.locks,save,now);await advanceMiningOutposts(x.parties,routes,x.locks,save,now);advanceResidents(x.challenger.hero,now);
  d=islandDevelopment(x.challenger.hero);const v=quarryGrowthView(d)!;assert(!d.steward.locks.length);assert(d.population.citizens?.every(c=>!c.work?.manual));
  if(v.delivered&&!states.delivered)states.delivered={now,hero:structuredClone(x.challenger.hero)};if(v.stone&&!v.complete&&!states.building)states.building={now,hero:structuredClone(x.challenger.hero)};
  if(n%8===0||v.complete)samples.push({now,view:v,stock:d.stone,meals:d.meals,treasury:d.economy.treasury,upgrade:d.townUpgrades?.find(u=>u.target==='mill'),crew:d.steward.miningOutpost!.status,jobs:d.residents.filter(w=>w.present).map(w=>({id:w.id,job:w.job,reason:w.buildReason}))});
  if(v.complete){states.complete={now,hero:structuredClone(x.challenger.hero)};break;}
 }
 const v=quarryGrowthView(d)!;assert(v.complete,JSON.stringify(samples.slice(-3)));assert.equal(v.key,'town:stoneworks');assert.equal(v.stone,18);assert.equal(d.steward.frontierResource!.supply.projects.some(p=>p.id==='town:mill'),false);assert(hasIslandBuilding(d,'mill'));const restored={...x.challenger.hero};restoreProfile(restored,snapshotProfile(x.challenger.hero));assert.deepEqual(quarryGrowthView(islandDevelopment(restored)),v);assert.equal(x.challenger.hero.gold,77);
 return {scope:'Isolated finite prepared kingdoms; actual battle engine and ordinary mining, resident and Steward schedulers. QA approved an existing Mill upgrade before the battle. Local stone completed that upgrade before imports arrived, so it is not credited. The Steward then commissioned and built the next Quarry Yard using actual Brightstone stone, with no manual jobs or later supply grants.',result:v,shipments:d.steward.miningOutpost!.shipments,stock:d.stone,treasury:d.economy.treasury,personalGold:x.challenger.hero.gold,noManualAssignments:true,reconnectPreserved:true,samples,states,kingdoms:x.parties};
}
if(process.argv[1]?.endsWith('check-quarry-growth.ts')){const result=await checkQuarryGrowth();await writeFile('.asset-cache/quarry-growth-simulation.json',JSON.stringify(result));console.log(JSON.stringify({...result,samples:result.samples.slice(-2),states:Object.keys(result.states),kingdoms:undefined}));}
