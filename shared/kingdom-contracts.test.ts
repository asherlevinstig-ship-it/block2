import {recordAidTrust} from './kingdom-trade-trust';
import {readCombatLoot} from './combat-loot';
import {marketOwnerAction,marketStock} from './kingdom-market';
import {recordTailorCash,tailorEarnedBudget,tailorVisitorTrade} from './hospitality-finance';
import {advanceShopkeeper} from './shopkeepers';
import {test} from 'node:test';import assert from 'node:assert/strict';import {readIslandDevelopment,islandDevelopment} from './island-development';import {runSupplyContracts,contractNeeds,contractBudget,tailorLeatherPlan,type ContractParty} from './kingdom-contracts';import {cargoPose,readSupplyContracts} from './kingdom-contracts-model';import {stewardAction,stewardTasks} from './kingdom-steward';
const now=1000000;
function party(id:string,slot:number){const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:0};d.projects=[{id:'airship-dock',x:-35,z:675,rotation:0,wood:40,stone:20,builtAt:1,placedAt:1},{id:'lumberyard',x:-38,z:688,rotation:0,wood:20,stone:8,builtAt:1,placedAt:1}];d.economy.startedAt=1;d.economy.treasury=200;d.steward.enabled=true;d.steward.initializedAt=now;d.steward.enterprise={startedAt:now,enabled:true,kind:'woodcraft',nextAt:now,work:0,status:'',crafted:0,listed:0};d.resources={version:1,seed:1,biome:'woodland',timber:90,stone:50,fertility:50,herbs:50,water:{kind:'none',x:0,z:700,rx:0,rz:0}};d.industry.heartwood=20;const hero={wood:60,name:id,gold:50,health:100,combatLoot:JSON.stringify({version:1,island:d})};return {id,key:id,slot,hero} satisfies ContractParty;}
function edit(p:ContractParty,fn:(d:ReturnType<typeof islandDevelopment>)=>void){const d=islandDevelopment(p.hero);fn(d);p.hero.combatLoot=JSON.stringify({version:1,island:d});}
function setup(){const buyer=party('buyer',0),seller=party('seller',1);edit(buyer,d=>{d.steward.contracts=readSupplyContracts({enabled:true,hourlyBudget:60,pricePercent:100,nextAt:now})!;});edit(seller,d=>{d.market.listings=[{id:1,good:'ironOre',quantity:20,price:3,createdAt:now-1}];d.market.nextId=2;d.survey.iron=20;});return {buyer,seller,parties:[buyer,seller]};}
const save=async()=>{};
test('atomic purchase reserves real listed goods, pays supplier treasury and creates paid cargo without granting it early',async()=>{const {buyer,seller,parties}=setup();assert.equal(contractNeeds(buyer.hero,islandDevelopment(buyer.hero))[0].good,'ironOre');const result=await runSupplyContracts(parties,now,new Set(),save);assert.equal(result.failed,0);const b=islandDevelopment(buyer.hero),s=islandDevelopment(seller.hero);assert.equal(b.survey.iron,0);assert.equal(b.economy.treasury,176);assert.equal(s.economy.treasury,224);assert.equal(s.market.listings[0].quantity,12);assert.equal(s.survey.iron,20);assert.equal(b.steward.contracts!.cargo!.quantity,8);assert.equal(b.steward.contracts!.cargo!.gold,24);assert.equal((buyer.hero as any).gold,50);assert.equal(b.market.receipts[0].source,'contract');assert.equal(s.economy.ledger[0].kind,'contract-sale');});
test('save failure exposes no partial balances/stock/cargo and a retry charges only once',async()=>{const {buyer,seller,parties}=setup(),before=JSON.stringify(parties);const locks=new Set<string>();const failed=await runSupplyContracts(parties,now,locks,async()=>{throw Error('disk unavailable');});assert.equal(failed.failed,1);assert.equal(JSON.stringify(parties),before);assert.equal(locks.size,0);await runSupplyContracts(parties,now,locks,save);await runSupplyContracts(parties,now,locks,save);assert.equal(islandDevelopment(buyer.hero).economy.treasury,176);assert.equal(islandDevelopment(seller.hero).market.listings[0].quantity,12);});
test('both owners remain locked and real state stays unchanged until the pair save commits',async()=>{const {buyer,seller,parties}=setup(),locks=new Set<string>();let release!:()=>void;const gate=new Promise<void>(resolve=>release=resolve);const pending=runSupplyContracts(parties,now,locks,async entries=>{assert.equal(entries.length,2);assert.equal((entries[0][1] as any).gold,50);assert.equal((entries[1][1] as any).gold,50);assert(locks.has('buyer')&&locks.has('seller'));assert.equal(islandDevelopment(buyer.hero).economy.treasury,200);assert.equal(islandDevelopment(seller.hero).market.listings[0].quantity,20);await gate;});await Promise.resolve();const second=await runSupplyContracts(parties,now,locks,save);assert.equal(second.processed,0);release();await pending;assert.equal(locks.size,0);assert.equal(islandDevelopment(buyer.hero).economy.treasury,176);});
test('arrival and durable restore grant cargo exactly once; failed arrival save leaves cargo intact',async()=>{const {buyer,parties}=setup();await runSupplyContracts(parties,now,new Set(),save);const ship=islandDevelopment(buyer.hero).steward.contracts!.cargo!,middle=cargoPose(ship,(ship.departAt+ship.arriveAt)/2);assert(middle.progress>.49&&middle.progress<.51&&middle.y>13);edit(buyer,d=>{d.steward.contracts!.enabled=false;});let failed=await runSupplyContracts(parties,ship.arriveAt,new Set(),async()=>{throw Error('disk');});assert.equal(failed.failed,1);assert.equal(islandDevelopment(buyer.hero).survey.iron,0);assert(islandDevelopment(buyer.hero).steward.contracts!.cargo);await runSupplyContracts(parties,ship.arriveAt,new Set(),save);assert.equal(islandDevelopment(buyer.hero).survey.iron,8);assert.equal(islandDevelopment(buyer.hero).steward.contracts!.history.length,1);assert(!islandDevelopment(buyer.hero).steward.contracts!.cargo);const after=buyer.hero.combatLoot;await runSupplyContracts(parties,ship.arriveAt,new Set(),save);assert.equal(buyer.hero.combatLoot,after);});
test('paid cargo waits safely for storage or a restored Dock even after imports are paused',async()=>{for(const reason of ['dock','storage']){const {buyer,parties}=setup();await runSupplyContracts(parties,now,new Set(),save);const ship=islandDevelopment(buyer.hero).steward.contracts!.cargo!;edit(buyer,d=>{d.steward.contracts!.enabled=false;if(reason==='dock')d.projects=d.projects.filter(p=>p.id!=='airship-dock');else d.survey.iron=4294967295;});await runSupplyContracts(parties,ship.arriveAt,new Set(),save);assert.equal(islandDevelopment(buyer.hero).steward.contracts!.cargo!.state,'waiting');assert.equal(islandDevelopment(buyer.hero).economy.treasury,176);edit(buyer,d=>{if(reason==='dock')d.projects.push({id:'airship-dock',x:-35,z:675,rotation:0,wood:40,stone:20,builtAt:1,placedAt:1});else d.survey.iron=0;});await runSupplyContracts(parties,ship.arriveAt+1000,new Set(),save);assert.equal(islandDevelopment(buyer.hero).survey.iron,8);assert(!islandDevelopment(buyer.hero).steward.contracts!.cargo);}});
test('hourly budget and protected payroll limit purchases and renew without replay',async()=>{const {buyer,parties}=setup();edit(buyer,d=>{d.steward.contracts!.hourlyBudget=10;});await runSupplyContracts(parties,now,new Set(),save);let d=islandDevelopment(buyer.hero);assert.equal(d.steward.contracts!.cargo!.quantity,3);assert.equal(contractBudget(d,now).spent,9);await runSupplyContracts(parties,d.steward.contracts!.cargo!.arriveAt,new Set(),save);await runSupplyContracts(parties,now+300000,new Set(),save);assert(!islandDevelopment(buyer.hero).steward.contracts!.cargo);await runSupplyContracts(parties,now+3600001,new Set(),save);assert.equal(islandDevelopment(buyer.hero).steward.contracts!.cargo!.gold,9);const other=setup();edit(other.buyer,d=>d.economy.treasury=d.steward.reserve);await runSupplyContracts(other.parties,now,new Set(),save);assert(!islandDevelopment(other.buyer.hero).steward.contracts!.cargo);assert.equal(islandDevelopment(other.buyer.hero).economy.treasury,20);});
test('price ceilings, future listings, absent supplier docks and full supplier treasuries pause without spending',async()=>{for(const reason of ['price','future','dock','treasury']){const {buyer,seller,parties}=setup();edit(seller,d=>{if(reason==='price')d.market.listings[0].price=4;if(reason==='future')d.market.listings[0].createdAt=now+1;if(reason==='dock')d.projects=d.projects.filter(p=>p.id!=='airship-dock');if(reason==='treasury')d.economy.treasury=4294967295;});await runSupplyContracts(parties,now,new Set(),save);assert.equal(islandDevelopment(buyer.hero).economy.treasury,200,reason);assert(!islandDevelopment(buyer.hero).steward.contracts!.cargo,reason);}});
test('cheapest eligible supplier wins; own listings never count as imports',async()=>{const {buyer,seller,parties}=setup(),cheap=party('cheap',2);edit(cheap,d=>{d.market.listings=[{id:1,good:'ironOre',quantity:2,price:2,createdAt:now-1}];});await runSupplyContracts([...parties,cheap],now,new Set(),save);assert.equal(islandDevelopment(buyer.hero).steward.contracts!.cargo!.supplier,'cheap');assert.equal(islandDevelopment(buyer.hero).steward.contracts!.cargo!.gold,4);assert.equal(islandDevelopment(seller.hero).market.listings[0].quantity,20);const lone=setup().buyer;edit(lone,d=>{d.market.listings=[{id:1,good:'ironOre',quantity:20,price:1,createdAt:now-1}];});await runSupplyContracts([lone],now,new Set(),save);assert(!islandDevelopment(lone.hero).steward.contracts!.cargo);});
test('valid settings preserve in-flight cargo; invalid or remote requests cannot change budgets',()=>{const {buyer}=setup(),h={...buyer.hero,x:8,z:704};assert(stewardAction(h,{action:'settings',enabled:true,focus:'balanced',reserve:20,importsEnabled:true,importBudget:42,importPricePercent:75},now).ok);assert.equal(islandDevelopment(h).steward.contracts!.hourlyBudget,42);const before=h.combatLoot;assert(!stewardAction(h,{action:'settings',enabled:true,focus:'balanced',reserve:20,importsEnabled:true,importBudget:-1,importPricePercent:100},now).ok);assert.equal(h.combatLoot,before);h.z=0;assert(!stewardAction(h,{action:'settings',enabled:true,focus:'balanced',reserve:20,importsEnabled:true,importBudget:42,importPricePercent:100},now).ok);assert.equal(h.combatLoot,before);});
test('bounded batches skip paused Stewards and never consume stock from locked suppliers',async()=>{const {buyer,seller,parties}=setup();edit(buyer,d=>d.steward.enabled=false);let r=await runSupplyContracts(parties,now,new Set(),save);assert.equal(r.processed,0);edit(buyer,d=>d.steward.enabled=true);r=await runSupplyContracts(parties,now,new Set(['seller']),save);assert.equal(islandDevelopment(seller.hero).market.listings[0].quantity,20);assert(!islandDevelopment(buyer.hero).steward.contracts!.cargo);const parsed=readSupplyContracts({enabled:true,hourlyBudget:1e9,pricePercent:999,spending:Array.from({length:200},()=>({at:now,gold:1}))})!;assert.equal(parsed.hourlyBudget,10000);assert.equal(parsed.pricePercent,200);assert.equal(parsed.spending.length,128);});

