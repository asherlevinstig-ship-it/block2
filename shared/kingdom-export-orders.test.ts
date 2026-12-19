import {recordTailorCash,tailorEarnedBudget} from './hospitality-finance';
import {readCombatLoot} from './combat-loot';
import {marketStock} from './kingdom-market';
import {advanceResidents} from './resident-jobs';
import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {readSupplyContracts} from './kingdom-contracts-model';
import {runSupplyContracts,type ContractParty} from './kingdom-contracts';
import {chooseExportOrder,fillTailorRequest,exportOrderCatalog,exportProductionNeed,exportReserve} from './kingdom-export-orders';
import {readExportOrder} from './kingdom-export-orders-model';
import {stewardTasks} from './kingdom-steward';
const at=1800000000000;
function party(id:string,slot:number){const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};d.economy.startedAt=1;d.economy.treasury=200;d.steward.enabled=true;d.steward.initializedAt=1;d.projects=[{id:'airship-dock',x:-35,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1}];return {id,key:id,slot,hero:{name:id,wood:100,gold:50,x:3,z:706,health:100,rideMode:'off',combatLoot:JSON.stringify({version:1,island:d})}};}
function edit(p:ContractParty,fn:(d:ReturnType<typeof islandDevelopment>)=>void){const d=islandDevelopment(p.hero);fn(d);p.hero.combatLoot=JSON.stringify({version:1,island:d});}
function setup(){const buyer=party('buyer',0),seller=party('seller',1);buyer.hero.wood=0;edit(buyer,d=>{d.projects.push({id:'warehouse',x:20,z:675,rotation:0,wood:0,stone:0,builtAt:0,placedAt:at-1});d.steward.contracts=readSupplyContracts({enabled:true,hourlyBudget:60,pricePercent:100,nextAt:at})!;});const rows=exportOrderCatalog([buyer,seller].map(p=>({id:p.id,name:p.id,owner:p.id,wood:p.hero.wood,combatLoot:p.hero.combatLoot})),seller.id,'','wood',at);assert.equal(rows.length,1);const r=rows[0];return {buyer,seller,rows,payload:{action:'export-select',buyer:r.buyer,good:r.good,quantity:r.quantity,price:r.price},parties:[buyer,seller]};}
const save=async()=>{};
test('public board lists real funded neighbouring requests and selection creates no money or goods',()=>{const {buyer,seller,payload}=setup(),gold=islandDevelopment(seller.hero).economy.treasury;assert(chooseExportOrder(seller.hero,payload,buyer,at).ok);const order=islandDevelopment(seller.hero).market.exportOrder!;assert.equal(order.quantity,8);assert.equal(order.shipped,0);assert.equal(seller.hero.wood,100);assert.equal(seller.hero.gold,50);assert.equal(islandDevelopment(seller.hero).economy.treasury,gold);assert.equal(readIslandDevelopment().market.exportOrder,undefined);});
test('a selected order ships actual surplus, charges buyer once and completes only at arrival',async()=>{const {buyer,seller,payload,parties}=setup();chooseExportOrder(seller.hero,payload,buyer,at);await runSupplyContracts(parties,at,new Set(),save);let b=islandDevelopment(buyer.hero),s=islandDevelopment(seller.hero),cargo=b.steward.contracts!.cargo!;assert.equal(cargo.exportOrder,at);assert.equal(cargo.quantity,8);assert.equal(buyer.hero.wood,0);assert.equal(seller.hero.wood,92);assert.equal(b.economy.treasury,184);assert.equal(s.economy.treasury,216);assert.equal(s.market.exportOrder!.delivered,0);assert.equal(s.market.exportOrder!.shipped,8);await runSupplyContracts(parties,cargo.arriveAt,new Set(),save);s=islandDevelopment(seller.hero);assert.equal(buyer.hero.wood,8);assert.equal(s.market.exportOrder!.delivered,8);assert.equal(s.market.exportOrder!.active,false);assert.equal(s.economy.treasury,216);assert((s.tradeReputation?.tracks.woodcraft.deliveries??0)>0);const before=JSON.stringify(parties);await runSupplyContracts(parties,cargo.arriveAt,new Set(),save);assert.equal(JSON.stringify(parties),before);assert.equal(seller.hero.gold,50);});
test('atomic save failure keeps selected-order progress, treasury and supplies unchanged',async()=>{const {buyer,seller,payload,parties}=setup();chooseExportOrder(seller.hero,payload,buyer,at);const before=JSON.stringify(parties),locks=new Set<string>();const r=await runSupplyContracts(parties,at,locks,async()=>{throw Error('storage unavailable');});assert.equal(r.failed,1);assert.equal(JSON.stringify(parties),before);assert.equal(locks.size,0);await runSupplyContracts(parties,at,locks,save);assert.equal(islandDevelopment(seller.hero).market.exportOrder!.shipped,8);});
test('selection rejects stale quotes and remote or paused owners; buyer shortages and price/budget are rechecked at dispatch',async()=>{for(const reason of ['remote','paused','price']){const {buyer,seller,payload}=setup();if(reason==='remote')seller.hero.z=600;if(reason==='paused')edit(seller,d=>d.steward.enabled=false);if(reason==='price')payload.price++;const before=seller.hero.combatLoot;assert(!chooseExportOrder(seller.hero,payload,buyer,at).ok);assert.equal(seller.hero.combatLoot,before);}const {buyer,seller,payload,parties}=setup();chooseExportOrder(seller.hero,payload,buyer,at);buyer.hero.wood=100;edit(buyer,d=>{d.stone=100;d.steward.contracts!.hourlyBudget=0;});await runSupplyContracts(parties,at,new Set(),save);assert.equal(islandDevelopment(seller.hero).market.exportOrder!.shipped,0);assert.equal(seller.hero.wood,100);});
test('production goals and shipments protect construction reserves and partial shipments remain bounded',async()=>{const {buyer,seller,payload,parties}=setup();chooseExportOrder(seller.hero,payload,buyer,at);seller.hero.wood=10;let d=islandDevelopment(seller.hero);assert(exportProductionNeed(seller.hero,d));assert(stewardTasks(seller.hero,d,at).some(t=>t.job==='wood'&&t.reason.includes('selected kingdom order')));edit(seller,d=>d.projects.push({id:'warehouse',x:20,z:675,rotation:0,wood:0,stone:0,builtAt:0,placedAt:at-1}));d=islandDevelopment(seller.hero);seller.hero.wood=exportReserve(d,'wood')+3;await runSupplyContracts(parties,at,new Set(),save);assert.equal(islandDevelopment(seller.hero).market.exportOrder!.shipped,3);assert.equal(seller.hero.wood,exportReserve(islandDevelopment(seller.hero),'wood'));});
test('cancellation stops new shipments while paid cargo still arrives and prevents overwriting an in-flight receipt',async()=>{const {buyer,seller,payload,parties}=setup();chooseExportOrder(seller.hero,payload,buyer,at);await runSupplyContracts(parties,at,new Set(),save);const arrival=islandDevelopment(buyer.hero).steward.contracts!.cargo!.arriveAt;assert(chooseExportOrder(seller.hero,{action:'export-cancel'},undefined,at+1).ok);assert(!chooseExportOrder(seller.hero,payload,buyer,at+2).ok);await runSupplyContracts(parties,arrival,new Set(),save);assert.equal(islandDevelopment(seller.hero).market.exportOrder!.delivered,8);assert.equal(buyer.hero.wood,8);});
test('save readers bound order progress and preserve cargo linkage',()=>{const {buyer,seller,payload}=setup();chooseExportOrder(seller.hero,payload,buyer,at);const d=islandDevelopment(seller.hero);assert.deepEqual(readExportOrder(d.market.exportOrder),d.market.exportOrder);assert.equal(readExportOrder({...d.market.exportOrder,delivered:9}),undefined);assert.equal(readExportOrder({...d.market.exportOrder,quantity:999}),undefined);assert.equal(readExportOrder({...d.market.exportOrder,gold:8000}),undefined);});

