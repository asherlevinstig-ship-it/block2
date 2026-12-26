import {workProgress} from './resident-profiles';
import {worldDayEpoch,worldDayDurationMs} from './day-night';
import {generateIslandResources} from './island-resources';
import {essentialStoneSurveyNeeded,inspectEssentialQuarry} from './steward-essentials';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment,type IslandDevelopment} from './island-development';
import {upgradeIslandHall,townHallTier} from './island-hall-upgrades';
import {advanceHallConstruction,hallConstructionSite} from './hall-construction';
import {hallBuildingLock,unlockHallCards,readHallConstruction} from './hall-growth-model';
import {prepareHallUpgrade,hallPreparationCost} from './hall-preparation';
import {builderSites,builderSite} from './resident-building';
import {constructionSites,contributeAtSite,finishTestingConstruction} from './construction';
import {constructionSupplyReserve} from './construction-supply';
import {contractNeeds} from './kingdom-contracts';
import {runSupplyContracts} from './kingdom-contracts';
import {readSupplyContracts} from './kingdom-contracts-model';
import {advanceSteward,stewardTasks} from './kingdom-steward';
import {advanceResidents} from './resident-jobs';
import {citizenConstructionWork} from './citizen-building';
import {placementReason} from './island-planning';
import {snapshotProfile,restoreProfile} from './profile';
const at=1800000000000;
function hero(){const d=readIslandDevelopment({hall:{wood:30,builtAt:1,tier:1},stone:100,meals:12,kingdom:{startedAt:1,lastAt:at},economy:{startedAt:1,treasury:2000,nextPayAt:at+300000},steward:{enabled:true,initializedAt:1,reserve:20,nextAt:at,cards:['knowledge-is-wealth']}});d.cottages.forEach((c,i)=>{if(i>0)c.cancelled=true;});d.cottages[0].wood=20;d.cottages[0].builtAt=1;d.residents.forEach((w,i)=>{w.present=i===0;w.job='rest';w.lastAt=w.wageCursor=at;w.assignedAt=at-600000;w.hunger=w.rest=100;w.fedUntil=at+3600000;w.foodAt=w.mealAt=at;});return {name:'Founder',x:8,z:704,wood:150,gold:7,woodcutting:1250,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};}
function save(h:ReturnType<typeof hero>,d:IslandDevelopment){h.combatLoot=JSON.stringify({version:1,island:d});}