test('competing buyers cannot overbuy the same eight-item public offer',async()=>{const {buyer,seller}=setup(),other=party('other',2);edit(other,d=>{d.steward.contracts=readSupplyContracts({enabled:true,hourlyBudget:60,pricePercent:100,nextAt:now})!;});edit(seller,d=>{d.market.listings[0].quantity=8;d.steward.enterprise!.enabled=false;});await runSupplyContracts([buyer,other,seller],now,new Set(),save);assert.equal(islandDevelopment(buyer.hero).steward.contracts!.cargo!.quantity,8);assert(!islandDevelopment(other.hero).steward.contracts!.cargo);assert.equal(islandDevelopment(other.hero).economy.treasury,200);assert(!islandDevelopment(seller.hero).market.listings.some(listing=>listing.good==='leather'));assert.equal(islandDevelopment(seller.hero).economy.treasury,224);});


test('a proven mutual partner gains one budgeted merchant, returns empty and survives restore without duplicate delivery',async()=>{
 const {buyer,seller,parties}=setup();
 for(const [owner,partner] of [[buyer,seller],[seller,buyer]])edit(owner,d=>{d.tradePartners=[{id:partner.id,name:partner.id,score:15,deliveries:3,lastWindow:0,lastAt:1}];});
 await runSupplyContracts(parties,now,new Set(),save);
 const loaded=islandDevelopment(buyer.hero),ship=loaded.steward.contracts!.cargo!,route=loaded.merchantRoute!;
 assert(route);assert.equal(ship.merchant,route.name);assert(ship.gold<=24);assert.equal(route.successfulVisits,0);
 const snapshot=buyer.hero.combatLoot;
 await runSupplyContracts(parties,ship.arriveAt,new Set(),async()=>{throw Error('disk');});assert.equal(buyer.hero.combatLoot,snapshot);
 await runSupplyContracts(parties,ship.arriveAt,new Set(),save);
 const delivered=islandDevelopment(buyer.hero),r=delivered.merchantRoute!;
 assert.equal(r.successfulVisits,1);assert.equal(delivered.survey.iron,8);assert.deepEqual(r.returning!.from,ship.to);assert.deepEqual(r.returning!.to,ship.from);assert(r.nextVisitAt>r.returning!.arriveAt);
 await runSupplyContracts(parties,ship.arriveAt+1,new Set(),save);assert.equal(islandDevelopment(buyer.hero).merchantRoute!.successfulVisits,1);
 assert.equal(islandDevelopment({combatLoot:buyer.hero.combatLoot}).merchantRoute!.name,route.name);
});

