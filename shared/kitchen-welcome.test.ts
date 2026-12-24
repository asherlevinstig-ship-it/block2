import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment,islandCottageDoor} from './island-development';
import {advanceHouseholds} from './kingdom-population';
import {recordKitchenWelcome,kitchenGrowthResult} from './kitchen-welcome';
import {advanceResidents,residentCycle} from './resident-jobs';
import {advanceFirstMeal,currentFirstMeal,firstMealDinerPlan,firstMealCookScene,prepareFirstMeal} from './starting-meal';
import {cookMealBatch,mealCapacity} from './island-food';
import {householdCitizenPlan} from './household-citizens';

const at=1800000000000;
function town(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.kingdom.startedAt=d.kingdom.lastAt=at;d.kingdom.reputation=90;
 for(let i=0;i<3;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{present:true,job:'rest',assignedAt:at,lastAt:at,happiness:80,hunger:100,rest:90,foodAt:at,migration:''});}
 d.projects=[{id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:at,placedAt:at},{id:'tavern',x:0,z:720,rotation:0,wood:35,stone:15,builtAt:1,placedAt:1},{id:'vegetable-patch',x:-9,z:675,rotation:0,wood:15,stone:0,builtAt:1,placedAt:1}];
 d.meals=8;d.vegetables=0;d.population.startedAt=d.population.lastAt=at;d.population.happiness=80;d.economy.startedAt=at;d.economy.treasury=1000;d.steward.enabled=true;d.steward.initializedAt=at;d.steward.nextAt=at;d.steward.reserve=20;
 return d;
}
test('automatic farmers and cooks support a real inspected arrival and welcome dinner without job commands',()=>{
 const h={x:8,z:704,health:100,gold:0,wood:100,combatLoot:JSON.stringify({version:1,island:town()})};let d=islandDevelopment(h);const roles=new Set<string>();let served=false;
 for(let tick=1;tick<=160;tick++){
  advanceResidents(h,at+tick*residentCycle);d=islandDevelopment(h);d.residents.filter(w=>w.present).forEach(w=>roles.add(w.job));
  const meal=d.population.kitchenWelcome?.meal;if(meal?.served){served=true;break;}
 }
 assert(roles.has('farmer')&&roles.has('cook'),JSON.stringify({roles:[...roles],status:d.steward.status}));
 assert(d.mealCookedAt>=at);assert(d.population.kitchenWelcome,JSON.stringify(d.population.visit));
 assert(served,JSON.stringify({welcome:d.population.kitchenWelcome,jobs:d.residents.map(w=>w.job),meals:d.meals,status:d.steward.status}));
 const meal=d.population.kitchenWelcome!.meal!;assert.equal(meal.served!.diners.length,2);
 assert(d.population.citizens!.filter(c=>meal.served!.diners.includes(c.id)).every(c=>firstMealDinerPlan(d,c.id,{x:0,z:700},meal.served!.at)?.seated));
 assert.deepEqual(readIslandDevelopment(d).population.kitchenWelcome,d.population.kitchenWelcome);
});
test('a Kitchen only claims growth after actual cooking, covered meals and a successful inspection',()=>{
 const d=town();d.meals=10;d.mealCookedAt=at+1000;d.population.lastFedAt=at+300000;
 advanceHouseholds(d,at+300000);const v=d.population.visit!;assert(v);advanceHouseholds(d,v.decideAt);
 assert.equal(v.outcome,'accepted',v.reason);assert.equal(kitchenGrowthResult(d),'Your Kitchen helped two new neighbours settle.');
 const legacy=town();legacy.meals=20;advanceHouseholds(legacy,at+300000);advanceHouseholds(legacy,legacy.population.visit!.decideAt);assert(legacy.population.kitchenWelcome);assert.equal(kitchenGrowthResult(legacy),undefined);
 const blocked=town();advanceHouseholds(blocked,at+300000);blocked.meals=0;advanceHouseholds(blocked,blocked.population.visit!.decideAt);assert.equal(blocked.population.visit!.outcome,'declined');assert.equal(blocked.population.kitchenWelcome,undefined);
});
test('later neighbours eat together, reserved portions survive reload and a moved Kitchen refunds once',()=>{
 let d=town();d.meals=10;advanceHouseholds(d,at+300000);advanceHouseholds(d,d.population.visit!.decideAt);const w=d.population.kitchenWelcome!;const time=w.arrivedAt+60000;
 assert(prepareFirstMeal(d,'willow',time,'pantry'));const stock=d.meals;d=readIslandDevelopment(d);const meal=currentFirstMeal(d)!;
 assert(advanceFirstMeal(d,meal.serveAt,mealCapacity(d)));assert.equal(d.meals,stock);assert(!advanceFirstMeal(d,meal.serveAt+1,mealCapacity(d)));
 assert.equal(meal.served!.diners.length,2);const c=d.population.citizens!.find(c=>c.id===meal.diners[0].id)!;assert(householdCitizenPlan(d,c,0,meal.serveAt)?.eating);
 delete d.population.kitchenWelcome!.meal;assert(prepareFirstMeal(d,'willow',time+200000,'pantry'));const reserved=d.meals;d.projects.find(p=>p.id==='kitchen')!.x+=10;assert(advanceFirstMeal(d,currentFirstMeal(d)!.serveAt,mealCapacity(d)));assert.equal(d.meals,reserved+2);assert(!currentFirstMeal(d));
});
test('household cooks record real capped production and keep their full serving identity after reload',()=>{
 const d=town();d.meals=10;advanceHouseholds(d,at+300000);advanceHouseholds(d,d.population.visit!.decideAt);const w=d.population.kitchenWelcome!,time=w.arrivedAt+60000,cook='hh:production:very-long-persistent-citizen-identity:1';d.meals=0;d.vegetables=2;
 assert.equal(cookMealBatch(d,3,time,cook),3);assert.equal(d.vegetables,0);assert.equal(d.mealCookedAt,time);assert.equal(d.meals,1);
 const saved=readIslandDevelopment(d),meal=currentFirstMeal(saved)!;assert.equal(meal.cook,cook);assert(firstMealCookScene(saved,cook,meal.serveAt-100));
 const before=JSON.stringify(saved);assert.equal(cookMealBatch(saved,3,time+1,cook),0);assert.equal(JSON.stringify(saved),before);
});
