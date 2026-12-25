import {advanceShopkeeper} from './shopkeepers';
import {publicKingdomDetails} from './kingdom-map';
import {purchaseMarketDay} from './market-day-purchase';
import {kingdomOrigin} from './kingdom-atlas';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {advanceCapitalVisitors,readVisitors,visitorGoods} from './capital-visitors';
import {planMarketDay,advanceMarketDay,marketDayBlock,marketDayPoint,buyMarketDayGood} from './market-day';
import {readMarketDay,marketDayDue,marketDayStocking,marketDayPreparationLead} from './market-day-model';
import {advanceSteward,stewardTasks} from './kingdom-steward';
import {retailDemandTarget,availableShelfStock,reserveShopStock,releaseShopStock,marketDayPreparationReserve,capitalShopClaim} from './retail-stock-model';
import {readCombatLoot} from './combat-loot';
const at=1800000000000;
function town(){const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.steward.enabled=true;d.steward.initializedAt=at;d.economy.startedAt=at;d.economy.treasury=1000;d.economy.routeIncome=true;d.kingdom.reputation=90;d.population.happiness=90;d.meals=100;d.vegetables=20;d.potions=10;
 for(let i=0;i<3;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{present:true,job:'rest',hunger:100,rest:100,happiness:90,lastAt:at,foodAt:at});}
 d.projects=[{id:'airship-dock',x:-28,z:701,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'potions',x:28,z:708,rotation:0,wood:25,stone:15,builtAt:1,placedAt:1}];
 for(const id of ['kitchen','potions'] as const){d.visitors.shelves[id].stock=20;d.visitors.shelves[id].stockedAt=at;}
 d.visitors.startedAt=d.visitors.lastAt=at;d.visitors.nextWaveAt=at+300000;return d;}