test('one-sided trust does not create a regular merchant or bypass standard imports',async()=>{
 const {buyer,parties}=setup();edit(buyer,d=>d.tradePartners=[{id:'seller',name:'Seller',score:100,deliveries:20,lastWindow:0,lastAt:1}]);
 await runSupplyContracts(parties,now,new Set(),save);const d=islandDevelopment(buyer.hero);assert(d.steward.contracts!.cargo);assert(!d.merchantRoute);assert(!d.steward.contracts!.cargo!.merchant);
});


function tailorOrderFixture(earnings=18){
 const buyer=party('tailor-island',0),seller=party('leather-island',1);
 edit(buyer,d=>{
  d.projects.push({id:'tailor',x:14,z:697,rotation:0,wood:25,stone:10,builtAt:1,placedAt:1});
  d.steward.reinvestShops=true;
  if(earnings)recordTailorCash(d,now-1,earnings,0);
 });
 const available=Object.assign(seller.hero,{x:3,z:706,rideMode:'off',castAt:0,woodcutTree:''});
 const book=readCombatLoot(available.combatLoot);
 book.bag.leather=12;book.kept.leather=4;
 available.combatLoot=JSON.stringify(book);
 return {buyer,seller,available,parties:[buyer,seller]};
}

test('the Tailor pays only from earned gold, receives real leather once and restocks a cloak',async()=>{
 const {buyer,seller,available,parties}=tailorOrderFixture();
 assert(marketOwnerAction(available,{action:'post',good:'leather',quantity:8,price:5},now-1).ok);
 assert.equal(readCombatLoot(seller.hero.combatLoot).bag.leather,4);
 assert.equal(marketStock(buyer.hero,islandDevelopment(buyer.hero),'leather'),0);
 await runSupplyContracts(parties,now,new Set(),save);
 const ordered=islandDevelopment(buyer.hero),cargo=ordered.steward.contracts?.cargo;
 assert.equal(cargo?.good,'leather');
 assert.equal(cargo?.quantity,3);
 assert.equal(cargo?.gold,15);
 assert.equal(ordered.economy.treasury,185);
 assert.equal(tailorEarnedBudget(ordered,now),3);
 assert.equal(tailorVisitorTrade(ordered,now).leatherCost,15);
 assert.equal(islandDevelopment(seller.hero).economy.treasury,215);
 assert.equal(marketStock(buyer.hero,ordered,'leather'),0);
 await runSupplyContracts(parties,cargo!.arriveAt,new Set(),save);
 await runSupplyContracts(parties,cargo!.arriveAt,new Set(),save);
 const delivered=islandDevelopment(buyer.hero);
 assert.equal(marketStock(buyer.hero,delivered,'leather'),3);
 assert.equal(delivered.economy.treasury,185);
 delivered.meals=20;
 assert(stewardTasks(buyer.hero,delivered,cargo!.arriveAt).some(task=>task.store==='tailor'&&task.reason.includes('delivered leather')));
 delivered.cottages[0].builtAt=1;delivered.cottages[0].wood=20;
 Object.assign(delivered.residents[0],{present:true,job:'shopkeeper',shopStore:'tailor'});
 advanceShopkeeper(buyer.hero,delivered,0,cargo!.arriveAt+30000);
 assert.equal(delivered.visitors.shelves.tailor.stock,1);
 assert.equal(marketStock(buyer.hero,delivered,'leather'),1);
});

