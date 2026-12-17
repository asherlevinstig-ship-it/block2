import {shopCustomerView,shopPreference} from './shop-loyalty-model';
import {observeSettlementLiving,settlementLivingView,readSettlementLiving} from './settlement-living-model';
import {expireSettlementEmployment,refundOfferFunding} from './settlement-offer-model';
import {householdFoodReliability,householdWorkOffer} from './household-world-mobility';
import {settlementEscrowTotal} from './settlement-offer-model';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment,type IslandDevelopment} from './island-development';
import {buildFerryRoutes} from './kingdom-ferries';
import {planCitizenFerryJourney,readCitizenFerryJourney} from './citizen-ferry-journey';
import {citizenFerryPosition,worldCitizenTravellers,worldCitizenMigrants} from './world-citizens';
import {advanceTravelShopping} from './resident-travel-shopping';
import {advanceResidentMigration,type MigrationParty} from './resident-migration';
import {advanceHouseholdMigration,householdKingdomFit} from './household-world-mobility';
import {readCitizenWorldMobility,citizenWorldAway} from './citizen-world-mobility-model';
import {worldDayEpoch,worldDayDurationMs} from './day-night';
import {newAdultLife} from './citizen-life-model';
import {homeHasSpace,reservedHomeSpaces} from './citizen-residence';
import {settlerDecision} from './household-settlement';
import {householdCitizenPlan} from './household-citizens';
import {advanceCitizenWorkforce} from './citizen-workforce';
import {advanceHouseholds} from './kingdom-population';
import {advanceResidentFood} from './island-food';
import {departureGrace,advanceKingdom} from './kingdom';

const now=worldDayEpoch+10*worldDayDurationMs+Math.round(.2*worldDayDurationMs),save=async()=>{};
function fixture(){
 const parties:MigrationParty[]=['hub','host','source'].map((id,slot)=>{
  const d=readIslandDevelopment();d.worldSlot=slot;d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.kingdom.startedAt=d.kingdom.lastAt=1;d.kingdom.nextArrivalAt=now+99999999;d.residents.forEach(w=>w.present=false);
  d.population.citizens=[];d.population.rosterVersion=1;d.population.startedAt=d.population.lastAt=now;d.population.households=0;d.population.workforce={enabled:true,startedAt:1,lastAt:now,paid:0,completed:0};d.steward.enabled=true;d.economy.startedAt=1;d.economy.treasury=1000;
  d.projects=[{id:'kitchen',x:-9,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1}];d.meals=12;d.vegetables=20;
  if(id==='source'){
   d.cottages[0].wood=20;d.cottages[0].builtAt=1;d.meals=0;d.vegetables=0;
   d.population.citizens=[{id:'hh:test:1',name:'Elara',home:'willow',appearance:17,personality:'curious',joinedAt:now-3*worldDayDurationMs,life:newAdultLife('hh:test:1',now-3*worldDayDurationMs),work:{job:'wood',lastAt:now,savings:40,xp:27,completed:12,status:'Available'}}];d.population.households=1;
  }
  if(id==='host'){
   d.population.housing={sequence:1,homes:[{id:'home:1',x:-25,z:710,rotation:0,wood:30,stone:10,builtAt:1,placedAt:1}]};
   d.projects.push({id:'potions',x:15,z:675,rotation:0,wood:25,stone:15,builtAt:1,placedAt:1},{id:'lumberyard',x:0,z:740,rotation:0,wood:20,stone:8,builtAt:1,placedAt:1});Object.assign(d.visitors.shelves.potions,{stock:20,stockedAt:1,price:3});
  }
  return {id,key:id,slot,hero:{name:id,wood:0,combatLoot:JSON.stringify({version:1,island:d})}};
 });
 const routes=buildFerryRoutes(parties.map(p=>({id:p.id,slot:p.slot,x:p.id==='source'?-180:p.id==='host'?180:0,z:700,name:p.id,owner:p.id,online:false,appeal:0,population:0})));return {parties,source:parties[2],host:parties[1],hub:parties[0],routes,locks:new Set<string>()};
}
function edit(p:MigrationParty,f:(d:IslandDevelopment)=>void){const d=islandDevelopment(p.hero);f(d);p.hero.combatLoot=JSON.stringify({...JSON.parse(p.hero.combatLoot!),island:d});}
const citizen=(p:MigrationParty)=>islandDevelopment(p.hero).population.citizens![0];
const money=(p:MigrationParty[])=>p.reduce((n,p)=>{const d=islandDevelopment(p.hero);return n+settlementEscrowTotal(d)+d.economy.treasury+d.population.shopping.wallet+d.residents.reduce((n,w)=>n+w.savings,0)+(d.population.citizens??[]).reduce((n,c)=>n+(c.work?.savings??0),0);},0);

