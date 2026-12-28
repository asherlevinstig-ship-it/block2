import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {readSupplyContracts} from './kingdom-contracts-model';
import {runSupplyContracts,contractNeeds,type ContractParty} from './kingdom-contracts';
import {automaticSupplySpare,observeTradeBuildings,repeatTradeView,repeatTradeProduction} from './steward-repeat-trade';
import {advanceResidents} from './resident-jobs';
import {islandBuildingTypes} from './island-planning';

const at=1800000000000;
function party(id:string,slot:number,stone:number){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};d.kingdom.startedAt=at;d.kingdom.homeArrivalAt=at;d.kingdom.publicName=id;d.visitorAccess.name=id;
 d.resources={version:1,seed:slot+1,biome:slot?'highland':'woodland',timber:slot?20:90,stone:slot?90:10,herbs:20,fertility:20,water:{kind:'none',x:0,z:700,rx:0,rz:0}};
 d.steward={enabled:true,initializedAt:at,reserve:20,focus:'balanced',nextAt:at,locks:[],status:'',events:[]};d.economy.startedAt=at;d.economy.nextPayAt=at+300000;d.economy.treasury=200;d.stone=stone;
 for(let i=0;i<2;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{present:true,job:'rest',assignedAt:at,lastAt:at,foodAt:at,hunger:100,rest:100,happiness:80});}
 for(let i=2;i<8;i++){d.cottages[i].cancelled=true;d.residents[i].present=false;}
 for(const [i,id] of ['airship-dock',...(slot?['lumberyard','stoneworks']:[])].entries()){
  const t=islandBuildingTypes.find(t=>t.id===id)!;d.projects.push({id:t.id,x:-35+i*17,z:675,rotation:0,wood:t.wood,stone:t.stone,builtAt:1,placedAt:1});
 }
 const hero={x:8,z:704,name:id,health:100,gold:77,wood:150,combatLoot:JSON.stringify({version:1,island:d})};return {id,key:id,slot,hero} satisfies ContractParty;
}
function fixture(){
 const buyer=party('Woodland',0,0),seller=party('Highland',1,100),d=islandDevelopment(buyer.hero);
 // Existing placed cottage in an established two-kingdom fixture; residents must supply every material.
 d.population.housing={sequence:1,homes:[{id:'home:1',x:32,z:684,rotation:0,wood:0,stone:0,builtAt:0,placedAt:at}]};
 buyer.hero.combatLoot=JSON.stringify({version:1,island:d});return {buyer,seller,parties:[buyer,seller]};
}
test('Stewards arrange repeat shipments from real island surplus without import configuration or listings',async()=>{
 const {buyer,seller,parties}=fixture(),beforeSeller=islandDevelopment(seller.hero).stone;
 assert(!islandDevelopment(buyer.hero).steward.contracts);assert(!islandDevelopment(seller.hero).market.listings.length);
 assert.equal((await runSupplyContracts(parties,at,new Set(),async()=>{})).failed,0);
 let d=islandDevelopment(buyer.hero),cargo=d.steward.contracts!.cargo!;assert(cargo);assert.equal(cargo.good,'stone');assert.equal(cargo.project,'home:1');assert.equal(d.stone,0);assert(d.steward.contracts!.automatic);assert.equal(d.steward.contracts!.hourlyBudget,30);
 await runSupplyContracts(parties,cargo.arriveAt,new Set(),async()=>{});assert.equal(islandDevelopment(buyer.hero).stone,8);
 await runSupplyContracts(parties,at+300000,new Set(),async()=>{});d=islandDevelopment(buyer.hero);cargo=d.steward.contracts!.cargo!;assert.equal(cargo.quantity,2);
 await runSupplyContracts(parties,cargo.arriveAt,new Set(),async()=>{});d=islandDevelopment(buyer.hero);assert.equal(d.stone,10);assert.equal(islandDevelopment(seller.hero).stone,beforeSeller-10);
 assert.equal(d.supplyPartnerships!.links[0].deliveries,2);assert(d.economy.treasury>=d.steward.reserve);assert.equal(buyer.hero.gold,77);assert.equal(seller.hero.gold,77);
 const total=d.steward.repeatTrade!.shipments.reduce((n,s)=>n+s.gold,0);assert.equal(islandDevelopment(seller.hero).economy.treasury-200,total);
 for(let step=1;step<=30;step++)advanceResidents(buyer.hero,cargo.arriveAt+step*30000);
 d=islandDevelopment(buyer.hero);assert(d.population.housing!.homes[0].builtAt,JSON.stringify({home:d.population.housing!.homes[0],wood:buyer.hero.wood,stone:d.stone,treasury:d.economy.treasury,status:d.steward.status,workers:d.residents.filter(w=>w.present).map(w=>({id:w.id,job:w.job,build:w.buildReason,hunger:w.hunger,rest:w.rest}))}));assert.match(repeatTradeView(d)!.result!,/Neighbourhood Cottage finished/);assert.match(repeatTradeView(d)!.result!,/delivered for this project from Highland/);
});
test('automatic trade rolls back budgets, supplier stock and receipts together on save failure',async()=>{
 const {parties}=fixture(),before=JSON.stringify(parties),locks=new Set<string>();const r=await runSupplyContracts(parties,at,locks,async()=>{throw Error('save failed');});assert(r.failed>0);assert.equal(JSON.stringify(parties),before);assert.equal(locks.size,0);
});
test('explicit import pauses, supplier export pauses, natural weaknesses and local reserves remain effective',async()=>{
 const {buyer,seller,parties}=fixture(),d=islandDevelopment(buyer.hero);d.steward.contracts=readSupplyContracts({enabled:false})!;buyer.hero.combatLoot=JSON.stringify({version:1,island:d});await runSupplyContracts(parties,at,new Set(),async()=>{});assert(!islandDevelopment(buyer.hero).steward.contracts!.cargo);
 const source=islandDevelopment(seller.hero);source.stone=30;assert.equal(automaticSupplySpare(seller.hero,source,'stone'),0);source.stone=100;source.resources!.stone=20;assert.equal(automaticSupplySpare(seller.hero,source,'stone'),0);source.resources!.stone=90;source.steward.enterprise={enabled:false,startedAt:1,kind:'natural',nextAt:1,work:0,status:'',crafted:0,listed:0};assert.equal(automaticSupplySpare(seller.hero,source,'stone'),0);
});
test('building credit requires delivery before completion and the matching placed project',async()=>{
 const {buyer,parties}=fixture();await runSupplyContracts(parties,at,new Set(),async()=>{});let d=islandDevelopment(buyer.hero);const cargo=d.steward.contracts!.cargo!;
 d.population.housing!.homes[0].wood=30;d.population.housing!.homes[0].stone=10;d.population.housing!.homes[0].builtAt=at+1;buyer.hero.combatLoot=JSON.stringify({version:1,island:d});
 await runSupplyContracts(parties,cargo.arriveAt,new Set(),async()=>{});d=islandDevelopment(buyer.hero);observeTradeBuildings(d,cargo.arriveAt+1);assert(!repeatTradeView(d)?.result,'A building completed before the delivery cannot claim support from it');
});