test('leather orders respect listing consent, affordable recipe quantities, reserve and the opt-in',async()=>{
 for(const scenario of ['unlisted','earnings','reserve','paused'] as const){
  const {buyer,seller,available,parties}=tailorOrderFixture(scenario==='earnings'?9:18);
  if(scenario!=='unlisted')assert(marketOwnerAction(available,{action:'post',good:'leather',quantity:8,price:5},now-1).ok);
  if(scenario==='reserve')edit(buyer,d=>{d.economy.treasury=d.steward.reserve;});
  if(scenario==='paused')edit(buyer,d=>{delete d.steward.reinvestShops;});
  const before=islandDevelopment(buyer.hero).economy.treasury;
  await runSupplyContracts(parties,now,new Set(),save);
  assert.equal(islandDevelopment(buyer.hero).steward.contracts?.cargo,undefined,scenario);
  assert.equal(islandDevelopment(buyer.hero).economy.treasury,before,scenario);
  assert.equal(islandDevelopment(seller.hero).economy.treasury,200,scenario);
 }
});

test('the Steward finds opted-in spare leather and books delivery without a seller accepting the request',async()=>{
 const {buyer,seller,available,parties}=tailorOrderFixture();
 const sellerBook=islandDevelopment(seller.hero);
 sellerBook.projects.push({id:'tailor',x:14,z:697,rotation:0,wood:25,stone:10,builtAt:1,placedAt:1});
 const stock=readCombatLoot(seller.hero.combatLoot);
 stock.island=sellerBook;
 available.combatLoot=JSON.stringify(stock);
 await runSupplyContracts(parties,now,new Set(),save);
 assert.equal(islandDevelopment(buyer.hero).steward.contracts?.cargo,undefined);
 assert(stewardAction(available,{action:'settings',enabled:true,focus:'balanced',reserve:20,enterpriseEnabled:true,enterpriseKind:'woodcraft',leatherExports:true,exportBatch:3},now+1).ok);
 await runSupplyContracts(parties,now+60000,new Set(),save);
 const shipment=islandDevelopment(buyer.hero).steward.contracts?.cargo;
 assert.equal(shipment?.supplier,seller.id);
 assert.equal(shipment?.quantity,3);
 assert.equal(shipment?.gold,15);
 assert(!islandDevelopment(seller.hero).market.listings.some(listing=>listing.good==='leather'));
 assert.equal(islandDevelopment(seller.hero).market.exportOrder,undefined);
 assert.equal(marketStock(seller.hero,islandDevelopment(seller.hero),'leather'),5);
 assert.equal(readCombatLoot(seller.hero.combatLoot).kept.leather,4);
 await runSupplyContracts(parties,shipment!.arriveAt,new Set(),save);
 assert.equal(marketStock(buyer.hero,islandDevelopment(buyer.hero),'leather'),3);
 const second=tailorOrderFixture().buyer;
 second.id='another-tailor';
 second.key=second.id;
 await runSupplyContracts([second,seller],shipment!.arriveAt+1,new Set(),save);
 assert.equal(islandDevelopment(second.hero).steward.contracts?.cargo,undefined);
 assert.equal(marketStock(seller.hero,islandDevelopment(seller.hero),'leather'),5);
});



