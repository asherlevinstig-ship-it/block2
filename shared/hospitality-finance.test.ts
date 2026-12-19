import test from 'node:test';
import assert from 'node:assert/strict';
import {islandDevelopment,readIslandDevelopment} from './island-development';
import {hospitalityFinanceView,recordHospitality,readHospitalityFinance,recordTailorCash,tailorProfit} from './hospitality-finance';
import {advanceCapitalVisitors} from './capital-visitors';
import {advanceInnWork} from './kingdom-inn';
import {advanceBreadWork} from './breadworks';
import {accrueResidentWages,advanceResidentEconomy,settleResidentArrears} from './resident-economy';
import {advanceResidentFood} from './island-food';
import {collectMarketPurchase} from './kingdom-market';
const at=1800000000000;

function fixture(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};
 d.projects=[{id:'airship-dock',x:14,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'bakery',x:28,z:675,rotation:0,wood:50,stone:25,builtAt:at,placedAt:1},{id:'inn',x:-28,z:675,rotation:0,wood:60,stone:30,builtAt:1,placedAt:1}];
 d.cottages[0].wood=20;d.cottages[0].builtAt=1;
 Object.assign(d.residents[0],{present:true,job:'innkeeper',hunger:100,rest:100,migration:'',assignedAt:at});
 d.residents.slice(1).forEach(w=>w.present=false);
 d.economy.startedAt=at;d.economy.nextPayAt=at+300000;d.economy.treasury=100;
 d.visitors.startedAt=d.visitors.lastAt=at;d.visitors.nextWaveAt=at+3600000;
 d.meals=8;return d;
}
const owner=(d:ReturnType<typeof fixture>)=>({x:3,z:706,health:100,rideMode:'off',castAt:0,woodcutTree:'',gold:50,wood:0,combatLoot:JSON.stringify({version:1,island:d})});

test('paid Bakery and Inn checkout record money once, including repeat purchases and actual food used',()=>{
 const d=fixture(),hero=owner(d);
 assert(advanceInnWork(d,at+1000));assert(advanceInnWork(d,at+2000));
 d.flour=2;assert(advanceBreadWork(d,'baker',at+3000));assert(advanceBreadWork(d,'baker',at+4000));
 d.visitors.shelves.bakery.stock=1;d.visitors.shelves.bakery.price=5;
 d.visitors.active=[{id:4,name:'Ada',store:'bakery',budget:20,returning:true,arrivalAt:at,buyAt:at+60000,endAt:at+105000,outcome:'pending',paid:0}];
 advanceCapitalVisitors(hero,d,at+60000);assert(d.visitors.active[0].lodging);
 advanceCapitalVisitors(hero,d,at+60000);
 const report=hospitalityFinanceView(readIslandDevelopment(d),at+60000);
 assert.equal(report.spending,11);assert.equal(report.kept,11);assert.equal(report.bookings,1);assert.equal(report.repeatSales,1);
 assert.equal(report.flour,2);assert.equal(report.suppers,1);assert.equal(d.economy.treasury,111);
});

test('sales routed to the character count as spending and do not inflate treasury gold kept',()=>{
 const d=fixture(),hero=owner(d);d.economy.routeIncome=false;d.visitors.shelves.bakery.stock=1;
 d.visitors.active=[{id:4,name:'Ada',store:'bakery',budget:10,arrivalAt:at,buyAt:at+60000,endAt:at+105000,outcome:'pending',paid:0}];
 advanceCapitalVisitors(hero,d,at+60000);
 const v=hospitalityFinanceView(d,at+60000);
 assert.equal(v.spending,6);assert.equal(v.credited,0);assert.equal(v.kept,0);assert.equal(hero.gold,56);
});