test('connecting ferries preserve each departure and wait at the interchange, with bounded valid save data',()=>{
 const f=fixture(),legs=planCitizenFerryJourney(f.routes,'source','host',now)!;assert.equal(legs.length,2);assert.deepEqual(legs.map(l=>[l.from,l.to]),[['source','hub'],['hub','host']]);assert(legs[1].departureAt>=legs[0].arrivalAt+5000);assert.deepEqual(readCitizenFerryJourney(legs),legs);
 const point=citizenFerryPosition(legs,f.routes,legs[0].arrivalAt+1,3)!;assert(point.waiting);const hub=f.routes.find(r=>r.a.id==='hub')!.a;assert(Math.hypot(point.x-hub.x,point.z-hub.z)<4);assert.equal(planCitizenFerryJourney(f.routes,'source','missing',now),undefined);
 assert.equal(readCitizenFerryJourney([{...legs[0]}, {...legs[1],departureAt:legs[0].arrivalAt-1}]),undefined);assert.equal(readCitizenFerryJourney([...legs,...legs]),undefined);
});
test('household shopper without any legacy resident has a paid two-leg round trip and shared visual identity',async()=>{
 const f=fixture();edit(f.source,d=>{d.meals=12;d.vegetables=20;});const before=money(f.parties);await advanceTravelShopping(f.parties,f.locks,save,now,8,f.routes);let c=citizen(f.source),t=c.mobility?.shopping!;assert(t);assert.equal(t.destination,'host');assert.equal(t.outwardLegs?.length,2);assert.equal(c.work!.savings,40);assert.equal(worldCitizenTravellers(islandDevelopment(f.source.hero))[0].name,'Elara');assert(citizenWorldAway(c,now));assert.equal(householdCitizenPlan(islandDevelopment(f.source.hero),c,0,now),undefined);
 await advanceTravelShopping(f.parties,f.locks,save,t.buyAt,8,f.routes);c=citizen(f.source);assert.equal(c.mobility!.shopping!.outcome,'bought');assert.equal(c.work!.savings,37);assert.equal(c.mobility!.goods.potions,0);assert.equal(money(f.parties),before);assert.equal(islandDevelopment(f.host.hero).visitors.shelves.potions.stock,19);
 const paid=JSON.stringify(f.parties);await advanceTravelShopping(f.parties,f.locks,save,t.buyAt,8,f.routes);assert.equal(JSON.stringify(f.parties),paid);
 await advanceTravelShopping(f.parties,f.locks,save,t.endAt,8,f.routes);c=citizen(f.source);assert.equal(c.mobility!.goods.potions,1);assert(c.mobility!.shopping!.returnedAt);assert(!citizenWorldAway(c,t.endAt));assert.equal(c.id,'hh:test:1');assert.equal(c.home,'willow');assert.equal(money(f.parties),before);assert.deepEqual(islandDevelopment(f.host.hero).visitors.travellingCompleted,{visitors:1,income:3,at:t.endAt});const after=JSON.stringify(f.parties);await advanceTravelShopping(f.parties,f.locks,save,t.endAt,8,f.routes);assert.equal(JSON.stringify(f.parties),after);
});
test('household checkout save failure leaves both wallets and stock unchanged, then retries once',async()=>{
 const f=fixture();edit(f.source,d=>d.meals=12);await advanceTravelShopping(f.parties,f.locks,save,now,8,f.routes);const t=citizen(f.source).mobility!.shopping!,before=JSON.stringify(f.parties);
 const result=await advanceTravelShopping(f.parties,f.locks,async entries=>{assert.equal(entries.length,2);assert(f.locks.has('source')&&f.locks.has('host'));assert.equal(JSON.stringify(f.parties),before);throw Error('disk');},t.buyAt,8,f.routes);assert.equal(result.failed,1);assert.equal(JSON.stringify(f.parties),before);assert.equal(f.locks.size,0);
 await advanceTravelShopping(f.parties,f.locks,save,t.endAt,8,f.routes);assert.equal(citizen(f.source).work!.savings,37);assert.equal(citizen(f.source).mobility!.goods.potions,1);
});
test('a vanished household shop returns the same person empty-handed without charging them',async()=>{
 const f=fixture();edit(f.source,d=>d.meals=12);await advanceTravelShopping(f.parties,f.locks,save,now,8,f.routes);const t=citizen(f.source).mobility!.shopping!;await advanceTravelShopping([f.source],f.locks,save,t.endAt,8,f.routes);const c=citizen(f.source);assert.equal(c.work!.savings,40);assert.equal(c.mobility!.shopping!.outcome,'cancelled');assert(c.mobility!.shopping!.returnedAt);
});
test('household migration reserves an additional cottage at notice, waits, transfers identity, savings and skills exactly once',async()=>{
 const f=fixture(),before=money(f.parties),original=structuredClone(citizen(f.source));await advanceResidentMigration(f.parties,f.locks,save,now,8,f.routes);let c=citizen(f.source),m=c.mobility?.move!;assert(m,JSON.stringify(householdKingdomFit(islandDevelopment(f.source.hero),c,islandDevelopment(f.host.hero),now)));assert.equal(m.phase,'notice');assert.equal(m.targetHome,'home:1');assert.equal(reservedHomeSpaces(islandDevelopment(f.host.hero),'home:1'),1);assert(!settlerDecision(islandDevelopment(f.host.hero),'home:1',now).ok);assert.equal(c.home,'willow');
 await advanceResidentMigration(f.parties,f.locks,save,now+departureGrace,8,f.routes);c=citizen(f.source);m=c.mobility!.move!;assert.equal(m.phase,'journey');assert.equal(m.legs!.length,2);assert.equal(worldCitizenMigrants(islandDevelopment(f.source.hero))[0].id,c.id);assert(citizenWorldAway(c,m.leavesAt));assert.equal(money(f.parties),before);
 await advanceResidentMigration(f.parties,f.locks,save,m.arrivesAt,8,f.routes);assert.equal(islandDevelopment(f.source.hero).population.citizens!.length,0);const moved=citizen(f.host);assert.equal(moved.id,original.id);assert.equal(moved.name,original.name);assert.equal(moved.home,'home:1');assert.equal(moved.life!.startedAt,original.life!.startedAt);assert.equal(moved.life!.home,'home:1');assert.equal(moved.work!.xp,27);assert.equal(moved.work!.savings,40);assert.equal(money(f.parties),before);assert.equal(reservedHomeSpaces(islandDevelopment(f.host.hero),'home:1'),0);
 const after=JSON.stringify(f.parties);await advanceResidentMigration(f.parties,f.locks,save,m.arrivesAt,8,f.routes);assert.equal(JSON.stringify(f.parties),after);
});
test('a failed household migration save neither reserves housing nor removes a citizen',async()=>{
 const f=fixture(),before=JSON.stringify(f.parties);const result=await advanceHouseholdMigration(f.parties,f.locks,async()=>{throw Error('disk');},now,8,f.routes);assert.equal(result.failed,1);assert.equal(JSON.stringify(f.parties),before);assert.equal(f.locks.size,0);
});
test('destination loss during the journey returns the citizen on connecting ferries with their savings',async()=>{
 const f=fixture();await advanceResidentMigration(f.parties,f.locks,save,now,8,f.routes);await advanceResidentMigration(f.parties,f.locks,save,now+departureGrace,8,f.routes);const m=citizen(f.source).mobility!.move!;edit(f.host,d=>{d.population.housing!.homes=[];});await advanceResidentMigration(f.parties,f.locks,save,m.arrivesAt,8,f.routes);const back=citizen(f.source).mobility!.move!;assert(back.returning);assert.equal(back.legs!.length,2);await advanceResidentMigration(f.parties,f.locks,save,back.arrivesAt,8,f.routes);const c=citizen(f.source);assert(!c.mobility!.move);assert.equal(c.work!.savings,40);assert.equal(c.work!.xp,27);assert.equal(c.home,'willow');assert.equal(islandDevelopment(f.host.hero).population.citizens!.length,0);
});
test('children, young arrivals, active work and parents cannot be split off by migration',async()=>{
 for(const kind of ['child','new','working','parent','partner'] as const){const f=fixture();edit(f.source,d=>{const c=d.population.citizens![0];if(kind==='child')c.life!.ageAtStart=10;if(kind==='new')c.joinedAt=now-1000;if(kind==='working')c.work!.task={job:'wood',target:'island-tree-0',startedAt:now,endsAt:now+120000,from:{x:0,z:700},to:{x:1,z:700}};if(kind==='partner'){c.life!.partners=['partner'];d.population.citizens!.push({...structuredClone(c),id:'partner',name:'Partner',life:newAdultLife('partner',now-1000)});}if(kind==='parent'){c.life!.children=['baby'];const child=newAdultLife('baby',now);child.ageAtStart=0;child.parents=[c.id,'other'];d.population.families={startedAt:now,nextAt:now+1,sequence:1,plans:[],events:[],children:[{id:'baby',name:'Baby',home:'willow',appearance:1,bornAt:now,life:child,temperament:{sociability:50,curiosity:50,caution:50,ambition:50,diligence:50,generosity:50},personality:{sociability:50,curiosity:50,caution:50,ambition:50,diligence:50,generosity:50},nutrition:100,care:100,fedAt:now,careAt:now,upbringingAt:now}]};}});await advanceHouseholdMigration(f.parties,f.locks,save,now,8,f.routes);assert(!citizen(f.source).mobility?.move,kind);}
});
test('away household citizens cannot finish work or collect wages while travelling',async()=>{
 const f=fixture();edit(f.source,d=>d.meals=12);await advanceTravelShopping(f.parties,f.locks,save,now,8,f.routes);const d=islandDevelopment(f.source.hero),c=d.population.citizens![0];c.work!.task={job:'wood',target:'island-tree-0',startedAt:now-120000,endsAt:now,from:{x:0,z:700},to:{x:1,z:700}};d.population.workforce!.lastAt=now-30000;const before=c.work!.savings,h={wood:0};advanceCitizenWorkforce(h,d,now);assert.equal(h.wood,0);assert.equal(c.work!.savings,before);assert(!c.work!.task);
});
test('shared-world shortages warn rather than erase household identities before destination choice',()=>{
 const f=fixture(),d=islandDevelopment(f.source.hero);d.kingdom.sharedMigration=true;const c=structuredClone(d.population.citizens![0]);advanceHouseholds(d,now+900000);assert(d.population.citizens!.some(v=>v.id===c.id));assert(d.population.events.some(e=>e.reason.includes('reachable kingdoms')));
});
test('household meals reserve only outstanding named meals, not a second portion after they ate',()=>{
 const f=fixture(),d=islandDevelopment(f.source.hero);d.residents[0].present=true;d.residents[0].foodAt=now;d.population.lastAt=now;d.projects[0].builtAt=now;d.meals=2;advanceResidentFood(d,0,now+300000);assert.equal(d.meals,1);advanceHouseholds(d,now+300000);assert.equal(d.meals,0);assert.equal(d.population.unhappyTicks,0);
});
test('household movement and reservations survive normal save readers and reject invalid journeys',async()=>{
 const f=fixture();await advanceResidentMigration(f.parties,f.locks,save,now,8,f.routes);await advanceResidentMigration(f.parties,f.locks,save,now+departureGrace,8,f.routes);const c=citizen(f.source);assert.deepEqual(readCitizenWorldMobility(c.mobility),c.mobility);assert.equal(readCitizenWorldMobility({...c.mobility,move:{...c.mobility!.move,legs:[]}})!.move,undefined);assert.equal(islandDevelopment(f.host.hero).population.worldArrivals![0].uid,c.id);
});
test('a source reset releases its destination reservation, but an unloaded source is not presumed deleted',async()=>{
 const f=fixture();await advanceResidentMigration(f.parties,f.locks,save,now,8,f.routes);assert.equal(reservedHomeSpaces(islandDevelopment(f.host.hero),'home:1'),1);
 await advanceResidentMigration([f.host,f.hub],f.locks,save,now+60000,8,f.routes);assert.equal(reservedHomeSpaces(islandDevelopment(f.host.hero),'home:1'),1);
 edit(f.source,d=>{d.population.citizens=[];d.population.households=0;});await advanceResidentMigration(f.parties,f.locks,save,now+120000,8,f.routes);assert.equal(reservedHomeSpaces(islandDevelopment(f.host.hero),'home:1'),0);
});
test('named specialists also use connecting ferries and reserve housing during notice',async()=>{
 const f=fixture();edit(f.source,d=>{d.population.citizens=[];d.population.households=0;Object.assign(d.residents[0],{present:true,job:'wood',hunger:0,happiness:20,savings:31,assignedAt:now,lastAt:now,jobXP:{wood:60},citizen:{uid:'named-traveller',name:'Mara',talent:'wood',settledAt:1,origin:'source'}});});edit(f.host,d=>{d.cottages[1].wood=20;d.cottages[1].builtAt=1;});
 await advanceResidentMigration(f.parties,f.locks,save,now,8,f.routes);let w=islandDevelopment(f.source.hero).residents[0];assert.equal(w.movePlan?.phase,'notice');assert.equal(islandDevelopment(f.host.hero).residents[1].incoming?.uid,'named-traveller');
 edit(f.host,d=>d.kingdom.nextArrivalAt=1);const b=islandDevelopment(f.host.hero);advanceKingdom(b,now+60000);assert(!b.residents[1].present,'ordinary settlers cannot consume the reserved specialist home');
 await advanceResidentMigration(f.parties,f.locks,save,now+departureGrace,8,f.routes);w=islandDevelopment(f.source.hero).residents[0];assert.equal(w.movePlan?.legs?.length,2);const at=w.movePlan!.arrivesAt;await advanceResidentMigration(f.parties,f.locks,save,at,8,f.routes);assert.equal(islandDevelopment(f.host.hero).residents[1].citizen?.uid,'named-traveller');assert.equal(islandDevelopment(f.host.hero).residents[1].savings,31);
});


