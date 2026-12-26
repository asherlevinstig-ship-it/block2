import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {marketDayBlock,planMarketDay,advanceMarketDay} from './market-day';
import {marketDayPreparationLead} from './market-day-model';
import {marketDayTailorGoal,marketDayPreparationReserve,availableShelfStock,reserveShopStock,capitalTailorClaim,activeShopHolds,releaseShopStock} from './retail-stock-model';
import {shopReplenishment} from './shop-replenishment';
import {tailorLeatherPlan,runSupplyContracts,lodgeDemandByKingdom} from './kingdom-contracts';
import {readSupplyContracts} from './kingdom-contracts-model';
import {readCombatLoot} from './combat-loot';
import {recordTailorCash} from './hospitality-finance';
import {advanceSteward} from './kingdom-steward';import {advanceShopkeeper} from './shopkeepers';
import {worldDayEpoch,worldDayDurationMs} from './day-night';
import {advanceCapitalVisitors} from './capital-visitors';
import {buyKingdomGoods} from './kingdom-visits';
import {islandProjectEntrance} from './island-planning';
import {publicKingdomDetails} from './kingdom-map';
import {readHuntingLodge} from './hunting-lodge-model';
const at=1800000000000;
function town(){const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};Object.assign(d.steward,{enabled:true,reinvestShops:true,initializedAt:at,nextAt:at});d.economy.startedAt=at;d.economy.treasury=1000;d.economy.routeIncome=true;d.kingdom.reputation=90;d.population.happiness=90;d.meals=100;
 d.projects=[{id:'airship-dock',x:-28,z:701,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'tailor',x:28,z:708,rotation:0,wood:25,stone:10,builtAt:1,placedAt:1}];
 d.visitors.shelves.kitchen.stock=20;d.visitors.shelves.tailor.autoTarget=true;d.visitors.marketDay={nextAt:at+marketDayPreparationLead,sequence:2,last:{id:2,at:at-1,arrivals:11,served:11,sales:11,gold:60,treasury:60,wanted:{tailor:2}}};d.steward.contracts=readSupplyContracts({enabled:false,hourlyBudget:60,pricePercent:100,nextAt:at})!;recordTailorCash(d,at-1,100,0);
 for(let i=0;i<2;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{present:true,job:'rest',hunger:100,rest:100,happiness:90,lastAt:at,assignedAt:at,foodAt:at});}return d;}