test('approval holds actual materials and gold once; the old tier remains active until paid builders finish',()=>{
 const h=hero(),wood=h.wood;assert(upgradeIslandHall(h,at,'treasury').ok);let d=islandDevelopment(h);assert.equal(h.wood,wood-60);assert.equal(d.stone,70);assert.equal(d.economy.treasury,1750);assert.equal(h.gold,7);assert.equal(d.hall.tier,1);assert.equal(d.hall.construction?.wood,0);assert(builderSites(d).some(s=>s.key==='hall-upgrade'));
 const before=JSON.stringify(h);assert(!upgradeIslandHall(h,at+1,'treasury').ok);assert.equal(JSON.stringify(h),before);assert(!contributeAtSite(h,{id:'hall-upgrade',action:'contribute'},at+2).ok);assert(!finishTestingConstruction(h,true,at+2,'hall-upgrade').ok);
 for(let n=0;n<2;n++)assert(advanceHallConstruction(d,at+n+1));assert.equal(d.hall.tier,1);assert.equal(d.hall.construction!.stone,30);assert.equal(d.hall.construction!.wood,60);assert.equal(d.hall.construction!.work,0);save(h,d);const restored=hero();restoreProfile(restored,snapshotProfile(h));d=islandDevelopment(restored);for(let n=0;n<3;n++)assert(advanceHallConstruction(d,at+100+n));assert.equal(d.hall.tier,2);assert.equal(d.hall.upgradedAt,at+102);assert.equal(hallConstructionSite(d),undefined);assert(constructionSites({...restored,combatLoot:JSON.stringify({version:1,island:d})}).find(s=>s.id==='hall-upgrade')!.builtAt);assert(!advanceHallConstruction(d,at+200));assert.equal(restored.wood,wood-60);
});
test('reserved Hall materials cannot be charged again by trade or gathering goals and remain buildable from an empty common stock',()=>{
 const h=hero();h.wood=60;let d=islandDevelopment(h);d.stone=30;save(h,d);assert(upgradeIslandHall(h,at,'treasury').ok);d=islandDevelopment(h);assert.equal(h.wood,0);assert.equal(d.stone,0);assert.equal(hallPreparationCost(d),undefined);assert.equal(builderSite(d,0,0)?.key,'hall-upgrade');assert(stewardTasks(h,d,at).some(t=>t.job==='build'));assert(!contractNeeds(h,d,at).some(n=>n.reason.includes('Hall')||n.project==='hall-upgrade'));assert.deepEqual(constructionSupplyReserve(d),{wood:0,stone:0});assert(citizenConstructionWork(h,d,'hall-upgrade',at+1));assert.equal(h.wood,0);assert.equal(d.stone,0);
});
test('a functioning Steward prepares the next tier and requests missing supplies without spending or automatically approving',()=>{
 const h=hero(),d=islandDevelopment(h);d.steward.enterprise={enabled:true,kind:'natural',startedAt:1,nextAt:at,work:0,status:'',crafted:0,listed:0};h.wood=2;d.stone=1;save(h,d);assert.equal(hallPreparationCost(d)?.tier,2);assert(stewardTasks(h,d,at).some(t=>t.job==='wood'));assert(stewardTasks(h,d,at).some(t=>t.job==='stone'));const needs=contractNeeds(h,d,at);assert.equal(needs.find(n=>n.good==='wood')!.target,60);assert.equal(needs.find(n=>n.good==='stone')!.target,30);assert.equal(d.economy.treasury,2000);assert.equal(d.hall.tier,1);assert.equal(d.hall.construction,undefined);assert(prepareHallUpgrade(h,'cancel',at).ok);assert.equal(hallPreparationCost(islandDevelopment(h)),undefined);assert(prepareHallUpgrade(h,'prepare',at+1).ok);
});
test('the Steward assigns builders automatically and the paid resident engine completes the Hall without granting a tier early',()=>{
 const h=hero();assert(upgradeIslandHall(h,at,'treasury').ok);let d=islandDevelopment(h);advanceSteward(h,d,at);assert.equal(d.residents[0].job,'build');save(h,d);advanceResidents(h,at);for(let n=1;n<=100&&townHallTier(islandDevelopment(h))===1;n++)advanceResidents(h,at+n*30000);d=islandDevelopment(h);assert.equal(d.hall.tier,2);assert(d.hall.construction?.completedAt);assert(d.economy.treasury<1750,'actual builder wages must be paid');assert.equal(h.gold,7);assert(d.hall.policyUnlocks?.includes('school'));assert(!d.hall.policyUnlocks?.includes('inn'));
});
test('card rewards are earned at completion, survive card changes, and legacy buildings are retained',()=>{
 const h=hero();assert(upgradeIslandHall(h,at,'treasury').ok);const d=islandDevelopment(h);assert(!d.hall.policyUnlocks?.includes('school'));for(let n=0;n<40;n++)advanceHallConstruction(d,at+n+1);assert.equal(hallBuildingLock(d,'school'),'');assert.match(hallBuildingLock(d,'inn'),/matching kingdom card/);assert.match(placementReason(d,'inn',30,675,0),/matching kingdom card/);d.steward.cards=['trade-builds-bridges'];unlockHallCards(d);d.steward.cards=[];assert.equal(hallBuildingLock(d,'school'),'');assert.equal(hallBuildingLock(d,'inn'),'');assert.match(hallBuildingLock(d,'adventurers-guild'),/matching/);assert.equal(hallBuildingLock(readIslandDevelopment({hall:{tier:2,wood:30,builtAt:1}}),'inn'),'');
});
test('corrupt progress cannot introduce an unapproved or completed Hall tier',()=>{
 for(const patch of [{tier:3},{wood:61},{stone:-1},{work:7},{completedAt:at+1}])assert.equal(readHallConstruction({tier:2,startedAt:at,wood:0,stone:0,work:0,completedAt:0,...patch},1),undefined);
 const raw=readIslandDevelopment({hall:{tier:1,wood:30,builtAt:1,construction:{tier:3,startedAt:at,wood:120,stone:70,work:6,completedAt:at+1}}});assert.equal(raw.hall.construction,undefined);assert.equal(raw.hall.tier,1);
});
test('Hall preparation buys real listed timber, pays another kingdom and waits for the airship before stock increases',async()=>{
 const buyer=hero(),seller=hero();buyer.wood=2;const b=islandDevelopment(buyer),s=islandDevelopment(seller);
 for(const d of [b,s])d.projects=[{id:'airship-dock',x:-35,z:675,rotation:0,wood:40,stone:20,builtAt:1,placedAt:1}];
 b.hall.preparation={tier:2,startedAt:at};b.steward.contracts=readSupplyContracts({enabled:true,hourlyBudget:60,pricePercent:100,nextAt:at});
 s.market.listings=[{id:1,good:'wood',quantity:20,price:1,createdAt:at-1}];s.market.nextId=2;
 save(buyer,b);save(seller,s);const parties=[{id:'hall-buyer',key:'hall-buyer',slot:0,hero:buyer},{id:'hall-supplier',key:'hall-supplier',slot:1,hero:seller}];
 await runSupplyContracts(parties,at,new Set(),async()=>{});const paid=islandDevelopment(buyer),cargo=paid.steward.contracts!.cargo!;assert(cargo);assert.equal(cargo.good,'wood');assert.equal(buyer.wood,2);assert.equal(islandDevelopment(seller).economy.treasury,2000+cargo.gold);assert.equal(paid.economy.treasury,2000-cargo.gold);assert.equal(paid.hall.construction,undefined);
 await runSupplyContracts(parties,cargo.arriveAt+1,new Set(),async()=>{});assert.equal(buyer.wood,2+cargo.quantity);assert.equal(islandDevelopment(buyer).hall.tier,1);assert.equal(islandDevelopment(buyer).hall.construction,undefined);
});
test('approved Hall progress catches up offline without replaying deliveries or the upgrade payment',()=>{
 const online=hero();assert(upgradeIslandHall(online,at,'treasury').ok);const offline=structuredClone(online);
 for(const h of [online,offline]){const d=islandDevelopment(h);advanceSteward(h,d,at);save(h,d);advanceResidents(h,at);}
 for(let n=1;n<=60;n++)advanceResidents(online,at+n*30000);advanceResidents(offline,at+1800000);
 const a=islandDevelopment(online),b=islandDevelopment(offline);assert.deepEqual(a.hall,b.hall);assert.equal(a.hall.tier,2);assert.equal(online.wood,offline.wood);assert.equal(a.stone,b.stone);const paid=b.economy.ledger.filter(l=>l.kind==='development'&&l.at===at&&l.amount===250);assert.equal(paid.length,1);assert.equal(paid[0].amount,250);const state=JSON.stringify(offline);advanceResidents(offline,at+1800000);assert.equal(JSON.stringify(offline),state);
});
test('automatic preparation waits for affordable growth and then keeps the plan through ordinary treasury fluctuations',()=>{
 const h=hero(),d=islandDevelopment(h);d.steward.enterprise={enabled:true,kind:'natural',startedAt:1,nextAt:at,work:0,status:'',crafted:0,listed:0};d.economy.treasury=100;assert.equal(hallPreparationCost(d),undefined);
 d.economy.treasury=2000;advanceSteward(h,d,at);assert.equal(d.hall.preparation?.tier,2);d.economy.treasury=100;assert.equal(hallPreparationCost(d)?.tier,2);assert.equal(d.hall.construction,undefined);assert.equal(d.hall.tier,1);
});