test('reserved offer money is real, survives saving and refunds exactly once when the workplace closes',async()=>{
 const f=fixture(),initial=islandDevelopment(f.host.hero).economy.treasury,before=money(f.parties);await advanceHouseholdMigration(f.parties,f.locks,save,now,8,f.routes);
 let b=islandDevelopment(f.host.hero);assert.equal(b.economy.treasury,initial-4);assert.equal(b.population.worldArrivals![0].funding,4);assert.equal(money(f.parties),before);
 edit(f.host,d=>d.steward.enabled=false);await advanceHouseholdMigration(f.parties,f.locks,save,now+60000,8,f.routes);
 b=islandDevelopment(f.host.hero);assert.equal(b.economy.treasury,initial);assert.equal(b.population.worldArrivals!.length,0);assert(!citizen(f.source).mobility!.move);assert.match(citizen(f.source).mobility!.decision!.text,/workplace|paused/);
 await advanceHouseholdMigration(f.parties,f.locks,save,now+120000,8,f.routes);assert.equal(money(f.parties),before);assert.equal(islandDevelopment(f.host.hero).economy.treasury,initial);
});

test('temporary poor meals do not cancel an accepted funded offer or spend its reserved wages',async()=>{
 const f=fixture();await advanceHouseholdMigration(f.parties,f.locks,save,now,8,f.routes);const job=citizen(f.source).mobility!.move!.job;
 edit(f.host,d=>{d.economy.treasury=0;d.vegetables=0;d.meals=0;d.population.living=[{at:now,food:100,happiness:80},{at:now+30000,food:100,happiness:80},{at:now+60000,food:100,happiness:80},{at:now+90000,food:0,happiness:80}];});
 const b=islandDevelopment(f.host.hero);assert.equal(householdFoodReliability(b,now+90000),75);assert.equal(householdWorkOffer(b,citizen(f.source),now+90000,false,job),job);
 await advanceHouseholdMigration(f.parties,f.locks,save,now+90000,8,f.routes);assert.equal(citizen(f.source).mobility!.move!.phase,'notice');assert.equal(islandDevelopment(f.host.hero).population.worldArrivals![0].funding,4);
});

