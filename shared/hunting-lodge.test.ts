import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readCombatLoot} from './combat-loot';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {runSupplyContracts} from './kingdom-contracts';
import {marketStock} from './kingdom-market';
import {stewardTasks} from './kingdom-steward';
import {advanceResidents} from './resident-jobs';
import {recordTailorCash} from './hospitality-finance';
import {advanceShopkeeper} from './shopkeepers';
import {readHuntingLodge} from './hunting-lodge-model';

const now=Date.UTC(2026,0,1,0,6);
function kingdom(id:string,slot:number,seller=false){
 const d=readIslandDevelopment();
 d.hall={wood:30,builtAt:now,tier:2,upgradedAt:0};
 d.projects=[{id:'airship-dock',x:-28,z:701,rotation:0,wood:30,stone:12,builtAt:now,placedAt:now}];
 d.cottages[0].wood=20;d.cottages[0].builtAt=now;
 Object.assign(d.residents[0],{present:true,lastAt:now,assignedAt:now,rest:100,hunger:100});
 d.economy.treasury=200;
 d.steward.enabled=true; d.steward.initializedAt=now;
 d.meals=12;
 if(seller){
  d.projects.push({id:'hunting-lodge',x:16,z:710,rotation:0,wood:35,stone:15,builtAt:now,placedAt:now});
  d.steward.enterprise={kind:'natural',enabled:true,leatherExports:true,exportBatch:2,startedAt:now,nextAt:0,work:0,crafted:0,listed:0,status:''};
 }else{
  d.projects.push({id:'tailor',x:16,z:710,rotation:0,wood:25,stone:10,builtAt:now,placedAt:now});
  d.steward.reinvestShops=true;
  recordTailorCash(d,now,40,0);
 }
 return {id,key:id,slot,hero:{name:id,x:3,z:706,wood:100,combatLoot:JSON.stringify({version:1,island:d,bag:{leather:1},kept:{leather:1}})}};
}
test('an automatic Hunter produces real leather and the next kingdom imports it without a listing or accepted order',async()=>{
 const supplier=kingdom('supplier',0,true),buyer=kingdom('buyer',1);
 assert(stewardTasks(supplier.hero,islandDevelopment(supplier.hero),now).some(task=>task.job==='hunter'));
 const parties=[supplier,buyer],save=async()=>{};
 await runSupplyContracts(parties,now,new Set(),save);
 assert.equal(islandDevelopment(buyer.hero).steward.contracts?.cargo,undefined);
 let cargo;
 for(let at=now+30000;at<=now+420000&&!cargo;at+=30000){
  advanceResidents(supplier.hero,at);
  await runSupplyContracts(parties,at,new Set(),save);
  cargo=islandDevelopment(buyer.hero).steward.contracts?.cargo;
 }
 const stock=islandDevelopment(supplier.hero);
 assert.equal(stock.residents[0].job,'hunter');
 assert.equal(stock.huntingLodge?.hides,0);
 assert.equal(stock.huntingLodge?.produced,2);
 assert.equal(stock.huntingLodge?.leather,0);
 assert.equal(readCombatLoot(supplier.hero.combatLoot).bag.leather,1);
 assert.equal(stock.market.exportOrder,undefined);
 assert.equal(cargo?.supplier,supplier.id);
 assert.equal(cargo?.gold,10);
 await runSupplyContracts(parties,cargo!.arriveAt,new Set(),save);
 const delivered=islandDevelopment(buyer.hero);
 assert.equal(marketStock(buyer.hero,delivered,'leather'),2);
 const nextShift=cargo!.arriveAt+20*60000;
 assert(stewardTasks(buyer.hero,delivered,nextShift).some(task=>task.store==='tailor'&&task.reason.includes('delivered leather')));
 delivered.visitors.shelves.tailor.stockedAt=cargo!.arriveAt+1;
 assert(!stewardTasks(buyer.hero,delivered,nextShift).some(task=>task.reason.includes('delivered leather')));
 delivered.residents[0].job='shopkeeper';delivered.residents[0].shopStore='tailor';
 advanceShopkeeper(buyer.hero,delivered,0,cargo!.arriveAt+30000);
 assert.equal(delivered.visitors.shelves.tailor.stock,1);
 assert.equal(readCombatLoot(buyer.hero.combatLoot).bag.leather,1);
 assert.equal(readHuntingLodge({hides:9,leather:1001})?.leather,12);
});
test('the export match leaves two cloaks worth of leather behind for a local Tailor',async()=>{
 const supplier=kingdom('supplier',0,true),buyer=kingdom('buyer',1);
 const loot=readCombatLoot(supplier.hero.combatLoot),d=loot.island!;
 d.projects.push({id:'tailor',x:-16,z:703,rotation:0,wood:25,stone:10,builtAt:now,placedAt:now});
 d.huntingLodge=readHuntingLodge({leather:6})!;
 supplier.hero.combatLoot=JSON.stringify(loot);
 await runSupplyContracts([supplier,buyer],now,new Set(),async()=>{});
 assert.equal(islandDevelopment(buyer.hero).steward.contracts?.cargo?.quantity,2);
 const local=islandDevelopment(supplier.hero);
 assert.equal(local.huntingLodge?.leather,4);
 local.residents[0].job='shopkeeper';local.residents[0].shopStore='tailor';
 advanceShopkeeper(supplier.hero,local,0,now+30000);
 assert.equal(local.visitors.shelves.tailor.stock,1);
 assert.equal(local.huntingLodge?.leather,2);
 assert.equal(readCombatLoot(supplier.hero.combatLoot).bag.leather,1);
});