test('a real woodcutter produces from zero timber before the selected order can ship and deliver',async()=>{const {buyer,seller,payload,parties}=setup();seller.hero.wood=0;edit(seller,d=>{d.kingdom.startedAt=d.kingdom.lastAt=at;d.profilesStartedAt=at;d.economy.nextPayAt=at+300000;d.meals=10;d.steward.locks=['willow'];for(const [i,w]of d.residents.entries()){w.present=i===0;w.job=i===0?'wood':'rest';w.assignedAt=w.lastAt=at;w.hunger=w.rest=100;d.cottages[i].wood=i===0?20:0;d.cottages[i].builtAt=i===0?1:0;}});chooseExportOrder(seller.hero,payload,buyer,at);await runSupplyContracts(parties,at,new Set(),save);assert.equal(islandDevelopment(seller.hero).market.exportOrder!.shipped,0);for(let t=at+30000;t<=at+1800000;t+=30000){advanceResidents(seller.hero,t);await runSupplyContracts(parties,t,new Set(),save);if(islandDevelopment(seller.hero).market.exportOrder!.delivered===8)break;}const d=islandDevelopment(seller.hero);assert.equal(d.market.exportOrder!.delivered,8);assert.equal(d.market.exportOrder!.gold,16);assert.equal(buyer.hero.wood,8);assert((d.residents[0].jobXP.wood??0)>0);assert(seller.hero.wood>=exportReserve(d,'wood'));});