test('a mature notice finishes current work and stops taking new tasks so the citizen can actually depart',async()=>{
 const f=fixture();await advanceHouseholdMigration(f.parties,f.locks,save,now,8,f.routes);const leaves=citizen(f.source).mobility!.move!.leavesAt;
 const d=islandDevelopment(f.source.hero),c=d.population.citizens![0];d.population.workforce!.lastAt=leaves-30000;c.work!.task={job:'cook',target:'kitchen',startedAt:leaves-120000,endsAt:leaves,from:{x:0,z:700},to:{x:-9,z:675}};d.vegetables=2;
 advanceCitizenWorkforce(f.source.hero,d,leaves);assert(!c.work!.task);assert.match(c.work!.status,/ferry/);f.source.hero.combatLoot=JSON.stringify({version:1,island:d});
 await advanceHouseholdMigration(f.parties,f.locks,save,leaves,8,f.routes);assert.equal(citizen(f.source).mobility!.move!.phase,'journey');
});

test('arrival with no previous work record keeps reserved wages and pays only after productive work',async()=>{
 const f=fixture();edit(f.source,d=>delete d.population.citizens![0].work);await advanceHouseholdMigration(f.parties,f.locks,save,now,8,f.routes);await advanceHouseholdMigration(f.parties,f.locks,save,now+departureGrace,8,f.routes);const arrival=citizen(f.source).mobility!.move!.arrivesAt;await advanceHouseholdMigration(f.parties,f.locks,save,arrival,8,f.routes);
 const d=islandDevelopment(f.host.hero),c=d.population.citizens![0];assert.equal(c.work!.settlement!.credit,4);assert.equal(c.work!.savings,0);d.economy.treasury=0;d.population.workforce!.lastAt=arrival;c.work!.manual='wood';
 advanceCitizenWorkforce(f.host.hero,d,arrival+30000);assert(!c.work!.task);assert.equal(c.work!.savings,0);advanceCitizenWorkforce(f.host.hero,d,arrival+90000);assert(c.work!.task);assert.equal(c.work!.savings,0);advanceCitizenWorkforce(f.host.hero,d,(c.work as import('./citizen-workforce-model').CitizenWork).task!.endsAt);assert.equal(c.work!.savings,1);assert.equal(c.work!.settlement!.credit,3);assert.equal(d.economy.treasury,0);assert.equal(f.host.hero.wood,3);
});