test('the Tailor orders another cloak’s leather while two cloaks are still for sale',async()=>{
 const {buyer,seller,available,parties}=tailorOrderFixture();
 edit(buyer,d=>{Object.assign(d.visitors.shelves.tailor,{stock:2,stockedAt:now-1});});
 assert(marketOwnerAction(available,{action:'post',good:'leather',quantity:8,price:5},now-1).ok);
 const d=islandDevelopment(buyer.hero);
 assert.equal(tailorLeatherPlan(buyer.hero,d,now).reserve,2);
 await runSupplyContracts(parties,now,new Set(),save);
 const pending=islandDevelopment(buyer.hero),ship=pending.steward.contracts!.cargo!;
 assert.equal(pending.visitors.shelves.tailor.stock,2);
 assert.equal(ship.quantity,2);
 assert.equal(ship.gold,10);
 await runSupplyContracts(parties,now+30000,new Set(),save);
 assert.equal(islandDevelopment(buyer.hero).steward.contracts!.sequence,1);
 await runSupplyContracts(parties,ship.arriveAt,new Set(),save);
 const delivered=islandDevelopment(buyer.hero);
 assert.equal(tailorLeatherPlan(buyer.hero,delivered,ship.arriveAt).needed,0);
 assert.equal(marketStock(seller.hero,islandDevelopment(seller.hero),'leather'),0);
});