test('complementary islands can dispatch timber and stone to each other without creating stock or gold',async()=>{
 const {buyer,seller,parties}=fixture(),a=islandDevelopment(buyer.hero),yard=islandBuildingTypes.find(t=>t.id==='lumberyard')!;
 a.projects.push({id:yard.id,x:-34,z:688,rotation:0,wood:yard.wood,stone:yard.stone,builtAt:1,placedAt:1});buyer.hero.combatLoot=JSON.stringify({version:1,island:a});
 const b=islandDevelopment(seller.hero);b.population.housing={sequence:1,homes:[{id:'home:1',x:32,z:684,rotation:0,wood:0,stone:10,builtAt:0,placedAt:at}]};seller.hero.wood=0;seller.hero.combatLoot=JSON.stringify({version:1,island:b});
 const total=a.economy.treasury+b.economy.treasury;await runSupplyContracts(parties,at,new Set(),async()=>{});
 const first=islandDevelopment(buyer.hero),second=islandDevelopment(seller.hero);assert.equal(first.steward.contracts!.cargo!.good,'stone');assert.equal(second.steward.contracts!.cargo!.good,'wood');assert.equal(first.economy.treasury+second.economy.treasury,total);assert.equal(buyer.hero.wood,142);assert.equal(second.stone,92);
});