test('unused starting wages refund on expiry and treasury overflow retains the money',()=>{
 const d=readIslandDevelopment(),w={settlement:{job:'wood' as const,until:now,credit:3}};d.economy.treasury=4294967295;assert(!expireSettlementEmployment(d,w,now));assert.equal(w.settlement!.credit,3);const offer={funding:4};assert(!refundOfferFunding(d,offer));assert.equal(offer.funding,4);d.economy.treasury=10;assert(expireSettlementEmployment(d,w,now));assert.equal(d.economy.treasury,13);assert(!w.settlement);assert(refundOfferFunding(d,offer));assert(refundOfferFunding(d,offer));assert.equal(d.economy.treasury,17);
});

test('living history is bounded, idempotent and measures served meals rather than a newly stocked shelf',()=>{
 const d=readIslandDevelopment();d.population.happiness=70;for(let i=0;i<12;i++)observeSettlementLiving(d,now+i*300000,i===11?0:100);assert(d.population.living!.length<=8);assert(!observeSettlementLiving(d,now,0));const view=settlementLivingView(d,now+11*300000,0);assert.equal(view.food,75);assert.equal(view.samples,4);assert.equal(view.happiness,70);assert.equal(readSettlementLiving([{at:-1,food:1,happiness:1},{at:now,food:200,happiness:-1},{at:now,food:0,happiness:0}]).length,1);assert.equal(settlementLivingView(d,now+30*300000,20).food,20);
});


