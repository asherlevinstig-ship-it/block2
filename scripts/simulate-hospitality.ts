import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {readIslandDevelopment,islandDevelopment,type ResidentJob} from '../shared/island-development';
import {advanceResidents} from '../shared/resident-jobs';
import {startHouseholdPopulation,kingdomPopulation} from '../shared/kingdom-population';
import {startResidentProfiles} from '../shared/resident-profiles';
import {worldDayDurationMs} from '../shared/day-night';
import {kingdomOrigin} from '../shared/kingdom-atlas';
import {buildFerryRoutes} from '../shared/kingdom-ferries';
import {dispatchHospitalityTraveller} from '../shared/hospitality-choice';
import {hospitalityInterval} from '../shared/hospitality-choice-model';

const managed=process.env.SKYREACH_HOSPITALITY_MANAGED==='1';
const start=1800000000000,step=30000,clockDuration=4*3600000;
const fourGameHours=worldDayDurationMs*4/24;
const startingGold=5000,startingPersonalGold=77;
const policies=[
 {name:'Local needs',breadPrice:6,roomPrice:6,shelf:0,service:['rest','rest','rest','rest']},
 {name:'Affordable hospitality',breadPrice:5,roomPrice:6,shelf:5,service:['miller','baker','innkeeper','rest']},
 {name:'Premium hospitality',breadPrice:8,roomPrice:8,shelf:5,service:['miller','baker','innkeeper','innkeeper']},
] as const;
const serviceJobs=new Set<ResidentJob>(['miller','baker','innkeeper']);

function fixture(policy:typeof policies[number],slot:number){
 const d=readIslandDevelopment();
 d.worldSlot=slot;d.visitorAccess.name=policy.name;
 d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};
 d.kingdom={...d.kingdom,startedAt:start,lastAt:start,nextArrivalAt:start+clockDuration+1,reputation:80,sharedMigration:true};
 d.steward.enabled=false;d.steward.reserve=100;
 d.economy.startedAt=start;d.economy.nextPayAt=start+300000;d.economy.routeIncome=true;d.economy.treasury=startingGold;
 d.meals=36;d.vegetables=30;d.survey.grain=48;d.flour=8;d.bread=16;d.stone=100;d.schedulesStartedAt=start;
 d.projects=[
  {id:'airship-dock',x:14,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},
  {id:'inn',x:-28,z:675,rotation:0,wood:60,stone:30,builtAt:1,placedAt:1},
  {id:'kitchen',x:-14,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},
  {id:'mill',x:0,z:675,rotation:0,wood:55,stone:30,builtAt:1,placedAt:1},
  {id:'bakery',x:29,z:675,rotation:0,wood:50,stone:25,builtAt:1,placedAt:1},
  {id:'vegetable-patch',x:-40,z:701,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1},
  {id:'farmhouse',x:32,z:696,rotation:0,wood:45,stone:20,builtAt:1,placedAt:1},
  {id:'granary',x:-31,z:698,rotation:0,wood:35,stone:20,builtAt:1,placedAt:1},
 ];
 d.decor.push({id:'square',kind:'village-square',x:18,z:699,rotation:0,placedAt:1});
 for(const [i,w] of d.residents.entries()){
  d.cottages[i].wood=20;d.cottages[i].builtAt=1;
  const jobs:readonly ResidentJob[]=['farmer','cook','farmer','cook',...policy.service];
  Object.assign(w,{present:true,job:jobs[i],shift:i===2||i===3||i===7?'night':'day',assignedAt:start,lastAt:start,wageCursor:start,foodAt:start,hunger:100,rest:100,happiness:80,migration:''});
 }
 if(managed){d.steward.enabled=true;d.steward.initializedAt=start;d.steward.nextAt=start;d.steward.locks=d.residents.slice(0,4).map(w=>w.id);}
 d.inn={price:policy.roomPrice,nextId:0,stays:0,income:0,rooms:[0,1].map(()=>({work:0,ready:false,preparedAt:0,servicedAt:0})),reviews:[]};
 Object.assign(d.visitors.shelves.bakery,{price:policy.breadPrice,stock:0,target:policy.shelf,autoTarget:policy.shelf>0,targetSetAt:start});
 d.visitors.shelves.kitchen.target=0;
 d.visitors.startedAt=d.visitors.lastAt=start;d.visitors.nextWaveAt=start+120000;
 const hero={name:policy.name,x:8,z:704,wood:100,gold:startingPersonalGold,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};
 startResidentProfiles(hero,start);startHouseholdPopulation(hero,start);
 return {id:'hospitality-'+slot,key:'hospitality-'+slot,slot,hero};
}