test('mixed wages keep their hospitality share across a job change, debt and a reload',()=>{
 let d=fixture();const w=d.residents[0];w.job='baker';w.wageCursor=at;
 accrueResidentWages(d,0,at+150000);w.job='wood';w.assignedAt=at+150000;
 d.economy.treasury=0;advanceResidentEconomy(d,at+300000);
 assert.equal(w.arrears,3);assert.equal(hospitalityFinanceView(d,at+300000).wages,0);
 d=readIslandDevelopment(d);d.economy.treasury=3;
 settleResidentArrears(d,at+310000,1);assert.equal(hospitalityFinanceView(d,at+310000).wages,.5);
 d=readIslandDevelopment(d);settleResidentArrears(d,at+320000);
 assert.equal(hospitalityFinanceView(d,at+320000).wages,1.5);assert.equal(d.economy.wagesPaid,3);
});

test('paid flour enters service costs while purchased meals remain a separate shared expense',()=>{
 const d=fixture(),s=fixture();s.market.listings=[{id:1,good:'flour',quantity:2,price:5,createdAt:1},{id:2,good:'meals',quantity:1,price:7,createdAt:1}];
 const buyer=owner(d),seller=owner(s);
 assert(collectMarketPurchase(buyer as any,seller as any,{listing:1,quantity:2,price:5,seq:1},at+1000).ok);
 assert(collectMarketPurchase(buyer as any,seller as any,{listing:2,quantity:1,price:7,seq:2},at+2000).ok);
 assert(!collectMarketPurchase(buyer as any,seller as any,{listing:2,quantity:1,price:7,seq:2},at+2000).ok);
 const v=hospitalityFinanceView(islandDevelopment(buyer),at+2000);
 assert.equal(v.supplies,10);assert.equal(v.sharedSupplies,7);assert.equal(v.kept,-10);assert.equal(buyer.gold,33);
});

test('meal checks reflect actual shortages and four-hour buckets remain bounded',()=>{
 const d=fixture();d.meals=0;
 assert(advanceResidentFood(d,0,at+300000));assert(!advanceResidentFood(d,0,at+300000));
 assert.equal(hospitalityFinanceView(d,at+300000).missedMeals,1);
 for(let i=2;i<55;i++)recordHospitality(d,at+i*300000,{bakerySales:7,credited:7});
 assert.equal(d.economy.hospitality?.buckets.length,48);
 const saved=readHospitalityFinance(JSON.parse(JSON.stringify(d.economy.hospitality)))!;
 assert.equal(saved.buckets.length,48);assert.equal(hospitalityFinanceView(d,at+54*300000).missedMeals,0);
});


test('Tailor profit charges only its paid wage share through a job change, arrears and reload',()=>{
 let d=fixture();
 d.projects.push({id:'tailor',x:14,z:697,rotation:0,wood:25,stone:10,builtAt:1,placedAt:1});
 const worker=d.residents[0];
 worker.job='shopkeeper';worker.shopStore='tailor';worker.wageCursor=at;
 recordTailorCash(d,at+1,18,15);
 accrueResidentWages(d,0,at+150000);
 worker.job='wood';delete worker.shopStore;worker.assignedAt=at+150000;
 d.economy.treasury=0;
 advanceResidentEconomy(d,at+300000);
 assert.equal(worker.arrears,3);
 assert.equal(tailorProfit(d,at+300000).wages,0);
 d=readIslandDevelopment(d);d.economy.treasury=3;
 settleResidentArrears(d,at+310000,1);
 assert.equal(tailorProfit(d,at+310000).wages,.5);
 d=readIslandDevelopment(d);
 settleResidentArrears(d,at+320000);
 const before=JSON.stringify(d),report=tailorProfit(d,at+320000);
 assert.equal(report.sales,18);assert.equal(report.leather,15);
 assert.equal(report.wages,1.5);assert.equal(report.profit,1.5);assert.equal(report.state,'profit');
 assert.equal(hospitalityFinanceView(d,at+320000).wages,0);
 assert.equal(JSON.stringify(d),before);
 recordTailorCash(d,at+330000,0,5);
 assert.equal(tailorProfit(d,at+330000).state,'loss');
 assert.match(tailorProfit(d,at+330000).explanation,/leather/);
 assert.equal(tailorProfit(d,at+2400000).profit,0);
});