function owner(d=town()){return {x:-28,z:706.5,gold:200,wood:100,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};}
test('a Market Day requires stocked food and shops, meals, wages and safety without granting supplies',()=>{
 const d=town(),before=JSON.stringify(d),p={gold:0};assert.equal(marketDayBlock(d,at),'');assert(planMarketDay(d,at));assert.equal(d.meals,100);assert.equal(d.visitors.shelves.kitchen.stock,20);assert.equal(d.economy.treasury,1000);assert.equal(marketDayDue(d.visitors.marketDay),at+90000);assert(!planMarketDay(d,at+1));
 for(const reason of ['food','wages','shops','paused','reputation']){const x=JSON.parse(before);if(reason==='food')x.meals=0;if(reason==='wages')x.economy.treasury=0;if(reason==='shops')x.visitors.shelves.potions.stock=0;if(reason==='paused')x.steward.enabled=false;if(reason==='reputation')x.kingdom.reputation=0;assert(!planMarketDay(x,at),reason);assert.equal(x.visitors.marketDay,undefined);}
});
test('opening rechecks conditions and cancellation has no fake shoppers or gold',()=>{const d=town();planMarketDay(d,at);d.meals=0;assert(advanceMarketDay(d,at+90000));assert(!d.visitors.marketDay!.current);assert(d.visitors.marketDay!.last!.cancelled);assert.equal(d.visitors.marketDay!.last!.gold,0);assert(!planMarketDay(d,at+100000));});
test('preparation protects two real shelf goods, honours earlier customer holds and releases stock on opening',()=>{
 const d=town();d.visitors.shelves.kitchen.stock=3;d.visitors.shelves.potions.stock=1;
 const earlier={id:capitalShopClaim(7,at),source:'capital',store:'kitchen' as const,createdAt:at,expiresAt:at+180000};
 assert(reserveShopStock(d,earlier));assert(planMarketDay(d,at));assert.equal(marketDayPreparationReserve(d,'kitchen',at),2);assert.equal(availableShelfStock(d,'kitchen',at),0);
 assert.equal(availableShelfStock(d,'kitchen',at,earlier.id),3);assert.equal(availableShelfStock(d,'kitchen',at,'invented-claim'),0);
 assert(!reserveShopStock(d,{...earlier,id:'new'}));assert.equal(marketDayBlock(d,at),'');
 d.visitors.shelves.kitchen.stock--;releaseShopStock(d,earlier.id);assert.equal(availableShelfStock(d,'kitchen',at+1),0);
 assert(advanceMarketDay(d,at+90000));assert.equal(d.visitors.marketDay!.current!.phase,'open');assert.equal(availableShelfStock(d,'kitchen',at+90000),2);assert.equal(availableShelfStock(d,'potions',at+90000),1);
});
test('ordinary preparation shoppers cannot drain the final food and second-shop goods before the fair opens',()=>{
 const d=town(),h={gold:200};d.visitors.shelves.kitchen.stock=2;d.visitors.shelves.potions.stock=2;d.visitors.nextWaveAt=at+1;
 assert(planMarketDay(d,at));advanceCapitalVisitors(h,d,at+89999);assert.equal(d.visitors.shelves.kitchen.stock,2);assert.equal(d.visitors.shelves.potions.stock,2);assert.equal(d.visitors.income,0);
 advanceCapitalVisitors(h,d,at+90000);assert.equal(d.visitors.marketDay!.current!.phase,'open');assert(d.visitors.active.some(v=>v.marketDay===1));
 advanceCapitalVisitors(h,d,at+600000);const r=d.visitors.marketDay!.last!;assert(!r.cancelled);assert(r.arrivals>0);assert(r.gold>0);assert.equal(r.treasury,r.gold);
});
test('preparation reserve permits excess stock sales and disappears after cancellation without granting goods',()=>{
 const d=town();d.visitors.shelves.kitchen.stock=5;assert(planMarketDay(d,at));assert.equal(availableShelfStock(d,'kitchen',at),3);assert.equal(marketDayPreparationReserve(d,'kitchen',at-1),0);
 d.meals=0;advanceMarketDay(d,at+90000);assert.equal(availableShelfStock(d,'kitchen',at+90000),5);assert.equal(marketDayPreparationReserve(d,'kitchen',at+90000),0);assert.equal(d.visitors.shelves.kitchen.stock,5);
});
test('actual visitor shopping fills a durable report, stays bounded, and replays neither income nor stock',()=>{
 const d=town(),h={gold:200};planMarketDay(d,at);let max=0;for(let i=1;i<=30;i++){advanceCapitalVisitors(h,d,at+i*30000);max=Math.max(max,d.visitors.active.length);}
 const r=d.visitors.marketDay!.last!;assert(r.arrivals>0);assert(r.served>0);assert(r.sales>=r.served);assert(r.gold>0);assert.equal(r.treasury,r.gold);assert.equal(d.visitors.marketDay!.current,undefined);assert(max<=6);
 assert.equal(d.visitors.income,d.economy.treasury-1000);const before=JSON.stringify(d);const purse=h.gold;assert(!advanceCapitalVisitors(h,d,at+900000));assert.equal(JSON.stringify(d),before);assert.equal(h.gold,purse);
 const restored=readVisitors(d.visitors);assert.deepEqual(restored.marketDay,d.visitors.marketDay);
});
test('incremental and offline visitor clocks report the same paid sales and finite remaining stock',()=>{const a=town(),b=structuredClone(a),ha={gold:200},hb={gold:200};planMarketDay(a,at);planMarketDay(b,at);for(let i=1;i<=30;i++)advanceCapitalVisitors(ha,a,at+i*30000);advanceCapitalVisitors(hb,b,at+900000);assert.deepEqual(a.visitors,b.visitors);assert.equal(a.economy.treasury,b.economy.treasury);assert.equal(ha.gold,hb.gold);});
test('missed requests record real checkout failures rather than expected sales',()=>{const d=town(),h={gold:200};planMarketDay(d,at);advanceCapitalVisitors(h,d,at+90001);const visit=d.visitors.active.find(v=>v.marketDay)!;assert(visit);d.visitors.shelves[visit.store].stock=0;advanceCapitalVisitors(h,d,visit.buyAt);const e=d.visitors.marketDay!.current!;assert((e.wanted[visit.store]??0)>0);assert(e.served<e.arrivals);});
test('Steward preparation raises replenishment targets while respecting explicit pauses and food emergencies',()=>{const d=town();planMarketDay(d,at);d.visitors.shelves.potions.stock=0;assert(retailDemandTarget(d,'potions',at)>=6);const tasks=stewardTasks(owner(d),d,at);assert(tasks.some(t=>t.job==='shopkeeper'&&t.store==='potions'&&t.priority>=97&&/Market Day/.test(t.reason)));d.visitors.shelves.potions.autoTarget=false;d.visitors.shelves.potions.target=2;assert.equal(retailDemandTarget(d,'potions',at),2);d.meals=0;assert(stewardTasks(owner(d),d,at)[0].priority>=100);});
test('an overdue postponed fair requests real restocking before it has enough shops to schedule',()=>{
 const d=town();planMarketDay(d,at);d.visitors.shelves.potions.stock=0;advanceMarketDay(d,at+90000);assert(d.visitors.marketDay!.last!.cancelled);
 const due=d.visitors.marketDay!.nextAt;assert(!marketDayStocking(d.visitors.marketDay,due-marketDayPreparationLead-1));assert(marketDayStocking(d.visitors.marketDay,due));
 assert.equal(marketDayBlock(d,due),'Stock a food shop and one other shop.');assert(retailDemandTarget(d,'potions',due)>=6);
 const h=owner(d),tasks=stewardTasks(h,d,due);assert(tasks.some(t=>t.job==='shopkeeper'&&t.store==='potions'&&t.priority>=97&&/Market Day/.test(t.reason)));
 d.steward.nextAt=due;advanceSteward(h,d,due);assert(d.residents.some(w=>w.job==='shopkeeper'&&w.shopStore==='potions'));assert.equal(d.visitors.shelves.potions.stock,0);assert.equal(d.potions,10);
 d.visitors.shelves.potions.autoTarget=false;d.visitors.shelves.potions.target=0;assert.equal(retailDemandTarget(d,'potions',due),0);assert(!stewardTasks(h,d,due).some(t=>t.job==='shopkeeper'&&t.store==='potions'));
 d.meals=0;assert(stewardTasks(h,d,due)[0].priority>=100);
});
test('personal merchant purchases consume one shared offer and exact personal gold, never treasury income',()=>{
 const d=town();planMarketDay(d,at);advanceMarketDay(d,at+90000);const h=owner(d),point=marketDayPoint(d)!;h.x=point.x;h.z=point.z;const treasury=d.economy.treasury;
 assert(buyMarketDayGood(h,h,{event:1,item:'sabre'},at+90001).ok);assert.equal(h.gold,110);assert.equal(readCombatLoot(h.combatLoot).bag.sabre,1);assert.equal(readCombatLoot(h.combatLoot).kept.sabre,1);assert.equal(islandDevelopment(h).economy.treasury,treasury);
 const before=h.combatLoot;assert(!buyMarketDayGood(h,h,{event:1,item:'sabre'},at+90002).ok);assert.equal(h.combatLoot,before);assert(!buyMarketDayGood(h,h,{event:2,item:'scrap'},at+90002).ok);
 h.x+=40;assert(!buyMarketDayGood(h,h,{event:1,item:'scrap'},at+90002).ok);assert.equal(h.gold,110);
});
test('two visiting players cannot buy the same bundle and host and buyer inventories stay separate',()=>{const d=town();planMarketDay(d,at);advanceMarketDay(d,at+90000);const host=owner(d),a=owner(),b=owner(),point=marketDayPoint(d)!;Object.assign(a,point);Object.assign(b,point);const stock=readCombatLoot(host.combatLoot).bag.leather;assert(buyMarketDayGood(a,host,{event:1,item:'leather'},at+100000).ok);assert.equal(readCombatLoot(a.combatLoot).bag.leather,6);assert.equal(readCombatLoot(host.combatLoot).bag.leather,stock);assert(!buyMarketDayGood(b,host,{event:1,item:'leather'},at+100001).ok);assert.equal(b.gold,200);});
test('normalization rejects malformed event clocks and bounds merchant stock',()=>{const d=town();planMarketDay(d,at);const raw=structuredClone(d.visitors.marketDay!);raw.current!.stock.sabre=99;assert.equal(readMarketDay(raw)!.current!.stock.sabre,1);raw.current!.endsAt++;assert.equal(readMarketDay(raw)!.current,undefined);});