function tracker(initial:ReturnType<typeof readIslandDevelopment>){
 return {minMealReserve:initial.meals,minHunger:100,minHouseholdFood:100,missedResidentMeals:0,eligibleResidentMeals:0,householdShortageBreaks:0,householdMealBreaks:0,
  wages:new Map<string,number>(),otherCash:new Map<string,number>(),imports:new Map<string,number>(),roomMeals:new Set<string>(),sales:new Map<string,{name:string;gold:number;returning:boolean}>(),
  foodAt:initial.residents.map(w=>w.foodAt),householdAt:initial.population.lastAt,arrearsTicks:0,competitionTrips:0};
}

function observe(stats:ReturnType<typeof tracker>,d:ReturnType<typeof readIslandDevelopment>,now:number){
 stats.minMealReserve=Math.min(stats.minMealReserve,d.meals);
 for(const [i,w] of d.residents.entries()){
  if(!w.present)continue;
  stats.minHunger=Math.min(stats.minHunger,w.hunger);
  if(w.foodAt>stats.foodAt[i]){
   stats.foodAt[i]=w.foodAt;stats.eligibleResidentMeals++;
   if(w.fedUntil<=w.foodAt)stats.missedResidentMeals++;
  }
 }
 if(d.residents.some(w=>w.arrears>0))stats.arrearsTicks++;
 if(d.population.lastAt>stats.householdAt){
  stats.householdAt=d.population.lastAt;
  if(kingdomPopulation(d).households){
   stats.householdMealBreaks++;
   if(d.population.lastFedAt!==d.population.lastAt)stats.householdShortageBreaks++;
   stats.minHouseholdFood=Math.min(stats.minHouseholdFood,d.population.living?.at(-1)?.food??100);
  }
 }
 for(const r of d.visitors.receipts)if(r.at>start&&r.at<=now&&r.source==='capital'&&r.store==='bakery'&&r.outcome==='bought'&&r.gold>0)stats.sales.set(`${r.at}/${r.name}`,{name:r.name,gold:r.gold,returning:!!r.returning});
 for(const [i,r] of (d.inn?.rooms??[]).entries())if(r.preparedAt>start)stats.roomMeals.add(`${i}/${r.preparedAt}`);
 const perTick=new Map<string,number>(),otherCash=new Map<string,number>();
 for(const e of d.economy.ledger)if(e.at>start&&e.at<=now){
  if(!managed&&e.kind==='wages'&&e.resident&&serviceJobs.has(d.residents.find(w=>w.id===e.resident)?.job??'rest')){
   const key=`${e.at}/${e.resident}`;perTick.set(key,(perTick.get(key)??0)+e.amount);
  }
  if(e.kind==='contract-purchase')stats.imports.set(`${e.at}/${e.amount}`,e.amount);
  const incoming=['tavern-sale','merchant-retail-sale','foreign-resident-sale','merchant-sale','resident-sale','household-sale','market-sale','furniture-sale','contract-sale','allied-service','supply-order','deposit'];
  const outgoing=['development','shield-build','guard-kit','shield-repair','territory-claim','withdrawal'];
  const signed=incoming.includes(e.kind)?e.amount:outgoing.includes(e.kind)?-e.amount:0;
  if(signed){const key=`${e.at}/${e.kind}/${e.resident??''}/${e.payer??''}`;otherCash.set(key,(otherCash.get(key)??0)+signed);}

 }
 if(managed)for(const bucket of d.economy.hospitality?.buckets??[])stats.wages.set(String(bucket.at),Math.max(stats.wages.get(String(bucket.at))??0,bucket.wages??0));
 for(const [key,amount] of perTick)stats.wages.set(key,Math.max(stats.wages.get(key)??0,amount));
 for(const [key,amount] of otherCash)if(Math.abs(amount)>Math.abs(stats.otherCash.get(key)??0))stats.otherCash.set(key,amount);
}