async function leatherRequest(earnings=20){
 const buyer=party('Test',0),seller=party('leather-supplier',1);
 edit(buyer,d=>{
  d.projects.push({id:'tailor',x:14,z:697,rotation:0,wood:25,stone:10,builtAt:1,placedAt:1});
  d.steward.reinvestShops=true;
  recordTailorCash(d,at-1,earnings,0);
 });
 const leather=readCombatLoot(seller.hero.combatLoot);
 leather.bag.leather=12;leather.kept.leather=4;
 seller.hero.combatLoot=JSON.stringify(leather);
 await runSupplyContracts([buyer,seller],at,new Set(),save);
 const catalog=()=>exportOrderCatalog([buyer,seller].map(p=>({...p.hero,id:p.id,owner:p.hero.name})),seller.id,'','leather',at);
 const row=catalog()[0];
 return {buyer,seller,catalog,payload:{action:'export-select',buyer:buyer.id,good:'leather',quantity:row?.quantity,price:row?.price,requestId:row?.requestId}};
}

test('a funded public Tailor order dispatches atomically, expires from the board, and credits leather on arrival',async()=>{
 const {buyer,seller,catalog,payload}=await leatherRequest();
 assert.deepEqual([payload.quantity,payload.price,payload.requestId],[4,5,at]);
 const original=JSON.stringify([buyer,seller]);
 const result=fillTailorRequest(seller,buyer,payload,at+1);
 assert(result.ok);
 assert.equal(JSON.stringify([buyer,seller]),original,'unsaved drafts cannot transfer live funds');
 const shipped=islandDevelopment(result.buyer.hero);
 assert.equal(shipped.steward.contracts?.tailorRequest,undefined);
 assert.equal(shipped.steward.contracts?.cargo?.quantity,4);
 assert.equal(shipped.economy.treasury,180);
 assert.equal(tailorEarnedBudget(shipped,at+1),0);
 assert.equal(islandDevelopment(result.supplier.hero).economy.treasury,220);
 assert.equal(readCombatLoot(result.supplier.hero.combatLoot).bag.leather,8);
 assert.equal(marketStock(result.buyer.hero,shipped,'leather'),0);
 Object.assign(buyer.hero,result.buyer.hero);
 Object.assign(seller.hero,result.supplier.hero);
 assert.deepEqual(catalog(),[]);
 const other=party('Other supplier',2);
 assert(!fillTailorRequest(other,buyer,payload,at+2).ok);
 assert(!fillTailorRequest(seller,buyer,payload,at+2).ok);
 await runSupplyContracts([buyer,seller],shipped.steward.contracts!.cargo!.arriveAt,new Set(),save);
 assert.equal(marketStock(buyer.hero,islandDevelopment(buyer.hero),'leather'),4);
 assert.equal(islandDevelopment(seller.hero).market.exportOrder?.delivered,4);
});

test('expired, unaffordable, understocked and altered leather quotes do not transfer goods',async()=>{
 for(const scenario of ['expired','reserve','understock','changed','earnings'] as const){
  const {buyer,seller,payload}=await leatherRequest(scenario==='earnings'?4:20);
  if(scenario==='reserve')edit(buyer,d=>{d.economy.treasury=d.steward.reserve;});
  if(scenario==='understock'){
   const loot=readCombatLoot(seller.hero.combatLoot);
   loot.bag.leather=7;seller.hero.combatLoot=JSON.stringify(loot);
  }
  if(scenario==='changed')payload.price=1;
  const original=JSON.stringify([buyer,seller]);
  const checkAt=scenario==='expired'?at+900000:at+1;
  assert(!fillTailorRequest(seller,buyer,payload,checkAt).ok,scenario);
  assert.equal(JSON.stringify([buyer,seller]),original);
 }
});