test('shared purchases save both participants before committing and failed saves preserve gold and stock',async()=>{
 const d=town();planMarketDay(d,at);advanceMarketDay(d,at+90000);const host={key:'host',slot:7,hero:owner(d)},buyer={key:'buyer',slot:1,hero:owner()},point=marketDayPoint(d)!,o=kingdomOrigin(7);buyer.hero.x=o.x+point.x;buyer.hero.z=o.z+point.z-700;const locks=new Set<string>(),before=JSON.stringify([host,buyer]);
 const failed=await purchaseMarketDay(buyer,host,{event:1,item:'scrap'},locks,async rows=>{assert.equal(rows.length,2);throw Error('disk');},at+100000);assert(!failed.ok);assert.equal(JSON.stringify([host,buyer]),before);assert.equal(locks.size,0);
 const success=await purchaseMarketDay(buyer,host,{event:1,item:'scrap'},locks,async rows=>{assert.equal(rows.length,2);assert.equal(rows[0][1].x,buyer.hero.x);assert.equal(buyer.hero.gold,200);assert.equal(islandDevelopment(host.hero).visitors.marketDay!.current!.stock.scrap,1);},at+100001);assert(success.ok);assert.equal(buyer.hero.gold,180);assert.equal(readCombatLoot(buyer.hero.combatLoot).bag.scrap,4);assert.equal(islandDevelopment(host.hero).visitors.marketDay!.current!.stock.scrap,0);
});
test('concurrent buyers cannot oversell a merchant offer',async()=>{
 const d=town();planMarketDay(d,at);advanceMarketDay(d,at+90000);const h=owner(d),host={key:'host',slot:0,hero:h},point=marketDayPoint(d)!,a={key:'a',slot:0,hero:owner()},b={key:'b',slot:0,hero:owner()};Object.assign(a.hero,point);Object.assign(b.hero,point);const locks=new Set<string>();let done:()=>void=()=>{};const waiting=new Promise<void>(r=>done=r);
 const first=purchaseMarketDay(a,host,{event:1,item:'leather'},locks,()=>waiting,at+100000);const second=await purchaseMarketDay(b,host,{event:1,item:'leather'},locks,async()=>{},at+100000);assert(!second.ok);assert.equal(b.hero.gold,200);done();assert((await first).ok);assert.equal(locks.size,0);
});

test('the Steward assigns an available resident to actual Market Day restocking without manual job selection',()=>{
 const d=town();planMarketDay(d,at);d.visitors.shelves.potions.stock=0;d.steward.nextAt=at;const h=owner(d);advanceSteward(h,d,at);assert(d.residents.some(w=>w.job==='shopkeeper'&&w.shopStore==='potions'));assert(d.steward.events.some(e=>e.job==='shopkeeper'&&/Market Day/.test(e.reason)));assert.equal(d.visitors.shelves.potions.stock,0);assert.equal(d.potions,10);const i=d.residents.findIndex(w=>w.job==='shopkeeper'&&w.shopStore==='potions');advanceShopkeeper(h,d,i,at+30000);assert.equal(d.visitors.shelves.potions.stock,1);assert.equal(d.potions,9);
});

test('public map advertises only event times and Dock location, not treasury or private stock',()=>{const d=town();planMarketDay(d,at);const details=publicKingdomDetails('host',owner(d),at);assert(details.marketDay);assert.equal(details.marketDay.startsAt,at+90000);assert.deepEqual(Object.keys(details.marketDay).sort(),['endsAt','phase','startsAt','x','z']);assert.equal(publicKingdomDetails('host',owner(d),at+400000).marketDay,undefined);});