test('a funded top-up can be booked with raw leather already in stock',async()=>{
 const {buyer,available,parties}=tailorOrderFixture();
 const loot=readCombatLoot(buyer.hero.combatLoot);
 loot.bag.leather=2;
 Object.assign(loot.island!.visitors.shelves.tailor,{stock:1,stockedAt:now-1});
 buyer.hero.combatLoot=JSON.stringify(loot);
 assert(marketOwnerAction(available,{action:'post',good:'leather',quantity:8,price:5},now-1).ok);
 await runSupplyContracts(parties,now,new Set(),save);
 assert.equal(islandDevelopment(buyer.hero).steward.contracts?.cargo?.quantity,2);
 assert.equal(marketStock(buyer.hero,islandDevelopment(buyer.hero),'leather'),2);
});

test('Steward favours a helpful kingdom at equal price but keeps cheaper and player-selected suppliers first',async()=>{for(const mode of ['equal','cheaper','selected']){const {buyer,seller}=setup(),trusted=party('trusted',2);edit(trusted,d=>{d.market.listings=[{id:1,good:'ironOre',quantity:20,price:3,createdAt:now-1}];d.market.nextId=2;});edit(buyer,d=>{recordAidTrust(d,trusted.id,'Helpful Kingdom','supplied',now-1);if(mode==='selected')d.steward.contracts!.partners=[{good:'ironOre',supplier:seller.id}];});if(mode==='cheaper')edit(seller,d=>{d.market.listings[0].price=2;});await runSupplyContracts([buyer,seller,trusted],now,new Set(),save);const d=islandDevelopment(buyer.hero);assert.equal(d.steward.contracts!.cargo!.supplier,mode==='equal'?trusted.id:seller.id,mode);if(mode==='equal')assert.match(d.supplyPartnerships!.links[0].status,/Trusted kingdom/);assert(d.economy.treasury>=176);}});