test('real household food trips earn a repeat customer and a raised price disappoints them without duplicate money or memories',async()=>{
 const f=fixture();edit(f.host,d=>{d.visitors.shelves.potions.stock=0;Object.assign(d.visitors.shelves.kitchen,{stock:8,stockedAt:1,price:3});});const before=money(f.parties);let at=now;
 for(let visit=0;visit<2;visit++){
  await advanceTravelShopping(f.parties,f.locks,save,at,8,f.routes);const t=citizen(f.source).mobility!.shopping!;assert.equal(t.startedAt,at);assert.equal(t.store,'kitchen');assert.equal(!!t.returningCustomer,visit>0);if(visit)assert.match(t.reason,/returned after 1 good purchase/);
  await advanceTravelShopping(f.parties,f.locks,save,t.buyAt,8,f.routes);assert.equal(citizen(f.source).mobility!.shopping!.outcome,'bought');assert.equal(money(f.parties),before);await advanceTravelShopping(f.parties,f.locks,save,t.endAt,8,f.routes);assert.equal(money(f.parties),before);at=t.endAt+1800000;
 }
 const host=islandDevelopment(f.host.hero);assert.equal(shopCustomerView(host.visitors.customers,'kitchen',at).regulars,1);assert.equal(citizen(f.source).mobility!.shopMemories![0].paidVisits,2);
 while((at-worldDayEpoch)%worldDayDurationMs<worldDayDurationMs*.08||(at-worldDayEpoch)%worldDayDurationMs>=worldDayDurationMs*.5)at+=60000;
 await advanceTravelShopping(f.parties,f.locks,save,at,8,f.routes);const t=citizen(f.source).mobility!.shopping!;assert.equal(t.startedAt,at);edit(f.host,d=>d.visitors.shelves.kitchen.price=4);const snapshot=JSON.stringify(f.parties);const failed=await advanceTravelShopping(f.parties,f.locks,async()=>{throw Error('disk');},t.buyAt,8,f.routes);assert.equal(failed.failed,1);assert.equal(JSON.stringify(f.parties),snapshot);
 await advanceTravelShopping(f.parties,f.locks,save,t.buyAt,8,f.routes);assert.equal(citizen(f.source).mobility!.shopping!.outcome,'expensive');assert(shopPreference(citizen(f.source).mobility!.shopMemories,'host','kitchen',4,t.buyAt).blocked);assert.equal(money(f.parties),before);const once=JSON.stringify(f.parties);await advanceTravelShopping(f.parties,f.locks,save,t.buyAt,8,f.routes);assert.equal(JSON.stringify(f.parties),once);
});