test('recent sales request one modest resource refill, which idle residents produce automatically',()=>{
 const source=party('Woodland',0,0),d=islandDevelopment(source.hero),yard=islandBuildingTypes.find(t=>t.id==='lumberyard')!;
 d.projects.push({id:yard.id,x:-34,z:688,rotation:0,wood:yard.wood,stone:yard.stone,builtAt:1,placedAt:1});
 d.steward.repeatTrade={shipments:[{key:'export:highland:1',side:'export',at:at-1,deliveredAt:0,good:'wood',quantity:8,gold:16,partner:'Highland',completedAt:0}]};source.hero.wood=60;source.hero.combatLoot=JSON.stringify({version:1,island:d});
 assert.equal(repeatTradeProduction(source.hero,d,at)?.target,68);
 for(let step=1;step<=8;step++)advanceResidents(source.hero,at+step*30000);
 const end=islandDevelopment(source.hero);assert(source.hero.wood>60);assert(end.residents.some(w=>w.timberDelivery?.amount));assert(!end.steward.locks.length);assert.equal(source.hero.gold,77);
 assert.equal(repeatTradeProduction({...source.hero,wood:60},end,at+1900000),undefined);
});

test('multiple blueprints keep each repeat order tied to the first genuinely short project',()=>{const {buyer}=fixture(),d=islandDevelopment(buyer.hero);d.stone=5;const inn=islandBuildingTypes.find(t=>t.id==='inn')!;d.projects.push({id:'inn',x:15,z:720,rotation:0,wood:inn.wood,stone:5,builtAt:0,placedAt:at+1});const needs=contractNeeds(buyer.hero,d,at),stone=needs.find(n=>n.good==='stone')!;assert.equal(stone.project,'inn');assert.equal(stone.target,inn.stone-5);assert.match(stone.reason,/Inn/);d.projects.find(p=>p.id==='inn')!.stone=inn.stone;const next=contractNeeds(buyer.hero,d,at).find(n=>n.good==='stone')!;assert.equal(next.project,'home:1');assert.equal(next.target,10);assert.match(next.reason,/Cottage/);});
test('a willing rich island sends repeated construction deliveries, earns real gold and finishes the intended project with another blueprint waiting',async()=>{const {buyer,seller,parties}=fixture(),d=islandDevelopment(buyer.hero),inn=islandBuildingTypes.find(t=>t.id==='inn')!;delete d.population.housing;d.stone=0;d.steward.contracts=readSupplyContracts({automatic:true,enabled:true,hourlyBudget:100,pricePercent:100,source:'market'})!;d.projects.push({id:'inn',x:15,z:720,rotation:0,wood:inn.wood,stone:inn.stone-20,builtAt:0,placedAt:at},{id:'stoneworks',x:-10,z:720,rotation:0,wood:20,stone:0,builtAt:0,placedAt:at+1});buyer.hero.combatLoot=JSON.stringify({version:1,island:d});const beforeGold=d.economy.treasury+islandDevelopment(seller.hero).economy.treasury,beforeStock=islandDevelopment(seller.hero).stone;let now=at,total=0;const quantities:number[]=[];
 for(let i=0;i<3;i++){await runSupplyContracts(parties,now,new Set(),async()=>{});const ship=islandDevelopment(buyer.hero).steward.contracts!.cargo!;assert(ship);assert.equal(ship.project,'inn');assert.match(ship.purpose!,/Inn/);if(i===2)assert.equal(ship.regular,true);quantities.push(ship.quantity);total+=ship.quantity;await runSupplyContracts(parties,ship.arriveAt,new Set(),async()=>{});now=Math.max(ship.arriveAt,now+300000);}
 assert.deepEqual(quantities,[8,8,4]);assert.equal(total,20);assert.equal(islandDevelopment(seller.hero).stone,beforeStock-20);assert.equal(islandDevelopment(buyer.hero).economy.treasury+islandDevelopment(seller.hero).economy.treasury,beforeGold);assert(islandDevelopment(buyer.hero).supplyPartnerships!.links.some(l=>l.deliveries>=3));
 for(let i=1;i<=60&&!islandDevelopment(buyer.hero).projects.find(p=>p.id==='inn')!.builtAt;i++)advanceResidents(buyer.hero,now+i*30000);const end=islandDevelopment(buyer.hero);assert(end.projects.find(p=>p.id==='inn')!.builtAt,JSON.stringify({status:end.steward.status,inn:end.projects.find(p=>p.id==='inn')}));assert.match(repeatTradeView(end)!.result!,/Inn finished/);assert.match(repeatTradeView(end)!.result!,/20 Stone delivered for this project from Highland/);assert(!end.steward.locks.length);assert.equal(buyer.hero.gold,77);});
