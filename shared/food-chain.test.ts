import test from 'node:test';
import assert from 'node:assert/strict';
import {islandDevelopment,readIslandDevelopment} from './island-development';
import {advanceFoodWork,advanceResidentFood} from './island-food';
import {advanceHouseholds,kingdomPopulation} from './kingdom-population';
import {syncHouseholdCitizens} from './household-citizens';
import {foodSupplyPlan} from './kingdom-food-plan';
import {foodChainView} from './food-chain';
import {contractNeeds,runSupplyContracts,type ContractParty} from './kingdom-contracts';
import {readSupplyContracts} from './kingdom-contracts-model';
import {advanceEnterprise} from './kingdom-enterprise';
import {marketReserve} from './kingdom-market';
import {settlerDecision} from './household-settlement';
const now=1800000000000;
function town(name='Greenhaven'){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.kingdom.startedAt=d.kingdom.lastAt=now;d.kingdom.reputation=70;d.population.startedAt=d.population.lastAt=now;d.population.happiness=75;d.visitorAccess.name=name;d.economy.startedAt=now;d.economy.treasury=500;d.steward.enabled=true;d.steward.initializedAt=now;d.steward.contracts=readSupplyContracts({enabled:true,hourlyBudget:120,nextAt:now})!;d.visitors.shelves.kitchen.price=5;d.visitors.shelves.bakery.price=5;
 for(let i=0;i<3;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{present:true,job:'wood',hunger:100,rest:100,foodAt:now,jobXP:{}});}d.residents.slice(3).forEach(w=>w.present=false);
 d.projects=[{id:'airship-dock',x:-35,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:now,placedAt:1}];return d;
}
function party(id:string,slot:number,d=town(id)):ContractParty{return {id,key:id,slot,hero:{name:id,wood:80,combatLoot:JSON.stringify({version:1,island:d})}};}
function edit(p:ContractParty,fn:(d:ReturnType<typeof town>)=>void){const d=islandDevelopment(p.hero);fn(d);p.hero.combatLoot=JSON.stringify({version:1,island:d});}
const save=async()=>{};
test('full paid food loop harvests and cooks finite crops, preserves farm reserves and supports a real settler inspection',async()=>{
 const farm=town('Greenhaven');farm.projects.push({id:'vegetable-patch',x:-9,z:675,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1});farm.projects.push({id:'granary',x:30,z:675,rotation:0,wood:35,stone:20,builtAt:1,placedAt:1});farm.residents[0].job='farmer';farm.residents[1].job='cook';
 for(let i=0;i<18;i++)assert(advanceFoodWork(farm,0,now+i*30000));assert(farm.vegetables>=12);const vegetables=farm.vegetables;
 for(let i=0;i<12;i++)assert(advanceFoodWork(farm,1,now+i*30000));assert.equal(farm.vegetables,vegetables-12);assert.equal(farm.meals,18);
 farm.steward.enterprise={enabled:true,kind:'hearthcraft',startedAt:now,work:0,nextAt:now,crafted:0,listed:0,status:''};const seller=party('farm',0,farm),buyer=party('buyer',1,town('Cloudhaven'));
 edit(seller,d=>{const reserve=marketReserve(d,'meals');advanceEnterprise(seller.hero,d,now);assert(d.meals>=reserve);});assert.equal(islandDevelopment(seller.hero).market.listings.find(l=>l.good==='meals')?.quantity,8);
 const total=islandDevelopment(seller.hero).economy.treasury+islandDevelopment(buyer.hero).economy.treasury;assert(!settlerDecision(islandDevelopment(buyer.hero),'willow',now).ok);
 await runSupplyContracts([seller,buyer],now,new Set(),save);const cargo=islandDevelopment(buyer.hero).steward.contracts!.cargo!;assert.equal(cargo.good,'meals');assert.equal(cargo.supplierName,'Greenhaven');assert.equal(cargo.quantity,6);assert.equal(islandDevelopment(buyer.hero).meals,0);
 await runSupplyContracts([seller,buyer],cargo.arriveAt,new Set(),save);let d=islandDevelopment(buyer.hero);assert.equal(d.meals,6);assert.equal(d.economy.treasury+islandDevelopment(seller.hero).economy.treasury,total);assert(settlerDecision(d,'willow',cargo.arriveAt).ok);assert.match(foodChainView(d,cargo.arriveAt).supplier,/Greenhaven/);
 // Advance the actual household visit and decision, not a UI reward or direct population grant.
 assert(advanceHouseholds(d,now+300000));assert.equal(d.population.visit?.outcome,'visiting');assert(advanceHouseholds(d,now+420000));assert.equal(d.population.visit?.outcome,'accepted');assert.equal(kingdomPopulation(d).general,2);assert.match(foodChainView(d,now+420000).steps[2].detail,/moving in/);
 for(let i=0;i<3;i++)advanceResidentFood(d,i,now+600000);assert(d.meals<6);const restored=readIslandDevelopment(d),after=JSON.stringify(restored);advanceHouseholds(restored,now+420000);assert.equal(JSON.stringify(restored),after);
});
test('household-only bakery kingdoms request meals and count real bread before spending',()=>{
 const d=town();d.residents.forEach(w=>w.present=false);delete d.population.citizens;d.population.households=1;syncHouseholdCitizens(d,{home:'willow',names:['Mira','Ellis'],at:now});d.projects=d.projects.map(p=>p.id==='kitchen'?{...p,id:'bakery',wood:50,stone:25}:p);assert.equal(kingdomPopulation(d).specialists,0);assert.equal(kingdomPopulation(d).foodPerBreak,1);assert(contractNeeds({wood:80},d,now).some(n=>n.good==='meals'));assert(!contractNeeds({wood:80},d,now).some(n=>n.good==='vegetables'||n.good==='grain'));d.bread=3;assert(!contractNeeds({wood:80},d,now).some(n=>n.good==='meals'));assert.equal(foodSupplyPlan(d,now).portions,6);
});
test('a farming kingdom can supply grain when vegetables and meals are unavailable, and cooks consume the grain',async()=>{
 const buyer=party('buyer',0),seller=party('farm',1);edit(seller,d=>{d.meals=20;d.vegetables=20;d.market.listings=[{id:1,good:'grain',quantity:8,price:3,createdAt:now}];});
 await runSupplyContracts([buyer,seller],now,new Set(),save);const c=islandDevelopment(buyer.hero).steward.contracts!.cargo!;assert.equal(c.good,'grain');assert.equal(c.quantity,6);await runSupplyContracts([buyer,seller],c.arriveAt,new Set(),save);const d=islandDevelopment(buyer.hero);d.residents[0].job='cook';assert(advanceFoodWork(d,0,c.arriveAt));assert(advanceFoodWork(d,0,c.arriveAt+30000));assert.equal(d.survey.grain,4);assert.equal(d.meals,3);assert(!contractNeeds(buyer.hero,d,c.arriveAt+30000).some(n=>n.good==='grain'||n.good==='vegetables'));
});
test('food trade cannot bypass import toggles, protected treasury, ceilings or atomic saves',async()=>{
 for(const reason of ['disabled','steward','reserve','price','save']){const buyer=party('buyer',0),seller=party('farm',1);edit(seller,d=>{d.meals=20;d.market.listings=[{id:1,good:'meals',quantity:8,price:reason==='price'?8:7,createdAt:now}];d.steward.contracts!.enabled=false;});edit(buyer,d=>{if(reason==='disabled')d.steward.contracts!.enabled=false;if(reason==='steward')d.steward.enabled=false;if(reason==='reserve')d.economy.treasury=d.steward.reserve;});const before=JSON.stringify([buyer,seller]);await runSupplyContracts([buyer,seller],now,new Set(),reason==='save'?async()=>{throw Error('disk');}:save);assert.equal(islandDevelopment(buyer.hero).meals,0,reason);assert(!islandDevelopment(buyer.hero).steward.contracts!.cargo,reason);assert.equal(islandDevelopment(seller.hero).market.listings[0].quantity,8,reason);if(reason==='save')assert.equal(JSON.stringify([buyer,seller]),before);}
});
test('no empty-town food purchases, no overbuying existing loaves, and live inspections can replenish their food buffer',()=>{
 const d=town();d.residents.forEach(w=>w.present=false);assert(!contractNeeds({wood:0},d,now).some(n=>['meals','vegetables','grain'].includes(n.good)));d.population.visit={home:'willow',startAt:now,decideAt:now+120000,endAt:now+205000,outcome:'visiting',reason:''};assert.equal(foodSupplyPlan(d,now).target,5);assert(contractNeeds({wood:0},d,now).some(n=>n.good==='meals'));d.bread=3;assert(!contractNeeds({wood:0},d,now).some(n=>['meals','vegetables','grain'].includes(n.good)));assert.equal(foodSupplyPlan(d,now+120001).target,0);
});
test('a food delivery does not waive homes, prices, happiness or reputation and rendering changes no state',()=>{
 const d=town();d.meals=12;d.steward.contracts!.history=[{id:1,at:now,good:'meals',quantity:6,gold:42,supplierName:'Greenhaven'}];const before=JSON.stringify(d),view=foodChainView(d,now);assert.match(view.supplier,/Greenhaven/);assert.equal(view.steps[2].value,'3 residents');assert.equal(view.outcome,'');assert.equal(JSON.stringify(d),before);
 for(const reason of ['homes','price','happiness','reputation']){const b=structuredClone(d);if(reason==='homes')b.cottages.forEach(c=>{c.builtAt=0;c.wood=0;});if(reason==='price')b.visitors.shelves.kitchen.price=8;if(reason==='happiness')b.population.happiness=10;if(reason==='reputation')b.kingdom.reputation=0;assert(!settlerDecision(b,'willow',now).ok,reason);}
});
