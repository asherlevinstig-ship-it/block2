import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {tailorTradingPlan} from './tailor-trading';
import {shopReplenishment} from './shop-replenishment';
import {recordHospitality,recordTailorCash} from './hospitality-finance';
import {noteRetailDemand,reserveShopStock} from './retail-stock-model';
import {advanceShopkeeper} from './shopkeepers';
import {advanceSteward} from './kingdom-steward';
const at=1800001200000;
function fixture(){
 const d=readIslandDevelopment();
 d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};
 d.projects=[{id:'tailor',x:14,z:697,rotation:0,wood:25,stone:10,builtAt:1,placedAt:1}];
 d.steward.enabled=true;d.steward.initializedAt=at-900000;d.steward.nextAt=at;
 d.steward.reinvestShops=true;d.economy.startedAt=at-900000;d.economy.treasury=1000;
 d.economy.nextPayAt=at+300000;d.meals=20;d.stone=100;
 d.residents.forEach(w=>w.present=false);
 d.cottages[0].wood=20;d.cottages[0].builtAt=1;
 Object.assign(d.residents[0],{present:true,job:'shopkeeper',shopStore:'tailor',hunger:100,rest:100,foodAt:at,mealAt:at,fedUntil:at+2400000,assignedAt:at-30000,lastAt:at,wageCursor:at});
 Object.assign(d.visitors.shelves.tailor,{stock:5,stockedAt:at-900000,autoTarget:true});
 return d;
}

test('a quiet trading period reduces automatic stock and releases its idle keeper before the job hold ends',()=>{
 const d=fixture();
 assert.equal(tailorTradingPlan(d,at).mode,'saving');
 assert.equal(shopReplenishment(d,'tailor',at).target,2);
 const hero={wood:100,combatLoot:JSON.stringify({version:1,island:d})};
 advanceSteward(hero,d,at);
 assert(d.residents[0].job!=='shopkeeper'||d.residents[0].shopStore!=='tailor');
 assert.equal(d.visitors.shelves.tailor.stock,5,'existing goods are preserved');
});

test('two completed loss rounds reduce stocking but a single leather investment does not',()=>{
 const d=fixture();d.visitors.shelves.tailor.stockedAt=at-30000;
 recordHospitality(d,at-600000,{tailorWages:3});
 assert.equal(tailorTradingPlan(d,at).mode,'steady');
 recordHospitality(d,at-300000,{tailorWages:3});
 assert.equal(tailorTradingPlan(d,at).mode,'saving');
 const fresh=fixture();fresh.visitors.shelves.tailor.stockedAt=at-30000;
 recordTailorCash(fresh,at-30000,0,20);
 assert.equal(tailorTradingPlan(fresh,at).mode,'steady');
});

test('profitable sellouts earn two extra stock places while losses do not',()=>{
 const d=fixture();d.visitors.shelves.tailor.stock=0;
 recordTailorCash(d,at-30000,36,20);recordHospitality(d,at-30000,{tailorWages:3});
 noteRetailDemand(d,'tailor',at-10000,'missed');
 assert.equal(tailorTradingPlan(d,at).mode,'growing');
 assert.equal(shopReplenishment(d,'tailor',at).target,7);
 recordHospitality(d,at-10000,{tailorWages:20});
 assert.equal(tailorTradingPlan(d,at).mode,'steady');
});

test('reduced stock keeps shopper promises, fixed targets and direct job locks',()=>{
 const d=fixture();
 for(let id=0;id<4;id++)assert(reserveShopStock(d,{id:'promise-'+id,source:'capital',store:'tailor',createdAt:at,expiresAt:at+60000}));
 assert.equal(shopReplenishment(d,'tailor',at).target,4);
 d.visitors.shelves.tailor.autoTarget=false;
 assert.equal(shopReplenishment(d,'tailor',at).target,5);
 d.steward.locks=['willow'];
 advanceSteward({wood:100},d,at);
 assert.equal(d.residents[0].job,'shopkeeper');assert.equal(d.residents[0].shopStore,'tailor');
 assert.equal(islandDevelopment({combatLoot:JSON.stringify({version:1,island:d})}).visitors.shelves.tailor.stock,5);
});


test('recent sales cannot expand a shop when an earlier leather purchase leaves the daily card at break even',()=>{
 const d=fixture();d.visitors.shelves.tailor.stock=0;
 recordTailorCash(d,at-1200000,0,15);
 recordTailorCash(d,at-30000,18,0);
 recordHospitality(d,at-30000,{tailorWages:3});
 noteRetailDemand(d,'tailor',at-10000,'missed');
 assert.equal(tailorTradingPlan(d,at).mode,'steady');
});

test('the keeper fills two free shelf spaces, honours an existing hold and then frees payroll',()=>{
 const d=fixture();
 Object.assign(d.visitors.shelves.tailor,{stock:1,stockedAt:at-1});
 assert(reserveShopStock(d,{id:'traveller',source:'capital',store:'tailor',createdAt:at,expiresAt:at+300000}));
 const hero={wood:100,combatLoot:JSON.stringify({version:1,island:d,bag:{leather:8}})};
 advanceShopkeeper(hero,d,0,at+30000);
 advanceShopkeeper(hero,d,0,at+60000);
 advanceShopkeeper(hero,d,0,at+90000);
 assert.equal(d.visitors.shelves.tailor.stock,3);
 assert.equal(shopReplenishment(d,'tailor',at+90000).available,2);
 advanceSteward(hero,d,at+90000);
 assert.notEqual(d.residents[0].shopStore,'tailor');
});
