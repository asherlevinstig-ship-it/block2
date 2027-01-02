import {shopReplenishment} from './shop-replenishment';
import {buyKingdomGoods} from './kingdom-visits';import {islandProjectEntrance} from './island-planning';
import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {restockBakery,breadReserve,advanceBreadWork,bakeryProductionGoal} from './breadworks';
import {startHouseholdShopping,advanceHouseholdShopping} from './household-shopping';
import {advanceCapitalVisitors,startVisitorCommerce,visitorDemand} from './capital-visitors';
import {bakeryVisitorUpdate,tailorVisitorTrade,recordTailorCash} from './hospitality-finance';
import {visitorShuttlePose} from './visitor-shuttle';
import {worldDayDurationMs} from './day-night';
import {visitorItinerary,visitorPose} from './visitor-itinerary';
import {advanceShopkeeper} from './shopkeepers';
import {advanceSteward,stewardAction,stewardTasks} from './kingdom-steward';
import {reserveShopStock,availableShelfStock} from './retail-stock-model';
const at=1000000;
function fixture(){const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:0};d.cottages[0].wood=20;d.cottages[0].builtAt=1;d.residents.forEach(w=>w.present=false);Object.assign(d.residents[0],{present:true,job:'rest',savings:30,hunger:100,rest:100,foodAt:at,lastAt:at,assignedAt:at});d.population.households=1;d.population.happiness=40;d.population.startedAt=d.population.lastAt=at;d.economy.startedAt=at;d.economy.treasury=100;d.economy.routeIncome=true;d.kingdom.reputation=90;d.projects=[{id:'bakery',x:15,z:675,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1},{id:'airship-dock',x:-9,z:675,rotation:0,wood:45,stone:25,builtAt:1,placedAt:1}];d.bread=20;return d;}
test('paid baking restocks real surplus, retaining resident bread and shelf bounds',()=>{const d=fixture(),before=d.bread;assert.equal(restockBakery(d,at),5);assert.equal(d.bread+d.visitors.shelves.bakery.stock,before);assert(d.bread>=breadReserve(d));assert.equal(restockBakery(d,at),0);d.visitors.shelves.bakery.stock=0;d.bread=breadReserve(d);assert.equal(restockBakery(d,at),0);d.bread=99;d.visitors.shelves.bakery.target=20;assert.equal(restockBakery(d,at),20);assert.equal(d.visitors.shelves.bakery.stock,20);});
test('fixed or paused shelves stay under player control and legacy stock starts empty',()=>{const d=fixture();d.visitors.shelves.bakery.autoTarget=false;assert.equal(restockBakery(d,at),0);d.visitors.shelves.bakery.autoTarget=true;d.visitors.shelves.bakery.target=0;assert.equal(restockBakery(d,at),0);assert.equal(readIslandDevelopment({visitors:{shelves:{kitchen:{stock:3}}}}).visitors.shelves.bakery.stock,0);});
test('a funded household walks to the Bakery and brings two paid meal portions home without creating gold',()=>{const d=fixture();restockBakery(d,at);startHouseholdShopping(d,at);d.population.shopping.wallet=20;const total=()=>d.economy.treasury+d.population.shopping.wallet+d.residents.reduce((n,w)=>n+w.savings,0),before=total();advanceHouseholdShopping(d,at+300000);const t=d.population.shopping.trip!;assert.equal(t.store,'bakery');assert(t.buyAt>t.startAt&&t.endAt>t.buyAt);const stock=d.visitors.shelves.bakery.stock;advanceHouseholdShopping(d,t.buyAt-1);assert.equal(d.population.shopping.sales,0);advanceHouseholdShopping(d,t.buyAt);assert.equal(t.outcome,'bought');assert.equal(t.paid,6);assert.equal(d.population.shopping.packedMeals,2);assert.equal(d.visitors.shelves.bakery.stock,stock-1);assert.equal(total(),before);const restored=readIslandDevelopment(d);advanceHouseholdShopping(restored,t.buyAt);assert.equal(restored.population.shopping.sales,1);assert.equal(restored.population.shopping.trip?.store,'bakery');});
for(const reason of ['stock','price','closed','funds'] as const)test('Bakery household checkout rechecks '+reason+' without losing gold',()=>{const d=fixture();restockBakery(d,at);startHouseholdShopping(d,at);d.population.shopping.wallet=20;advanceHouseholdShopping(d,at+300000);const t=d.population.shopping.trip!;if(reason==='stock')d.visitors.shelves.bakery.stock=0;if(reason==='price')d.visitors.shelves.bakery.price=18;if(reason==='closed')d.projects=d.projects.filter(p=>p.id!=='bakery');if(reason==='funds')d.population.shopping.wallet=0;const money=d.economy.treasury+d.population.shopping.wallet;advanceHouseholdShopping(d,t.buyAt);assert.notEqual(t.outcome,'bought');assert.equal(d.economy.treasury+d.population.shopping.wallet,money);assert.equal(d.population.shopping.packedMeals,0);});
test('capital visitors buy a reserved loaf at its real Bakery and leave on a visible return route exactly once',()=>{const d=fixture(),h={x:8,z:704,wood:100,gold:10,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:''};restockBakery(d,at);h.combatLoot=JSON.stringify({version:1,island:d});startVisitorCommerce(h,at);const v=islandDevelopment(h);assert(visitorDemand(v,at).size>0);advanceCapitalVisitors(h,v,at+120000);const t=v.visitors.active[0];assert.equal(t.store,'bakery');const plan=visitorItinerary(v,t);assert(plan.reachable);const early=visitorPose(t,plan,t.arrivalAt+1000),later=visitorPose(t,plan,t.arrivalAt+20000);assert(Math.hypot(early.x-later.x,early.z-later.z)>1);const stock=v.visitors.shelves.bakery.stock,treasury=v.economy.treasury;advanceCapitalVisitors(h,v,t.buyAt);assert.equal(t.outcome,'bought');assert.equal(v.visitors.shelves.bakery.stock,stock-1);assert.equal(v.economy.treasury,treasury+6);assert.equal(v.visitors.receipts.at(-1)?.gold,6);advanceCapitalVisitors(h,v,t.buyAt);assert.equal(v.economy.treasury,treasury+6);assert(visitorPose(t,visitorItinerary(v,t),t.buyAt+30000).visible);advanceCapitalVisitors(h,v,t.endAt);assert(!v.visitors.active.some(a=>a.id===t.id));});
test('Bakery reservations survive saving and prevent another shopper stealing promised stock',()=>{const d=fixture();restockBakery(d,at);d.visitors.shelves.bakery.stock=1;assert(reserveShopStock(d,{id:'test',source:'test',store:'bakery',createdAt:at,expiresAt:at+60000}));const saved=readIslandDevelopment(d);assert.equal(availableShelfStock(saved,'bakery',at),0);assert.equal(availableShelfStock(saved,'bakery',at,'test'),1);});
test('Shopkeeper work moves a loaf once from unprotected stock and preserves saved Bakery assignment',()=>{const d=fixture(),h={wood:50,combatLoot:''};d.residents[0].job='shopkeeper';d.residents[0].shopStore='bakery';advanceShopkeeper(h,d,0,at);assert.equal(d.bread,19);assert.equal(d.visitors.shelves.bakery.stock,1);assert.equal(readIslandDevelopment(d).residents[0].shopStore,'bakery');d.bread=breadReserve(d);advanceShopkeeper(h,d,0,at+30000);assert.equal(d.visitors.shelves.bakery.stock,1);});
test('automatic production plans beyond the local reserve when Bakery shelves need stock',()=>{const d=fixture();d.bread=breadReserve(d);d.flour=8;assert(bakeryProductionGoal(d,at)>d.bread);const h={wood:100,combatLoot:''};assert(stewardTasks(h,d,at).some(t=>t.job==='baker'));advanceBreadWork(d,'baker',at);advanceBreadWork(d,'baker',at+30000);assert(d.visitors.shelves.bakery.stock>0);assert.equal(d.bread,breadReserve(d));});

