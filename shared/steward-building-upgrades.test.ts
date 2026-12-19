import {breadworksOutcome} from './hospitality-finance';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {planStewardBuildingUpgrade,buildingUpgradeNotice} from './steward-building-upgrades';
import {advanceTownUpgrade,commissionTownUpgrade} from './town-upgrades';
import {townUpgradeComplete,townUpgradeRecipe,readTownUpgrades} from './town-upgrades-model';
import {advanceBreadWork,breadworksCapacity} from './breadworks';
import {citizenHomePlaces} from './citizen-housing';
import {builderSites} from './resident-building';
import {advanceResidents} from './resident-jobs';
const at=1800000000000;
function fixture(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.kingdom={...d.kingdom,startedAt:at-3600000,lastAt:at,nextArrivalAt:at+300000,reputation:90};d.steward.enabled=true;d.steward.initializedAt=at-3600000;d.steward.nextAt=at;d.steward.reserve=80;d.economy.startedAt=at-3600000;d.economy.nextPayAt=at+300000;d.economy.treasury=2000;d.economy.ledger=[{kind:'capital-sale',amount:500,at:at-60000},{kind:'wages',amount:10,at:at-60000}];d.meals=24;d.vegetables=30;d.bread=16;d.flour=8;d.survey.grain=40;d.stone=100;
 for(const [i,w]of d.residents.entries()){w.present=i<3;if(i<3){d.cottages[i].wood=20;d.cottages[i].builtAt=1;}Object.assign(w,{job:i===0?'wood':i===1?'baker':'miller',assignedAt:at-600000,lastAt:at,foodAt:at,hunger:100,rest:100,happiness:90});}
 d.projects=[{id:'vegetable-patch',x:-40,z:701,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1},{id:'airship-dock',x:14,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'kitchen',x:-14,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'mill',x:0,z:675,rotation:0,wood:55,stone:30,builtAt:1,placedAt:1},{id:'bakery',x:29,z:675,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1}];
 d.population.citizens=[{id:'a',name:'A',home:'willow',appearance:0,personality:'quiet',joinedAt:at-600000},{id:'b',name:'B',home:'willow',appearance:1,personality:'curious',joinedAt:at-600000}];d.population.households=1;
 d.visitors.shelves.bakery.stock=0;d.visitors.demand=[420000,240000,60000].map(n=>({at:at-n,store:'bakery' as const,kind:'sale' as const,quantity:3}));return d;
}
function finish(d:ReturnType<typeof fixture>,target:string){const h={wood:200},stone=d.stone,recipe=townUpgradeRecipe(d.townUpgrades!.find(u=>u.target===target)!.kind)!;for(let n=1;n<=100&&!townUpgradeComplete(d,target);n++)advanceTownUpgrade(h,d,'town:'+target,at+n*30000);assert(townUpgradeComplete(d,target));assert.equal(h.wood,200-recipe.wood);assert.equal(d.stone,stone-recipe.stone);return d.townUpgrades!.find(u=>u.target===target)!;}
test('community values improve a crowded home, trade values improve the busy Bakery, and low flour selects the Mill',()=>{
 for(const [mode,target]of [['community','willow'],['trade','bakery'],['bottleneck','mill']] as const){const d=fixture();d.steward.cards=mode==='community'?['everyone-has-a-home','no-one-left-behind']:['trade-builds-bridges'];if(mode==='bottleneck')d.flour=2;const before=d.economy.treasury,result=planStewardBuildingUpgrade(d,at)!;assert.equal(result.target,target);assert.equal(readIslandDevelopment(d).townUpgrades?.[0].stewardReason,mode==='community'?'housing':mode==='trade'?'bread':'flour');assert.equal(d.economy.treasury,before-townUpgradeRecipe(result.kind)!.gold);assert.equal(d.townUpgrades![0].wood,0);assert.equal(d.townUpgrades![0].completedAt,0);assert.equal(planStewardBuildingUpgrade(d,at+60000),undefined);assert(builderSites(d).some(s=>s.key==='town:'+target));}
});
test('quiet trade, unsafe finances, food, level and current projects prevent automatic spending',()=>{
 for(const mode of ['quiet','loss','food','cash','tier','locked','pending']){const d=fixture();d.steward.cards=['trade-builds-bridges'];d.population.citizens=[];if(mode==='quiet')d.visitors.demand=[];if(mode==='loss')d.economy.ledger.push({kind:'wages',at:at-1000,amount:600});if(mode==='food')d.meals=d.bread=0;if(mode==='cash')d.economy.treasury=200;if(mode==='tier')d.hall.tier=2;if(mode==='locked')d.steward.locks=d.residents.map(w=>w.id);if(mode==='pending')d.projects.push({id:'granary',x:30,z:710,rotation:0,wood:0,stone:0,builtAt:0,placedAt:at});const before=JSON.stringify(d);assert.equal(planStewardBuildingUpgrade(d,at),undefined,mode);assert.equal(JSON.stringify(d),before,mode);}
});
test('new production upgrades consume exact construction costs, survive saves and enable no premature capacity',()=>{
 for(const target of ['mill','bakery'] as const){const d=fixture(),good=target==='mill'?'flour':'bread',base=breadworksCapacity(d,good);assert(commissionTownUpgrade(d,target,at).ok);assert.equal(breadworksCapacity(d,good),base);const u=finish(d,target);assert.equal(breadworksCapacity(d,good),base+(target==='mill'?32:16));assert.equal(breadworksCapacity(readIslandDevelopment(d),good),breadworksCapacity(d,good));assert(buildingUpgradeNotice(d,u.completedAt));assert.equal(buildingUpgradeNotice(d,u.completedAt+8000),undefined);assert.equal(readTownUpgrades([{...u,target:target==='mill'?'bakery':'mill'}])!.length,0);}
});
test('upgraded batches consume all ingredients, fall back when short, and never exceed storage',()=>{
 const d=fixture();commissionTownUpgrade(d,'mill',at);finish(d,'mill');d.flour=0;d.survey.grain=8;advanceBreadWork(d,'miller',at+5000000);advanceBreadWork(d,'miller',at+5030000);assert.equal(d.flour,4);assert.equal(d.survey.grain,4);d.flour=breadworksCapacity(d,'flour')-2;advanceBreadWork(d,'miller',at+5060000);advanceBreadWork(d,'miller',at+5090000);assert.equal(d.flour,breadworksCapacity(d,'flour'));assert.equal(d.survey.grain,2);assert.equal(breadworksOutcome(d,'mill',at+5090000),'Milled 2 extra flour in recent batches');
 commissionTownUpgrade(d,'bakery',at+6000000);finish(d,'bakery');d.visitors.shelves.bakery.target=0;d.visitors.shelves.bakery.autoTarget=false;d.bread=0;d.flour=4;advanceBreadWork(d,'baker',at+7000000);advanceBreadWork(d,'baker',at+7030000);assert.equal(d.bread,8);assert.equal(d.flour,0);d.flour=2;advanceBreadWork(d,'baker',at+7060000);advanceBreadWork(d,'baker',at+7090000);assert.equal(d.bread,12);assert.equal(d.flour,0);assert.equal(breadworksOutcome(readIslandDevelopment(d),'bakery',at+7090000),'Baked 4 extra loaves in recent batches');assert.equal(breadworksOutcome(d,'mill',at+7090000),'');const saved=JSON.stringify(d);assert(!advanceBreadWork(d,'baker',at+7120000));assert.equal(JSON.stringify(d),saved);
});
test('a Townhouse adds capacity after construction without creating residents',()=>{const d=fixture(),count=d.population.citizens!.length;commissionTownUpgrade(d,'willow',at);assert.equal(citizenHomePlaces(d,'willow'),3);finish(d,'willow');assert.equal(citizenHomePlaces(d,'willow'),6);assert.equal(d.population.citizens!.length,count);});

test('automatic commissioning and builder completion agree during regular updates and offline catch-up',()=>{
 const d=fixture();d.steward.cards=['everyone-has-a-home','no-one-left-behind'];
 const create=()=>({name:'Upgrade test',x:8,z:704,wood:100,gold:77,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})});const online=create(),offline=create();
 for(let elapsed=30000;elapsed<=900000;elapsed+=30000)advanceResidents(online,at+elapsed);advanceResidents(offline,at+900000);
 const a=islandDevelopment(online),b=islandDevelopment(offline);assert(townUpgradeComplete(a,'willow'));assert.deepEqual(a.townUpgrades,b.townUpgrades);assert.deepEqual(a.economy,b.economy);assert.equal(online.wood,offline.wood);assert.equal(a.stone,b.stone);assert.equal(online.gold,77);assert.equal(offline.gold,77);
 const saved=offline.combatLoot;advanceResidents(offline,at+900000);assert.equal(offline.combatLoot,saved);
});