const hero=(d=town())=>({wood:100,gold:0,x:0,z:707,combatLoot:JSON.stringify({version:1,island:d})});
test('Market Day orders leather early and does not let loss-saving shrink the cloak buffer',()=>{const d=town();assert.equal(marketDayTailorGoal(d,at-1),0);assert.equal(marketDayTailorGoal(d,at),4);assert.equal(shopReplenishment(d,'tailor',at).reserve,4);assert.equal(tailorLeatherPlan(hero(d),d,at).needed,4);d.visitors.shelves.tailor.autoTarget=false;d.visitors.shelves.tailor.target=0;assert.equal(marketDayTailorGoal(d,at),0);assert.equal(tailorLeatherPlan(hero(d),d,at).needed,0);});
test('four real cloaks are protected ahead of opening, surplus can sell, and the buffer releases for fair shoppers',()=>{const d=town();Object.assign(d.visitors.shelves.tailor,{stock:6,stockedAt:at});assert.equal(marketDayPreparationReserve(d,'tailor',at),4);assert.equal(availableShelfStock(d,'tailor',at),2);assert.equal(marketDayBlock(d,at),'');assert(planMarketDay(d,at+marketDayPreparationLead));d.visitors.shelves.tailor.stock=4;assert(advanceMarketDay(d,at+marketDayPreparationLead+90000));assert.equal(d.visitors.marketDay!.current!.phase,'open');assert.equal(availableShelfStock(d,'tailor',at+marketDayPreparationLead+90000),0);assert.equal(availableShelfStock(d,'tailor',at+marketDayPreparationLead+90000,undefined,d.visitors.marketDay!.current!.id),4);assert.equal(availableShelfStock(d,'tailor',at+marketDayPreparationLead+90000,undefined,999),0);});
test('an automatic public Tailor waits for real cloaks, while a manual or paused shop is respected',()=>{const d=town();d.visitors.shelves.tailor.stock=2;assert.equal(marketDayBlock(d,at),'Prepare 4 cloaks at the Tailor.');d.visitors.shelves.tailor.autoTarget=false;assert.equal(marketDayBlock(d,at),'');d.visitors.shelves.tailor.autoTarget=true;delete d.steward.reinvestShops;assert.equal(marketDayTailorGoal(d,at),0);});
test('funded leather is bought and delivered once, then the Steward assigns real cloak work without manual jobs',async()=>{
 const buyer={id:'buyer',key:'buyer',slot:0,hero:hero()},supplier=town();supplier.visitors.marketDay=undefined;delete supplier.steward.reinvestShops;supplier.market.listings=[{id:1,good:'leather',quantity:12,price:5,createdAt:at-1}];const seller={id:'seller',key:'seller',slot:1,hero:hero(supplier)},parties=[buyer,seller],save=async()=>{};
 await runSupplyContracts(parties,at,new Set(),save);let d=islandDevelopment(buyer.hero);assert.equal(d.steward.contracts!.cargo!.good,'leather');assert.equal(d.steward.contracts!.cargo!.gold,20);assert.equal(d.economy.treasury,980);assert.equal(d.visitors.shelves.tailor.stock,0);
 const arrive=d.steward.contracts!.cargo!.arriveAt;await runSupplyContracts(parties,arrive,new Set(),save);d=islandDevelopment(buyer.hero);assert.equal(readCombatLoot(buyer.hero.combatLoot).bag.leather,4);advanceSteward(buyer.hero,d,arrive);const i=d.residents.findIndex(w=>w.job==='shopkeeper'&&w.shopStore==='tailor');assert(i>=0);advanceShopkeeper(buyer.hero,d,i,arrive+30000);assert.equal(d.visitors.shelves.tailor.stock,1);assert.equal(readCombatLoot(buyer.hero.combatLoot).bag.leather,2);
});
test('in-flight leather is counted in funded production planning without booking a second cargo',async()=>{
 const d=town();d.steward.contracts!.cargo={id:1,good:'leather',quantity:2,gold:10,supplier:'seller',supplierName:'Seller',departAt:at,arriveAt:at+60000,from:{x:0,z:0},to:{x:0,z:880},state:'flying'};d.steward.contracts!.spending=[{at,gold:10}];
 const supplier=town();supplier.projects.push({id:'hunting-lodge',x:16,z:710,rotation:0,wood:35,stone:15,builtAt:1,placedAt:1});supplier.steward.enterprise={kind:'natural',enabled:true,leatherExports:true,startedAt:at,nextAt:at,work:0,crafted:0,listed:0,status:''};
 const buyer={id:'buyer',key:'buyer',slot:0,hero:hero(d)},seller={id:'seller',key:'seller',slot:1,hero:hero(supplier)},parties=[buyer,seller];
 assert((lodgeDemandByKingdom(parties,at).get('seller')??0)>0);const before=buyer.hero.combatLoot;await runSupplyContracts(parties,at+1,new Set(),async()=>{});assert.equal(buyer.hero.combatLoot,before);
 d.visitors.shelves.tailor.stock=4;buyer.hero=hero(d);assert.equal(lodgeDemandByKingdom(parties,at).get('seller')??0,0);
});
test('Market Day Tailor coverage can use rested automatic evening workers, respecting locked shifts',()=>{
 const night=worldDayEpoch+Math.ceil((at-worldDayEpoch)/worldDayDurationMs)*worldDayDurationMs+worldDayDurationMs*.8;
 for(const locked of [false,true]){const d=town();d.schedulesStartedAt=at;d.steward.nextAt=night;for(const w of d.residents){w.shift='day';w.managedShift=true;if(locked)w.shiftLocked=true;w.job='carpenter';w.assignedAt=night-600000;w.lastAt=night;w.foodAt=w.mealAt=night-180000;w.fedUntil=night+worldDayDurationMs;}
 const h=hero(d),book=readCombatLoot(h.combatLoot);book.bag.leather=8;h.combatLoot=JSON.stringify(book);advanceSteward(h,d,night);
 assert.equal(d.residents.some(w=>w.job==='shopkeeper'&&w.shopStore==='tailor'&&w.shift==='night'),!locked);
 }
});
test('a partly filled fair buffer still takes a smaller permitted leather shipment before selling out',async()=>{
 const d=town();d.visitors.shelves.tailor.stock=1;d.visitors.shelves.tailor.stockedAt=at;
 const supplier=town();delete supplier.steward.reinvestShops;supplier.visitors.marketDay=undefined;supplier.steward.enterprise={kind:'natural',enabled:true,leatherExports:true,leatherBatch:4,startedAt:at,nextAt:at,work:0,crafted:0,listed:0,status:''};supplier.projects.push({id:'hunting-lodge',x:16,z:710,rotation:0,wood:35,stone:15,builtAt:1,placedAt:1});supplier.huntingLodge=readHuntingLodge({leather:6})!;
 const buyer={id:'buyer',key:'buyer',slot:0,hero:hero(d)},seller={id:'seller',key:'seller',slot:1,hero:hero(supplier)};
 await runSupplyContracts([buyer,seller],at,new Set(),async()=>{});const b=islandDevelopment(buyer.hero),s=islandDevelopment(seller.hero);
 assert.equal(b.steward.contracts!.cargo!.quantity,2);assert.equal(b.steward.contracts!.cargo!.gold,10);assert.equal(s.huntingLodge!.leather,4);assert.equal(b.visitors.shelves.tailor.stock,1);
});
test('an active fair retains an evening Tailor for real shoppers even with a full buffer and a fresh off-duty job',()=>{
 const night=worldDayEpoch+Math.ceil((at-worldDayEpoch)/worldDayDurationMs)*worldDayDurationMs+worldDayDurationMs*.8,d=town();d.schedulesStartedAt=at;d.steward.nextAt=night;Object.assign(d.visitors.shelves.tailor,{stock:4,stockedAt:at});
 for(const w of d.residents){w.job='carpenter';w.assignedAt=night-30000;w.lastAt=night;w.shift='day';w.managedShift=true;w.foodAt=w.mealAt=night-180000;w.fedUntil=night+worldDayDurationMs;}
 assert(planMarketDay(d,night));const h=hero(d);advanceSteward(h,d,night);const worker=d.residents.find(w=>w.job==='shopkeeper'&&w.shopStore==='tailor');assert(worker);assert.equal(worker.shift,'night');assert.equal(d.visitors.shelves.tailor.stock,4);
 advanceSteward(h,d,night+60000);assert.equal(worker.job,'shopkeeper');assert.equal(worker.shopStore,'tailor');assert.equal(d.visitors.shelves.tailor.stock,4);
 advanceMarketDay(d,night+90000);advanceMarketDay(d,night+330000);advanceSteward(h,d,night+360000);assert(!d.residents.some(w=>w.job==='shopkeeper'&&w.shopStore==='tailor'));assert.equal(d.visitors.shelves.tailor.stock,4);
});
test('fair stock excludes routine household reservations while physical visiting players can still purchase it',()=>{
 const d=town();d.visitors.marketDay!.nextAt=at;Object.assign(d.visitors.shelves.tailor,{stock:4,stockedAt:at});assert(planMarketDay(d,at));advanceMarketDay(d,at+90000);const open=at+90001,id=d.visitors.marketDay!.current!.id;
 assert.equal(availableShelfStock(d,'tailor',open),0);assert.equal(availableShelfStock(d,'tailor',open,undefined,id),4);assert.equal(publicKingdomDetails('host',hero(d),open).shops.find(s=>s.id==='tailor')!.stock,4);
 assert(!reserveShopStock(d,{id:'household-trip',source:'household',store:'tailor',createdAt:open,expiresAt:open+120000}));
 const point=islandProjectEntrance(d.projects.find(p=>p.id==='tailor')!),host=hero(d),buyer={...hero(),...point,gold:100,health:100,rideMode:'off',castAt:0,woodcutTree:''};
 assert(buyKingdomGoods(buyer,host,{store:'tailor'},open,true).ok);assert.equal(buyer.gold,82);assert.equal(islandDevelopment(buyer).travelCloaks,1);assert.equal(islandDevelopment(host).visitors.shelves.tailor.stock,3);
});
test('a second Tailor stop is backed by its own stock hold and lost physical goods still produce a real missed checkout',()=>{
 let chosen:ReturnType<typeof town>|undefined,visitId=0;
 for(let seed=0;seed<40&&!chosen;seed++){const d=town();d.visitors.marketDay!.nextAt=at;d.projects.push({id:'bakery',x:-15,z:685,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1});Object.assign(d.visitors.shelves.bakery,{stock:20,stockedAt:at});Object.assign(d.visitors.shelves.tailor,{stock:4,stockedAt:at});d.visitors.startedAt=d.visitors.lastAt=at;d.visitors.nextWaveAt=at+90000;d.visitors.nextId=seed;assert(planMarketDay(d,at));advanceCapitalVisitors(hero(d),d,at+90000);
 const v=d.visitors.active.find(v=>v.marketDay&&v.tailorIntent);if(v){chosen=d;visitId=v.id;assert(activeShopHolds(d,at+90000).some(h=>h.id===capitalTailorClaim(v.id,v.arrivalAt)&&h.store==='tailor'));}}
 assert(chosen,'fixture must include a reserved second stop');const d=chosen,v=d.visitors.active.find(v=>v.id===visitId)!;d.visitors.shelves.tailor.stock=0;const h=hero(d);advanceCapitalVisitors(h,d,v.buyAt);assert(v.tailor);advanceCapitalVisitors(h,d,v.tailor.buyAt);assert.equal(v.tailor.outcome,'empty');assert((d.visitors.marketDay!.current!.wanted.tailor??0)>0);
});
test('ordinary visitors are not offered an unstocked second shop',()=>{
 const d=town();delete d.visitors.marketDay;d.projects.push({id:'bakery',x:-15,z:685,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1});Object.assign(d.visitors.shelves.bakery,{stock:20,stockedAt:at});d.visitors.shelves.tailor.stock=0;d.visitors.startedAt=d.visitors.lastAt=at;d.visitors.nextWaveAt=at+1;advanceCapitalVisitors(hero(d),d,at+1);assert(d.visitors.active.length>0);assert(!d.visitors.active.some(v=>v.tailorIntent));
});
test('existing cloak reservations are honoured while the fair buffer and surplus remain distinct',()=>{
 const d=town();Object.assign(d.visitors.shelves.tailor,{stock:6,stockedAt:at-1000});const old={id:'prior-customer',source:'capital',store:'tailor' as const,createdAt:at-10,expiresAt:at+marketDayPreparationLead+180000};assert(reserveShopStock(d,old));
 assert(planMarketDay(d,at+marketDayPreparationLead));const open=at+marketDayPreparationLead+90000;advanceMarketDay(d,open);assert.equal(availableShelfStock(d,'tailor',open),1);assert(availableShelfStock(d,'tailor',open,old.id)>0);
 d.visitors.shelves.tailor.stock--;releaseShopStock(d,old.id);assert.equal(availableShelfStock(d,'tailor',open),1);assert.equal(availableShelfStock(d,'tailor',open,undefined,d.visitors.marketDay!.current!.id),5);
});
test('automatic daytime preparation can hand off an expired night Kitchen role but respects locked shifts and readiness',()=>{
 const day=worldDayEpoch+Math.ceil((at-worldDayEpoch)/worldDayDurationMs)*worldDayDurationMs+worldDayDurationMs*.3;
 for(const scenario of ['ready','locked','tired']){const d=town();d.schedulesStartedAt=at;d.steward.nextAt=day;d.visitors.marketDay!.nextAt=day;d.visitors.shelves.kitchen.stock=0;
 for(const w of d.residents){w.job='shopkeeper';w.shopStore='kitchen';w.shift='night';w.managedShift=true;w.shiftLocked=scenario==='locked'?true:undefined;w.rest=scenario==='tired'?34:100;w.assignedAt=day-600000;w.lastAt=day;w.foodAt=w.mealAt=day-180000;w.fedUntil=day+worldDayDurationMs;}
 const h=hero(d),book=readCombatLoot(h.combatLoot);book.bag.leather=8;h.combatLoot=JSON.stringify(book);advanceSteward(h,d,day);assert.equal(d.residents.some(w=>w.job==='shopkeeper'&&w.shopStore==='tailor'&&w.shift==='day'),scenario==='ready',scenario);
 }
});