test('visiting players receive bread and an overflowing inventory cannot lose money',()=>{const d=fixture();restockBakery(d,at);const host={combatLoot:JSON.stringify({version:1,island:d})},q=islandProjectEntrance(d.projects[0]),buyer={...q,gold:20,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:''};assert(buyKingdomGoods(buyer,host,{store:'bakery'},at,true).ok);assert.equal(islandDevelopment(buyer).bread,1);assert.equal(islandDevelopment(buyer).travelCloaks,0);assert.equal(buyer.gold,14);const inv=islandDevelopment(buyer);inv.bread=4294967295;buyer.combatLoot=JSON.stringify({version:1,island:inv});const before=JSON.stringify([buyer,host]);assert(!buyKingdomGoods(buyer,host,{store:'bakery'},at+1,true).ok);assert.equal(JSON.stringify([buyer,host]),before);});


test('the Steward reports real capital Bakery sales and explains a failed checkout',()=>{
 const d=fixture(),hero={gold:20};
 restockBakery(d,at);
 Object.assign(d.visitors,{startedAt:at,lastAt:at,nextWaveAt:at+120000});
 assert.equal(visitorShuttlePose(d,at+115000)?.phase,'arriving');
 advanceCapitalVisitors(hero,d,at+120000);
 const [first,second]=d.visitors.active;
 assert(first&&second);
 assert.equal(visitorShuttlePose(d,first.arrivalAt)?.phase,'docked');
 assert.equal(bakeryVisitorUpdate(d,first.buyAt-1),'');
 advanceCapitalVisitors(hero,d,first.buyAt);
 assert.equal(d.visitors.receipts.at(-1)?.treasuryGold,6);
 assert.equal(bakeryVisitorUpdate(d,first.buyAt),'One visitor bought bread today. 6 gold went to the treasury.');
 d.visitors.shelves.bakery.stock=0;
 advanceCapitalVisitors(hero,d,second.buyAt);
 assert.equal(second.outcome,'empty');
 const saved=readIslandDevelopment(d);
 assert.equal(bakeryVisitorUpdate(saved,second.buyAt),
  'One visitor bought bread today. 6 gold went to the treasury. '+second.name+' left without bread because the bread sold out.');
 saved.visitors.receipts=[];
 assert.equal(bakeryVisitorUpdate(saved,second.buyAt),'One visitor bought bread today. 6 gold went to the treasury.');
 assert.equal(bakeryVisitorUpdate(saved,second.buyAt+worldDayDurationMs),'');
 assert(d.bread>=breadReserve(d));
});