const sum=(v:Iterable<number>)=>[...v].reduce((a,b)=>a+b,0);
function summary(p:ReturnType<typeof fixture>,s:ReturnType<typeof tracker>,minutes:number){
 const d=islandDevelopment(p.hero),sales=[...s.sales.values()],breadGold=sum(sales.map(v=>v.gold)),innGold=d.inn?.income??0,visitorSpending=breadGold+innGold,serviceWages=sum(s.wages.values()),cashImports=sum(s.imports.values());
 assert.equal(p.hero.gold,startingPersonalGold);
 const otherNetCash=sum(s.otherCash.values());
 assert.equal(d.economy.treasury,startingGold+d.visitors.income+innGold+otherNetCash-d.economy.wagesPaid-cashImports,`Treasury reconciliation: ${p.hero.name}`);
 assert.equal(breadGold,d.visitors.income,'All capital purchases in this fixture are Bakery sales');
 assert(serviceWages<=d.economy.wagesPaid);
 return {policy:p.hero.name,minutes,visitorSpending,breadGold,innGold,paidBreadVisits:sales.length,repeatBreadVisits:sales.filter(r=>r.returning).length,distinctPaidVisitors:new Set(sales.map(r=>r.name)).size,bookings:d.inn?.stays??0,completedStays:d.visitors.completed?.stays??0,comparisonTrips:s.competitionTrips,serviceWages,allWages:d.economy.wagesPaid,cashImports,otherNetCash,serviceCashNet:visitorSpending-serviceWages-cashImports,kingdomCashChange:d.economy.treasury-startingGold,flourUsed:(d.breadworks?.baked??0)*2,grainMilled:(d.breadworks?.milled??0)*2,suppersPrepared:s.roomMeals.size,endingBread:d.bread,endingFlour:d.flour,minMealReserve:s.minMealReserve,minHunger:s.minHunger,minHouseholdFood:s.minHouseholdFood,missedResidentMeals:s.missedResidentMeals,eligibleResidentMeals:s.eligibleResidentMeals,householdShortageBreaks:s.householdShortageBreaks,householdMealBreaks:s.householdMealBreaks,arrearsMinutes:s.arrearsTicks*step/60000,personalGold:p.hero.gold};
}

const parties=policies.map(fixture),stats=parties.map(p=>tracker(islandDevelopment(p.hero))),locks=new Set<string>();
const ferries=buildFerryRoutes(parties.map(p=>({id:p.id,slot:p.slot,...kingdomOrigin(p.slot),name:p.hero.name,owner:p.hero.name,online:false,appeal:0,population:0})));
let snapshot:ReturnType<typeof summary>[]=[];
for(let elapsed=step;elapsed<=clockDuration;elapsed+=step){
 const now=start+elapsed;
 for(const [i,p]of parties.entries()){advanceResidents(p.hero,now);observe(stats[i],islandDevelopment(p.hero),now);}
 if(elapsed%hospitalityInterval===0&&elapsed<clockDuration){
  const outcome=await dispatchHospitalityTraveller(parties,ferries,locks,async()=>{},now);
  if(outcome.status==='sent')stats[parties.findIndex(p=>p.id===outcome.kingdom)].competitionTrips++;
 }
 if(elapsed<fourGameHours&&elapsed+step>fourGameHours){
  // This checkpoint falls between regular work ticks. Clone the worlds before advancing to the exact game hour.
  snapshot=parties.map((p,i)=>{const copy=structuredClone(p),record=structuredClone(stats[i]);advanceResidents(copy.hero,start+fourGameHours);observe(record,islandDevelopment(copy.hero),start+fourGameHours);return summary(copy,record,fourGameHours/60000);});
 }
 if(elapsed%3600000===0){const checkpoints=parties.map((p,i)=>summary(p,stats[i],elapsed/60000));console.log('Clock hour '+elapsed/3600000,JSON.stringify(checkpoints));}
}
const measured=parties.map((p,i)=>summary(p,stats[i],clockDuration/60000));
const out=process.env.SKYREACH_HOSPITALITY_OUTPUT??'../../outputs/hospitality-economics';mkdirSync(out,{recursive:true});
writeFileSync(join(out,'results.json'),JSON.stringify({fourGameHours:snapshot,fourClockHours:measured,setup:{managed,startingGold,startingPersonalGold,policies,sharedCompetition:true,worldDayMinutes:worldDayDurationMs/60000,serviceCashNet:'Paid visitor spending minus listed hospitality job wages and imported supplies. Local flour, grain and suppers are reported separately.'}},null,2));
console.log(JSON.stringify({fourGameHours:snapshot,fourClockHours:measured},null,2));