test('an unsurveyed Hall preparation queues a paid quarry inspection; escrowed materials need no second survey',()=>{const h=hero(),d=islandDevelopment(h);d.resources=generateIslandResources(218843730);d.hall.preparation={tier:2,startedAt:at};d.stone=0;d.survey.found=[];assert(essentialStoneSurveyNeeded(d));assert(stewardTasks(h,d,at).some(t=>t.job==='stone'));d.residents[0].job='stone';assert(inspectEssentialQuarry(d,0,at));assert.deepEqual(d.survey.found,['quarry']);assert.equal(d.stone,0);assert(!inspectEssentialQuarry(d,0,at+1));delete d.hall.preparation;d.hall.construction={tier:2,startedAt:at,wood:0,stone:0,work:0,completedAt:0};d.survey.found=[];assert(!essentialStoneSurveyNeeded(d));});

test('a small Hall crew works during the day rather than reserving most residents for a future night shift',()=>{const h=hero(),d=islandDevelopment(h),day=worldDayEpoch+worldDayDurationMs*40+worldDayDurationMs*.3;d.schedulesStartedAt=day-600000;d.hall.preparation={tier:2,startedAt:day-600000};d.projects=[{id:'kitchen',x:-9,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'vegetable-patch',x:15,z:675,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1}];d.stone=0;d.meals=12;d.vegetables=30;h.wood=0;d.steward.nextAt=day;for(let i=0;i<3;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;delete d.cottages[i].cancelled;Object.assign(d.residents[i],{job:i===0?'rest':i===1?'farmer':'cook',present:true,shift:i===0?'day':'night',managedShift:true,assignedAt:day-600000,rest:90,hunger:100});}const tasks=stewardTasks(h,d,day);assert(!tasks.some(t=>t.shift==='night'&&(t.job==='cook'||t.job==='farmer')));advanceSteward(h,d,day);advanceSteward(h,d,day+60000);assert(d.residents.some(w=>w.job==='wood'&&w.shift==='day'));assert(d.residents.some(w=>w.job==='stone'&&w.shift==='day'));});

test('each reserved Hall delivery and finishing effort is counted as productive resident work',()=>{const h=hero();assert(upgradeIslandHall(h,at,'treasury').ok);const d=islandDevelopment(h);for(let n=0;n<5;n++){const before=workProgress(h,d);assert(advanceHallConstruction(d,at+n+1));assert.notEqual(workProgress(h,d),before);}const completed=workProgress(h,d);assert(!advanceHallConstruction(d,at+100));assert.equal(workProgress(h,d),completed);});

test('a supplied rested starter builder completes Tier 2 within five minutes in the resident work engine',()=>{const h=hero();assert(upgradeIslandHall(h,at,'treasury').ok);const d=islandDevelopment(h);advanceSteward(h,d,at);save(h,d);advanceResidents(h,at);let finished=0;for(let n=1;n<=10;n++){advanceResidents(h,at+n*30000);if(islandDevelopment(h).hall.tier===2){finished=n*30000;break;}}assert(finished>0&&finished<=300000,'healthy paid crew should finish within five minutes');});