function visitorRouteFixture(){
 const d=fixture();
 d.projects.push({id:'tailor',x:15,z:707,rotation:0,wood:100,stone:100,builtAt:1,placedAt:1});
 restockBakery(d,at);
 // A second stop is offered only when a cloak can actually be reserved.
 d.visitors.shelves.tailor.stock=1;
 Object.assign(d.visitors,{startedAt:at,lastAt:at,nextWaveAt:at+120000,nextId:0});
 const h={x:8,z:704,wood:100,gold:20,combatLoot:''};
 advanceCapitalVisitors(h,d,at+120000);
 const trip=d.visitors.active.find(v=>v.tailorIntent);
 assert(trip,'A stocked, reachable Tailor should reserve a cloak for the Bakery shopper');
 d.visitors.active=d.visitors.active.filter(v=>v.id===trip.id);
 advanceCapitalVisitors(h,d,trip.buyAt);
 assert(trip.tailor);
 return {d,h,trip};
}

test('a Bakery shopper can spend the rest of one purse at the Tailor across a save',()=>{
 const {d,h,trip}=visitorRouteFixture();
 const stop=trip.tailor!,before=d.economy.treasury;
 d.visitors.shelves.tailor.stock=1;
 d.visitors.shelves.tailor.stockedAt=trip.buyAt;
 const pose=visitorPose(trip,visitorItinerary(d,trip),trip.buyAt+10000);
 assert.equal(pose.phase,'Walking to the Tailor');
 const saved=readIslandDevelopment(d);
 advanceCapitalVisitors(h,saved,stop.buyAt-1);
 assert.equal(saved.visitors.shelves.tailor.stock,1);
 advanceCapitalVisitors(h,saved,stop.buyAt);
 const returned=saved.visitors.active.find(v=>v.id===trip.id)!;
 assert.equal(returned.tailor?.outcome,'bought');
 assert.equal(returned.paid+(returned.tailor?.paid??0),24);
 assert(returned.budget>=24);
 assert.equal(saved.economy.treasury,before+18);
 assert.equal(saved.visitors.shelves.tailor.stock,0);
 advanceCapitalVisitors(h,saved,stop.buyAt);
 assert.equal(saved.economy.treasury,before+18);
 assert.match(visitorPose(returned,visitorItinerary(saved,returned),stop.buyAt+1000).phase,/Bought bread and a cloak/);
 assert.deepEqual(tailorVisitorTrade(saved,stop.buyAt),{sales:1,gold:18,misses:0,soldOut:0,cloakGold:18,leatherCost:0});
});

test('a second checkout rejects prices above the remaining purse',()=>{
 const {d,h,trip}=visitorRouteFixture();
 const stop=trip.tailor!;
 Object.assign(d.visitors.shelves.tailor,{stock:1,stockedAt:trip.buyAt,price:trip.budget-trip.paid+1});
 const before=d.economy.treasury;
 advanceCapitalVisitors(h,d,stop.buyAt);
 assert.equal(stop.outcome,'expensive');
 assert.equal(d.economy.treasury,before);
 assert.equal(d.visitors.shelves.tailor.stock,1);
 assert.equal(tailorVisitorTrade(d,stop.buyAt).misses,1);
});

test('profitable reinvestment adds a small automatic buffer after a sellout and honours the gold reserve',()=>{
 const {d,h,trip}=visitorRouteFixture();
 const stop=trip.tailor!;
 d.visitors.shelves.tailor.stock=0;
 advanceCapitalVisitors(h,d,stop.buyAt);
 assert.equal(stop.outcome,'empty');
 d.steward.enabled=true;
 d.economy.treasury=1000;
 recordTailorCash(d,stop.buyAt,18,10);
 h.combatLoot=JSON.stringify({version:1,island:d});
 const standard=shopReplenishment(d,'tailor',stop.buyAt).target;
 assert(stewardAction(h,{action:'visitor-reinvestment',enabled:true},stop.buyAt).ok);
 const saved=islandDevelopment(h);
 assert.equal(shopReplenishment(saved,'tailor',stop.buyAt).target,standard+2);
 assert.equal(saved.economy.treasury,1000);
 saved.economy.treasury=saved.steward.reserve;
 assert.equal(shopReplenishment(saved,'tailor',stop.buyAt).target,standard);
 saved.economy.treasury=1000;
 saved.visitors.shelves.tailor.autoTarget=false;
 assert.equal(shopReplenishment(saved,'tailor',stop.buyAt).target,saved.visitors.shelves.tailor.target);
 assert(stewardAction(h,{action:'visitor-reinvestment',enabled:false},stop.buyAt).ok);
 assert.equal(islandDevelopment(h).steward.reinvestShops,undefined);
});
