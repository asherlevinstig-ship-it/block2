import {advanceQuarryGrowth} from './quarry-growth';
import {planStewardDirectionSite} from './steward-direction-siting';
import {dragonTradeNeedsUnloading} from './dragon-trade-work';
import {dragonCargoWaiting} from './dragon-cargo';
import {dragonRoutineCareNeeded} from './dragon-roost-life';
import {dragonExplorationWork} from './dragon-exploration';
import {startDragonEgg,deliverDragonEgg,dragonCareBlock,dragonKeeperNeeded} from './dragon-nursery';
import {pendingAdventurerBlades} from './adventurer-equipment';
import {advanceToolGrowth} from './tool-growth';
import {newIronreachProgress} from './ironreach-model';
import {deliverIronreach,ironreachTasks,ironreachWoodGoal,prepareIronreach,ironreachHandoff} from './ironreach';
import {advanceQuarryDepot,quarryStockGoal} from './quarry-outpost';
import {needsContractSupport,prepareDefenceContractSupport} from './defence-contract-support';
import {innOpeningTask} from './inn-opening';
import {observePhilosophyProjects,planPhilosophyDevelopment,activePhilosophyProject} from './philosophy-development';
import {hallReliefNeeded,hallBuilderReady,assignedHallBuilders} from './hall-work-status';
import {marketDayStocking,marketDayServing} from './market-day-model';
import {marketDayTailorGoal} from './retail-stock-model';
import {availableKitTimber,kitProjectTask,kitProjectHandoff} from './kit-impact';
import {stewardSpecialityPlan,specialityTaskPriority} from './steward-speciality';
import {advanceCapitalProject,capitalAvailable} from './capital-project';
import {ironExpeditionTasks,ironExpeditionCommitted,ironExpeditionHandoff} from './iron-expedition';
import {advanceResourceExpedition,deliverResourceExpedition} from './resource-expedition';
import {repeatTradeProduction} from './steward-repeat-trade';
import {advanceDirectionProject,directionProjectWork} from './direction-project';
import {cardWorkBias} from './kingdom-direction';
import {observeFoodRecovery} from './food-recovery';
import {mealCapacity} from './island-food';
import {firstMealNeedsCook} from './starting-meal';
import {starterTradeAction,starterTradeWork} from './starting-island-trade';
import {bakeryShiftSupply,bakerySupplyPlan} from './bakery-supply';
import {upgradeQuarryOrder} from './town-upgrades';
import {residentWorkMatch,matchNewcomerVacancies} from './resident-work-match';
import {planKingdomExpansion} from './kingdom-expansion';
import {hospitalityStaffing} from './hospitality-staffing';
import {hospitalityResponse} from './hospitality-response';
import {demandStaffing,planDemandDevelopment} from './demand-development';
import {exportProductionNeed} from './kingdom-export-orders';
import {planStewardEssentials,essentialInfrastructurePending,essentialStoneSurveyNeeded} from './steward-essentials';
import {planStewardPublicWorks,publicWorksSupplyGoal} from './steward-public-works';
import {validFocusLoadout,readFocusCards} from './kingdom-focus-model';
import {cooperationBusy} from './resident-cooperation-model';
import {schoolPoint} from './kingdom-school';
import {innPoint} from './kingdom-inn';
import {bakeryWorkNeeded} from './breadworks';
import {breadWorkPossible,breadReserve,flourReserve} from './breadworks';
import {farmhouseReady,farmhouseReserve,kitchenIngredient} from './farmhouse';
import {citizenGiftJobBonus} from './citizen-gift-life';
import {unlockHallCards} from './hall-growth-model';
import {hallPreparationCost} from './hall-preparation';
import {advanceSpecialistCareers} from './citizen-careers';
import {shopReplenishment,retailProductionTargets} from './shop-replenishment';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {activeChildCare} from './citizen-families-model';
import {constructionSupplyHandoff} from './construction-supply';
import {tradePortCanWork} from './trade-port';
import {kingdomCashPosition} from './kingdom-finance';
import {releaseFoundingAssignment,startFoundingAssignment} from './kingdom-founding-model';
import {workshopMaterialTargets,workshopLocalJob} from './workshop-supplies';
import {assistantEmployer} from './business-expansion-model';
import {advanceBusinessStaff,expansionCanBuild} from './business-expansion';
import {squareCanWork,squareBenchCanCraft} from './resident-square';
import {commissionJob,commissionPath} from './commission-paths-model';
import {residentName} from './resident-migration-model';
import {kingdomDevelopmentAction} from './kingdom-development';
import {forgeUpgradeCanWork,forgeUpgradeNeed} from './kingdom-development-model';
import {localSpecialistJob} from './kingdom-specialities';
import {equipGatheringTools} from './kingdom-tool-supply';
import {residentInitiativeAction} from './resident-initiatives';
import {residentBusinessAction} from './resident-businesses';
import {businessForStore,businessOperator} from './resident-business-model';
import {publicResidentWage} from './resident-wages-model';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {residentPersonality,residentJobDisposition} from './resident-personality';
import {shieldRepairQueue,shieldRepairShortage,shieldRepairsPaused} from './shield-repairs';
import {shieldRepairCost} from './kingdom-shields-model';
import {readSupplyContracts} from './kingdom-contracts-model';
import {advanceEnterprise,enterpriseTasks,enterpriseReserve} from './kingdom-enterprise';
import {enterpriseKinds} from './kingdom-enterprise-model';
import {merchantVisit} from './island-trade';
import {islandDevelopment,islandCottages,hallBuilt,type IslandDevelopment,type ResidentJob,type ResidentWork} from './island-development';
import {readCombatLoot} from './combat-loot';import {personalIslandRegion} from './personal-island';
import {residentPresent,migrationDuration} from './kingdom';import {kingdomPopulation} from './kingdom-population';
import {hasIslandBuilding} from './island-planning';import {builderSites} from './resident-building';import {discoveredDeposit} from './island-deposits';
import {residentWage,accrueResidentWages,residentShoppingNow,settleResidentArrears} from './resident-economy';import {residentFurnishingNow,furnishingNeed} from './resident-furnishing';import {residentMealBreak} from './island-food';
import {recoverCourierOrders} from './resident-courier';import {residentTalent} from './resident-profiles';import {residentRoutine,residentCanStartWork,routinePhase} from './resident-schedules';
import {shopkeeperShortage} from './shopkeepers';import {stewardFocuses} from './kingdom-steward-model';
import {huntingLodgeNeedsWorker,huntingLodgePlan} from './hunting-lodge';
import {advanceRaidRecovery,raidRecoveryTasks} from './raid-recovery';
import {prepareKingdomDefence,defenceSupplyTasks,policyGuardOreTarget} from './defence-readiness';
import {chooseRaiderStronghold,advanceStrongholdUpgrade} from './raider-stronghold';
export const stewardInterval=60000,stewardJobHold=300000;
function hunterCanSwitch(d:IslandDevelopment,w:ResidentWork,at:number){
 return w.job==='hunter'&&!huntingLodgeNeedsWorker(d,at)&&!huntingLodgePlan(d,at).orders;
}
function tailorRestockComplete(h:{wood:number;combatLoot?:string},d:IslandDevelopment,w:ResidentWork,at:number){
 if(w.job!=='shopkeeper'||w.shopStore!=='tailor')return false;
 const plan=shopReplenishment(d,'tailor',at);
 return !plan.reorder||plan.reserve>0&&!!shopkeeperShortage(h,d,'tailor');
}
const tailorDeliveryPriority=100;
function tailorDeliveryNeedsRestock(d:IslandDevelopment,at:number){
 return d.steward.reinvestShops&&
  d.steward.contracts?.history.some(r=>r.good==='leather'&&r.at<=at&&r.at>d.visitors.shelves.tailor.stockedAt);
}

type Owner={x:number;z:number;wood:number;health?:number;rideMode?:string;castAt?:number;woodcutTree?:string;combatLoot?:string};
type Task={hall?:true;relief?:boolean;minimumRest?:number;shift?:'day'|'night';job:ResidentJob;priority:number;reason:string;store?:'tavern'|'bakery'|'blacksmith'|'tailor'|'potions'|'kitchen'};
const same=(w:IslandDevelopment['residents'][number],t:Task)=>w.job===t.job&&(!t.shift||w.shift===t.shift)&&(t.job!=='shopkeeper'||w.shopStore===t.store);
export function stewardTasks(h:{wood:number;combatLoot?:string},d:IslandDevelopment,at=Date.now()):Task[]{const tasks:Task[]=[],s=d.steward,add=(job:ResidentJob,priority:number,reason:string,store?:Task['store'],shift?:Task['shift'],minimumRest?:number)=>tasks.push({job,priority,reason,...(store?{store}:{}),...(shift?{shift}:{}),...(minimumRest?{minimumRest}:{})}),cashLow=kingdomCashPosition(d).low,population=kingdomPopulation(d),food=kingdomFoodPlan(d),retail=retailProductionTargets(d,at),mealGoal=Math.max(food.meals,retail.meals),dayShift=d.schedulesStartedAt?'day' as const:undefined,hungry=d.meals+d.bread*2<Math.max(2,population.foodPerBreak),kitchen=hasIslandBuilding(d,'kitchen'),farm=farmhouseReady(d)||hasIslandBuilding(d,'vegetable-patch')||!!discoveredDeposit(d,'farmer');
 if(d.steward.capitalProject?.placedAt&&capitalAvailable(d,d.steward.capitalProject.target))add('build',88,'Build the capital project with colony supplies.');
 const hospitality=hospitalityResponse(d,at),service=hospitalityStaffing(d,at),bakerySupply=bakerySupplyPlan(d,at);
 const opening=innOpeningTask(d,at);if(opening)tasks.push(opening);
 if(bakerySupply?.stage==='grow')add('farmer',99,'Grow grain for the Mill and Bakery.');
 if(huntingLodgeNeedsWorker(d,at)){const funded=huntingLodgePlan(d,at).orders>0,shift=funded&&!hungry&&!cashLow&&d.schedulesStartedAt?(routinePhase('day',at).phase==='work'?'day' as const:'night' as const):dayShift;add('hunter',funded?100:s.focus==='prosperity'?94:82,funded?'Hunt and cure leather for funded kingdom orders.':'Hunt and cure leather at the Hunting Lodge.',undefined,shift,funded&&shift?35:undefined);}
 const exportNeed=exportProductionNeed(h,d);if(exportNeed?.job)add(exportNeed.job,70,'Prepare '+exportNeed.name+' for the selected kingdom order.',undefined,dayShift);if(exportNeed?.good==='potions'&&d.herbs<2&&(hasIslandBuilding(d,'herb-garden')||discoveredDeposit(d,'gardener')))add('gardener',71,'Grow herbs for the selected kingdom order.',undefined,dayShift);if(exportNeed?.good==='meals'&&!kitchenIngredient(d)&&farm)add('farmer',71,'Grow food for the selected kingdom order after residents are fed.',undefined,dayShift);
 if(schoolPoint(d)){add('teacher',66,'Teach practical skills during citizen free time.',undefined,dayShift);if(d.schedulesStartedAt)add('teacher',65,'Offer evening classes after the day shift.',undefined,'night');}
 if(innPoint(d)&&(service.inn||activePhilosophyProject(d)?.id==='inn')){const boost=!hungry&&(hospitality.preparing||hospitality.cover);add('innkeeper',boost?94:70,boost?'Prepare rooms after guests missed out.':'Prepare guest rooms and host paying travellers.',undefined,dayShift);if(d.schedulesStartedAt)add('innkeeper',!hungry&&hospitality.cover?93:69,!hungry&&hospitality.cover?'Keep reception open for guests who found it closed.':'Keep Inn reception covered for evening guests.',undefined,'night');}
 if(!kitchen&&farm&&d.projects.some(p=>p.id==='kitchen'&&!p.builtAt)&&d.vegetables<Math.min(30,Math.max(12,population.foodPerBreak*4)))add('farmer',90,'Prepare the first vegetables before the Kitchen opens.',undefined,dayShift);
 if(!kitchen&&hasIslandBuilding(d,'bakery')&&farmhouseReady(d)&&d.survey.grain<farmhouseReserve(d))add('farmer',hungry?105:80,'Grow grain for the Mill and Bakery.',undefined,dayShift);
 if(service.bakery&&breadWorkPossible(d,'baker',at))add('baker',hungry?112:bakerySupply?.stage==='bake'&&d.meals+d.bread*2<mealGoal?98:hospitality.baking?97:76,hospitality.baking?'Bake and restock after visitors found empty Bakery shelves.':'Bake bread for local meals before surplus exports.',undefined,bakerySupply?.stage==='bake'?undefined:dayShift);if(bakerySupply?.stage==='mill')add('miller',hungry&&!kitchen?108:99,'Mill flour to restart the Bakery.');else if(service.miller||service.busyBakery&&d.flour<flourReserve(d)&&breadWorkPossible(d,'miller',at))add('miller',hungry&&!kitchen?108:hospitality.baking?96:72,hospitality.baking?'Mill flour for the Bakery restock.':'Mill grain to keep the Bakery supplied.',undefined,dayShift);
 if(kitchen&&d.meals+d.bread*2<mealGoal){if(kitchenIngredient(d))add('cook',hungry?110:85,'Meals are below the kingdom food target; shared food protects household savings.',undefined,dayShift&&routinePhase('day',at).phase==='work'?dayShift:undefined,dayShift&&routinePhase('day',at).phase==='work'?35:undefined);if((bakerySupply?.stage!=='grow'||hungry)&&farm&&(d.vegetables<food.vegetables||farmhouseReady(d)&&d.survey.grain<farmhouseReserve(d)))add('farmer',hungry?105:90,'Grow crops to keep the Kitchen supplied.',undefined,dayShift&&routinePhase('day',at).phase==='work'?dayShift:undefined,dayShift&&routinePhase('day',at).phase==='work'?35:undefined);}else if(bakerySupply?.stage!=='grow'&&kitchen&&farm&&(d.vegetables<food.vegetables||farmhouseReady(d)&&d.survey.grain<farmhouseReserve(d)))add('farmer',65,'Replenish the food-crop reserve.',undefined,dayShift);const smallDayCrew=dayShift&&routinePhase('day',at).phase==='work'&&d.residents.filter((_,i)=>residentPresent(d,i)).length<=food.nightCooks+food.nightFarmers+1;if(!smallDayCrew){for(let n=0;n<food.nightCooks;n++)add('cook',101,'Reserve overnight Kitchen coverage for the full population.',undefined,'night',35);for(let n=0;n<food.nightFarmers;n++)add('farmer',102,'Keep the overnight Kitchen supplied with vegetables.',undefined,'night',35);}
 const civicSupplies=publicWorksSupplyGoal(d);
 const repair=d.shields.repairs?.enabled&&!shieldRepairsPaused(d,at)?shieldRepairQueue(d)[0]:undefined,repairCost=repair?shieldRepairCost(repair.tier):{wood:0,stone:0};if(repair&&!shieldRepairShortage(h,d,repair.tier))add('build',102,'Restore damaged shield pillars automatically.');const preparation=hallPreparationCost(d),sites=builderSites(d),supplySites=sites.filter(p=>p.key!=='hall-upgrade'),woodNeed=(preparation?.wood??0)+supplySites.reduce((n,p)=>n+Math.max(0,p.needWood-p.wood),0),stoneNeed=(preparation?.stone??0)+supplySites.reduce((n,p)=>n+Math.max(0,p.needStone-p.stone),0),woodGoal=Math.max(ironreachWoodGoal(d,at),civicSupplies?.wood??0,preparation?.wood??0,repairCost.wood,s.focus==='growth'?60:s.focus==='comfort'?30:24,Math.min(80,woodNeed)),stoneGoal=Math.max(quarryStockGoal(d,at),civicSupplies?.stone??0,preparation?.stone??0,repairCost.stone,s.focus==='growth'?30:12,Math.min(40,stoneNeed));
 if(h.wood<woodGoal)add('wood',woodNeed>h.wood?88:45,'Gather timber for placed blueprints and workshop supplies.',undefined,preparation?dayShift:undefined,preparation&&dayShift?35:undefined);const quarryOrder=upgradeQuarryOrder(d);
 if(quarryOrder)add('stone',104,'Quarry stone for '+quarryOrder.name+'.');
 else if(d.stone<stoneGoal&&(!d.resources||discoveredDeposit(d,'stone')||essentialStoneSurveyNeeded(d)))add('stone',stoneNeed>d.stone?87:44,'Gather stone for placed blueprints and kingdom reserves.',undefined,preparation?dayShift:undefined,preparation&&dayShift?35:undefined);
 if(!quarryOrder&&forgeUpgradeNeed(d,'ironOre')>d.survey.iron&&localSpecialistJob(d.resources,'ironOre')==='stone'&&discoveredDeposit(d,'stone'))add('stone',90,'Mine iron for the commissioned Master Forge.');
 if(sites.some(p=>p.key==='hall-upgrade'?true:p.key.startsWith('business:')?expansionCanBuild(d,p.key,h.wood):p.key==='resident-square'?squareCanWork(d,h.wood):p.key==='trade-port'?tradePortCanWork(h,d):p.key==='forge-upgrade'?forgeUpgradeCanWork(h,d):p.wood>=p.needWood&&p.stone>=p.needStone||p.wood<p.needWood&&(h.wood>0||availableKitTimber(d,p.key)>0)||p.stone<p.needStone&&d.stone>0))add('build',d.development?.tradePort&&!d.development.tradePort.completedAt||s.focus==='growth'||ironExpeditionCommitted(d)&&d.projects.some(p=>p.id==='blacksmith')&&!hasIslandBuilding(d,'blacksmith')?95:75,'Build the town’s planned homes and workplaces.',undefined,d.hall.construction&&!d.hall.construction.completedAt?dayShift:undefined,d.hall.construction&&!d.hall.construction.completedAt&&dayShift?35:undefined);if(d.hall.construction&&!d.hall.construction.completedAt){const task=[...tasks].reverse().find(t=>t.job==='build');if(task){task.hall=true;task.priority=95;task.relief=hallReliefNeeded(d,h.wood,at);if(task.relief){task.priority=99;task.reason='Cover the Town Hall while its builder rests.';task.shift=d.schedulesStartedAt?(routinePhase('day',at).phase==='work'?'day':'night'):undefined;task.minimumRest=35;}}}
 if(!hungry&&!cashLow&&dragonTradeNeedsUnloading(d,at))add('courier',94,'Unload a visiting dragon’s stone delivery at the Airship Dock.');
 if(!hungry&&!cashLow&&dragonCargoWaiting(h as any,d))add('keeper',94,'Unload the dragon stone shipment at the roost.');if(!hungry&&!cashLow&&dragonRoutineCareNeeded(h as any,d,at))add('keeper',76,'Feed and check the resting dragon. Essentials come first.');if(!hungry&&!cashLow&&dragonExplorationWork(d)&&hasIslandBuilding(d,'dragon-roost'))add('keeper',94,'Turn dragon discoveries into a visible roost upgrade.');if(!hungry&&!cashLow&&(dragonKeeperNeeded(d)&&!d.dragonNursery?.homeAt||!dragonCareBlock(h,d)))add('keeper',d.dragonNursery?.hatchedAt?76:94,'Warm and feed the rescued dragon at its Roost.');const adventurerOrders=pendingAdventurerBlades(d,at);if(adventurerOrders.length&&hasIslandBuilding(d,'blacksmith')&&!hungry&&!cashLow){if(d.survey.iron>=2)add('smith',81,'Forge an iron blade ordered with '+adventurerOrders[0].name+'’s own savings.',undefined,dayShift);else if(localSpecialistJob(d.resources,'ironOre')==='stone')add('stone',80,'Gather 2 iron for an adventurer’s paid Blacksmith order.',undefined,dayShift);}
 if(d.smithOrder&&hasIslandBuilding(d,'blacksmith'))add('smith',82,'Complete the outstanding resident tool order.');if(d.tailorOrder&&hasIslandBuilding(d,'tailor'))add('tailor',82,'Complete the outstanding workwear order.');
 if(squareBenchCanCraft(d))add('carpenter',73,'Make the Heartwood bench for the approved residents square.');if(hasIslandBuilding(d,'lumberyard')){const orders=d.carpentry.orders,needs=orders.some(o=>['queued','working'].includes(o.state)),affordable=d.residents.some((w,i)=>{const need=furnishingNeed(d,i,at);return residentPresent(d,i)&&!!need&&w.savings>=need.gold+5;});if(needs||affordable)add('carpenter',s.focus==='comfort'?94:68,'Craft furniture requested by residents.');if(orders.some(o=>o.state==='delivering'||o.state==='ready'&&d.residents.some((w,i)=>w.id===o.resident&&residentPresent(d,i)&&furnishingNeed(d,i,at)?.id===o.item&&w.savings>=o.price+5)))add('courier',s.focus==='comfort'?93:72,'Deliver finished furniture to residents’ cottages.');}
 if(hasIslandBuilding(d,'potions')&&d.potions<retail.potions){if(d.herbs>=2)add('alchemist',s.focus==='prosperity'?86:75,'Brew potions for resident reserves and shop demand.');else if(hasIslandBuilding(d,'herb-garden')||discoveredDeposit(d,'gardener'))add('gardener',58,'Grow herbs needed by the Potion Shop.');}
 if(d.survey.iron<policyGuardOreTarget(d,at)&&localSpecialistJob(d.resources,'ironOre')==='stone')add('stone',92,'Mine iron for the Guard Post.');const tools=shopReplenishment(d,'blacksmith',at);if(hasIslandBuilding(d,'blacksmith')&&tools.missing&&h.wood<woodNeed+tools.missing*2+12)add('wood',74,'Gather timber requested by the Blacksmith restock plan.');if(hasIslandBuilding(d,'potions')&&d.potions<retail.potions&&d.herbs<retail.herbs&&(hasIslandBuilding(d,'herb-garden')||discoveredDeposit(d,'gardener')))add('gardener',77,'Grow herbs requested by Potion Shop customers.');
 if(hasIslandBuilding(d,'tavern')&&d.visitors.shelves.tavern.target>0){add('shopkeeper',78,'Keep the Tavern staffed for after-work service.','tavern',d.schedulesStartedAt?'night':undefined);if(d.herbs<retail.herbs&&(hasIslandBuilding(d,'herb-garden')||discoveredDeposit(d,'gardener')))add('gardener',77,'Grow herbs for Tavern tea above the medicine reserve.');}
 for(const store of ['bakery','blacksmith','tailor','potions','kitchen'] as const){
  const plan=shopReplenishment(d,store,at);
  if(store==='tailor'&&marketDayServing(d.visitors.marketDay,at)&&marketDayTailorGoal(d,at)&&hasIslandBuilding(d,store)&&!businessForStore(d,store)&&!hungry&&!cashLow){const shift=d.schedulesStartedAt?(routinePhase('day',at).phase==='work'?'day' as const:'night' as const):undefined;add('shopkeeper',tailorDeliveryPriority,'Serve and replenish cloaks during Market Day.','tailor',shift,shift?35:undefined);continue;}
  if(store==='bakery'&&!service.busyBakery&&bakeryWorkNeeded(d,at)&&breadWorkPossible(d,'baker',at)||
   businessForStore(d,store)||!hasIslandBuilding(d,store)||!plan.reorder||shopkeeperShortage(h,d,store))continue;
  if(store==='tailor'&&plan.shiftExtra&&plan.available>=plan.reserve&&!hungry&&!cashLow){
   add('shopkeeper',95,'Make one extra cloak before the shift ends.','tailor');
   continue;
  }
  if(store==='tailor'&&plan.available<plan.reserve&&!hungry&&!cashLow){
   const delivered=tailorDeliveryNeedsRestock(d,at),fair=marketDayTailorGoal(d,at)>0,shift=fair&&d.schedulesStartedAt?(routinePhase('day',at).phase==='work'?'day' as const:'night' as const):undefined;
   add('shopkeeper',delivered||fair?tailorDeliveryPriority:95,fair?'Prepare the cloak reserve for Market Day.':delivered?'Refill the cloak reserve with delivered leather.':'Refill the Tailor’s cloak reserve before it sells out.','tailor',shift,shift?35:undefined);
   continue;
  }
  const restockBakery=store==='bakery'&&hospitality.baking;
  const priority=restockBakery&&!cashLow?97:cashLow
   ?d.economy.routeIncome&&hasIslandBuilding(d,'airship-dock')&&(store!=='blacksmith'||h.wood-2>=Math.max(enterpriseReserve(d,'wood'),woodNeed+12))?Math.max(84,plan.priority):50
   :s.focus==='prosperity'?Math.max(96,plan.priority)
   :d.development?.tradePort&&!d.development.tradePort.completedAt&&d.economy.routeIncome&&hasIslandBuilding(d,'airship-dock')?Math.max(82,plan.priority):plan.priority;
  const fair=marketDayStocking(d.visitors.marketDay,at)&&!hungry&&!cashLow;
  add('shopkeeper',fair?Math.max(priority,97):priority,fair?'Prepare stocked shelves for Market Day.':restockBakery?'Refill Bakery shelves from surplus bread.':
   (cashLow&&d.economy.routeIncome&&hasIslandBuilding(d,'airship-dock')?'Low treasury buffer · ':'')+'Stock '+store+' shelves for visiting customers.',store);
 }
 for(const m of workshopMaterialTargets(d,at)){const job=workshopLocalJob(d,m.good);if(m.missing&&job&&!tasks.some(t=>t.job===job))add(job,64,'Gather local '+m.good+' for workshop supplies.');}
 const kitTask=kitProjectTask(h,d);if(kitTask){const existing=tasks.find(t=>t.job===kitTask.job);if(!existing)tasks.push(kitTask);else if(existing.priority<kitTask.priority)Object.assign(existing,kitTask);}
 for(const t of [...ironExpeditionTasks(d),...ironreachTasks(h,d,at)]){const old=tasks.find(v=>v.job===t.job);if(!old)tasks.push(t);else if(t.priority>old.priority)Object.assign(old,t);}
 for(const t of enterpriseTasks(h,d,at)){if(!service.busyBakery&&(t.job==='baker'&&!service.bakery||t.job==='miller'&&!service.miller))continue;if(cashLow&&(t.job==='wood'&&woodNeed>0||t.job==='stone'&&stoneNeed>0))t.priority=Math.min(t.priority,70);const existing=tasks.find(v=>v.job===t.job);if(!existing)tasks.push({...t});else if(t.priority>existing.priority){existing.priority=t.priority;existing.reason=t.reason;}}

 const handoff=bakeryShiftSupply(d,at);
 if(handoff&&!hungry){
  const goal=handoff.job==='miller'?'Mill flour ahead of the next Bakery shift.':'Grow grain ahead of the next Bakery shift.';
  const existing=tasks.find(task=>task.job===handoff.job&&(!task.shift||task.shift===handoff.shift));
  if(!existing)add(handoff.job,98,goal,undefined,handoff.shift);
  else if(existing.priority<98)Object.assign(existing,{priority:98,reason:goal,shift:handoff.shift});
 }
 if(!cashLow)for(const job of demandStaffing(d,at))if((service.busyBakery||job!=='miller'&&job!=='baker')&&tasks.some(t=>t.job===job))add(job,73,'Help meet sustained shop demand after essential jobs are covered.',undefined,dayShift);
 const openingKitchen=kitchen&&d.projects.find(p=>p.id==='kitchen'&&p.builtAt>0&&d.mealCookedAt<p.builtAt);
 if(openingKitchen&&d.meals<mealCapacity(d)){if(kitchenIngredient(d))add('cook',98,'Cook the Kitchen’s first batch for the village.');else if(farm)add('farmer',99,'Gather ingredients for the Kitchen’s first batch.');}
 if(firstMealNeedsCook(d,at)&&!tasks.some(task=>task.job==='cook'&&task.priority>=98))add('cook',98,'Serve the new neighbours their first meal.');
 const starter=starterTradeWork(h,d,at);if(starter&&!tasks.some(task=>task.job===starter.job))tasks.push(starter);
 if(d.meals+d.bread*2>=mealGoal)for(const task of tasks)
  if(task.priority<100)task.priority=Math.min(99,task.priority+cardWorkBias(s.cards,task.job));
 const tradeWork=repeatTradeProduction(h,d,at);if(tradeWork&&!tasks.some(t=>t.job===tradeWork.job))add(tradeWork.job,66,tradeWork.reason);
 const projectJob=directionProjectWork(d);
 if(projectJob&&d.meals+d.bread*2>=food.meals&&(projectJob!=='shopkeeper'||hasIslandBuilding(d,'kitchen')&&!shopkeeperShortage(h,d,'kitchen'))&&!tasks.some(t=>t.job===projectJob))add(projectJob,96,'Working on our kingdom direction.',projectJob==='shopkeeper'?'kitchen':undefined);
 const speciality=stewardSpecialityPlan(h,d,at);if(speciality.active){for(const material of speciality.materials)if(material.job&&!tasks.some(t=>t.job===material.job))add(material.job,62,'Gather '+material.name.toLowerCase()+' for '+speciality.name+'.');for(const task of tasks){const priority=specialityTaskPriority(speciality,task);if(priority>task.priority){task.priority=priority;task.reason+=' Supporting '+speciality.name+'.';}}}
 for(const task of defenceSupplyTasks(d)){const existing=tasks.find(t=>t.job===task.job);if(!existing)tasks.push(task);else if(existing.priority<task.priority)Object.assign(existing,task);}
 for(const recovery of raidRecoveryTasks(d,h.wood)){const existing=tasks.find(t=>t.job===recovery.job);if(!existing)tasks.push(recovery);else if(existing.priority<recovery.priority)Object.assign(existing,recovery);}
 return tasks.sort((a,b)=>b.priority-a.priority);
}
function present(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];return residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration);}
function busy(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];return cooperationBusy(d,i,at)||!!activeChildCare(d,w.citizen?.uid,at)||foreignShoppingAway(d.residents[i],at)||!!d.shields.repairs?.job&&d.shields.repairs.job.resident===w.id||residentShoppingNow(d,i,at)||residentFurnishingNow(d,i,at)||residentMealBreak(d,i,at)||d.carpentry.orders.some(o=>o.state==='delivering'&&o.delivery?.carrier===w.id);}
/** Called on the server's chronological work clock. No free resources, buildings or personal-gold transfers. */
export function advanceSteward(h:{wood:number;combatLoot?:string},d:IslandDevelopment,at:number){const s=d.steward;if(!s.enabled||!s.initializedAt||at<s.initializedAt||!hallBuilt(d))return false;const recovered=advanceRaidRecovery(d,at);if(at<s.nextAt)return recovered;s.nextAt=at+stewardInterval;unlockHallCards(d);observePhilosophyProjects(d,at);if(!d.hall.preparation){const goal=hallPreparationCost(d);if(goal)d.hall.preparation={tier:goal.tier,startedAt:at};}prepareIronreach(d,at);advanceQuarryDepot(d,at);advanceCapitalProject(d,at);advanceResourceExpedition(d,at);advanceStrongholdUpgrade(d,at);advanceDirectionProject(h,d,at);advanceToolGrowth(h,d,at);advanceSpecialistCareers(d,at);const handedOff=releaseFoundingAssignment(d,at);startFoundingAssignment(d,at);advanceBusinessStaff(d,at);advanceEnterprise(h,d,at);if(d.economy.startedAt)settleResidentArrears(d,at,Math.max(0,d.economy.treasury-s.reserve));equipGatheringTools(d,at);const guardAvailable=(i:number)=>present(d,i,at)&&!busy(d,i,at)&&!businessOperator(d,d.residents[i])&&!assistantEmployer(d,d.residents[i]);if(needsContractSupport(d,at))prepareDefenceContractSupport(d,at,guardAvailable);else prepareKingdomDefence(d,at,guardAvailable);planStewardEssentials(d,at);planStewardDirectionSite(h,d,at);planDemandDevelopment(h,d,at);planPhilosophyDevelopment(d,at);advanceQuarryGrowth(d,at);const expansion=planKingdomExpansion(h,d,at);if((expansion.bootstrap||expansion.ready)&&(!s.enterprise?.startedAt||!essentialInfrastructurePending(d)))planStewardPublicWorks(h,d,at);observeFoodRecovery(d,at);const tasks=stewardTasks(h,d,at).filter(t=>!d.residents.some(w=>w.incoming?.job===t.job)),available=d.residents.map((w,i)=>({w,i})).filter(({i})=>present(d,i,at)),support=d.inn?.defence?.contract?.localSupport,supportReserve=needsContractSupport(d,at)&&support?.state==='waiting'&&['iron','payroll','rest','health'].includes(support.block??'')?support.resident:undefined,locked=(id:string)=>id===d.kingdom.founding?.opening?.assignment?.resident||id===supportReserve||s.locks.includes(id)||d.residents.some(w=>w.id===id&&(businessOperator(d,w)||!!assistantEmployer(d,w)))||d.residents.some(w=>w.id===id&&(w.job==='guard'||w.settlement&&at<w.settlement.until)),arrears=available.reduce((n,{w})=>n+w.arrears+Math.ceil(w.wageAccrued),0),budget=Math.max(0,Math.floor((d.economy.treasury-s.reserve-arrears)/2));let payroll=available.reduce((n,{w})=>n+publicResidentWage(d,w),0),changes=0;
 function change(i:number,t:Task){const w=d.residents[i];accrueResidentWages(d,i,at);payroll+=residentWage(t.job)-publicResidentWage(d,w);w.job=t.job;if(t.shift&&w.shift!==t.shift){w.shift=t.shift;w.managedShift=true;}w.assignedAt=w.lastAt=at;w.workCredit=0;delete w.buildReason;delete w.buildSite;delete w.shopStore;if(t.store)w.shopStore=t.store;if(t.job==='carpenter'&&!d.carpentry.startedAt)d.carpentry.startedAt=at;s.events.push({at,resident:w.id,job:t.job,reason:(t.reason+(citizenGiftJobBonus(w.citizen?.life,residentPersonality(d,i),t.job)>0?' Their awakened gift suits this work.':'')).slice(0,180)});s.events=s.events.slice(-8);changes++;}
 // Wages for manual locks remain the owner's explicit commitment; managed jobs stay inside the reserve budget.
 for(const {w,i}of [...available].reverse())if(payroll>budget&&!locked(w.id)&&w.job!=='rest'&&!busy(d,i,at))change(i,{job:'rest',priority:0,reason:'Protect the treasury reserve and upcoming wages.'});
 const fairHandoff=(t:Task)=>t.job==='shopkeeper'&&t.store==='tailor'&&t.priority===tailorDeliveryPriority&&marketDayServing(d.visitors.marketDay,at);
 const used=new Set<string>(),rankedTasks=matchNewcomerVacancies(tasks,d,available.filter(({w,i})=>!locked(w.id)&&!busy(d,i,at)&&w.hunger>=60&&w.rest>=35).map(({i})=>i),at);for(const t of rankedTasks){if(t.relief)for(const i of assignedHallBuilders(d,h.wood))if(d.residents[i].restBreak&&at<d.residents[i].restBreak!.until)used.add(d.residents[i].id);const existing=available.find(({w,i})=>same(w,t)&&(!t.hall||assignedHallBuilders(d,h.wood).includes(i)&&hallBuilderReady(d,i,at)&&!busy(d,i,at))&&!!(t.shift||!['cook','farmer'].includes(t.job)||residentCanStartWork(d,i,at))&&!assistantEmployer(d,w)&&!used.has(w.id));if(existing){used.add(existing.w.id);continue;}if(changes>=2)continue;const candidates=available.filter(({w,i})=>!locked(w.id)&&!used.has(w.id)&&!busy(d,i,at)&&(!t.hall||!w.buildSite||w.buildSite==='hall-upgrade')&&(!t.relief||!['cook','farmer','miller','baker'].includes(w.job)&&w.hunger>=60)&&(w.hunger>=25||t.priority>=105)&&w.rest>=Math.max(20,t.minimumRest??0)&&(!t.shift||w.shift===t.shift||!w.shiftLocked&&(w.shift==='day'||w.managedShift))&&(residentCanStartWork(d,i,at)||!!t.shift&&(w.job==='rest'||!!t.minimumRest&&(at-w.assignedAt>=stewardJobHold||fairHandoff(t)||t.relief))&&routinePhase(t.shift,at).phase==='work')&&(w.job==='rest'||fairHandoff(t)||t.relief||w.id===handedOff||kitProjectHandoff(h,d,w.job,t.job,w.shopStore)||ironreachHandoff(h,d,at,w.job,t.job)||ironExpeditionHandoff(d,w.job,t.job,w.shopStore)||constructionSupplyHandoff(d,i,h.wood,t.job)||tailorRestockComplete(h,d,w,at)||hunterCanSwitch(d,w,at)||w.job==='build'&&t.job==='shopkeeper'&&t.store==='tailor'&&t.priority===tailorDeliveryPriority||at-w.assignedAt>=stewardJobHold||t.priority>=105)&&!tasks.some(other=>other.priority>=t.priority&&same(w,other))).sort((a,b)=>{const score=({w,i}:typeof a)=>residentWorkMatch(d,i,t.job);return score(b)-score(a)||a.i-b.i;});const candidate=candidates.find(({w})=>payroll-publicResidentWage(d,w)+residentWage(t.job)<=budget);if(!candidate)continue;change(candidate.i,t);used.add(candidate.w.id);}
 const craftRole=commissionJob(d.steward.enterprise?.kind);if(craftRole&&tasks.some(t=>t.job===craftRole)&&!tasks.some(t=>t.priority>40&&!available.some(({w})=>same(w,t)))){const mentor=available.filter(({w,i})=>!assistantEmployer(d,w)&&(w.job===craftRole||w.job==='rest'&&!locked(w.id)&&!used.has(w.id))&&(w.jobXP[craftRole]??0)>=60&&!w.movePlan&&!busy(d,i,at)&&w.hunger>35&&w.rest>=20&&residentCanStartWork(d,i,at)).sort((a,b)=>(b.w.jobXP[craftRole]??0)-(a.w.jobXP[craftRole]??0))[0];if(mentor&&(mentor.w.job===craftRole||changes<2&&payroll+residentWage(craftRole)<=budget)){if(mentor.w.job==='rest'){change(mentor.i,{job:craftRole,priority:20,reason:'Lead specialist commissions and teach through real shared workshop practice.'});used.add(mentor.w.id);}const learner=available.filter(({w,i})=>w.id!==mentor.w.id&&!locked(w.id)&&!busy(d,i,at)&&!w.movePlan&&w.hunger>35&&w.rest>=20&&residentCanStartWork(d,i,at)&&(w.job==='rest'&&!used.has(w.id)||w.job===craftRole)&&(mentor.w.jobXP[craftRole]??0)-(w.jobXP[craftRole]??0)>=20).sort((a,b)=>Number(b.w.job===craftRole)-Number(a.w.job===craftRole)||a.i-b.i)[0];if(learner&&(learner.w.job===craftRole||changes<2&&payroll+residentWage(craftRole)<=budget)){if(learner.w.job!==craftRole)change(learner.i,{job:craftRole,priority:20,reason:'Apprentice beside '+residentName(d,mentor.i,islandCottages[mentor.i].resident)+' at the '+commissionPath(d.steward.enterprise?.kind)!.workshop+'; lessons require successful nearby work.'});used.add(learner.w.id);}}}
 for(const {w,i}of available){if(changes>=2)break;if(!locked(w.id)&&!used.has(w.id)&&w.job!=='rest'&&!busy(d,i,at)&&(at-w.assignedAt>=stewardJobHold||tailorRestockComplete(h,d,w,at)||hunterCanSwitch(d,w,at)))change(i,{job:'rest',priority:0,reason:tailorRestockComplete(h,d,w,at)?(shopkeeperShortage(h,d,'tailor')?'Waiting for leather. Save Tailor wages until supplies arrive.':'The cloak reserve is ready. Save wages until more cloaks are needed.'):hunterCanSwitch(d,w,at)?'Leather stock is ready. Save hunting wages until more leather is needed.':w.hunger<25||w.rest<20?'Recover before taking another assignment.':'No urgent work needs this job; save wages and let the resident rest.'});}
 recoverCourierOrders(d);s.status=d.kingdom.founding?.opening?.assignment?.automatic?'First timber delivery arranged. Normal staffing resumes after it arrives.':payroll>budget?'Committed jobs exceed the protected payroll budget. Review locks or fund the treasury.':budget<3?'Reserve protected · Fund the Town Hall treasury to employ residents.':!tasks.length?'Kingdom needs are covered · Residents may rest.':changes?'Automatic staffing updated · '+tasks[0].reason:'Monitoring supplies, blueprints and resident needs.';if(tasks.length&&available.length&&!changes&&!available.some(({w})=>same(w,tasks[0])))s.status=budget>=3?'Waiting for a rested, unlocked resident · '+tasks[0].reason:s.status;if(s.status==='Monitoring supplies, blueprints and resident needs.'&&tasks[0]?.reason.startsWith('Low treasury buffer'))s.status=tasks[0].reason;if(!hasIslandBuilding(d,'kitchen')&&available.some(({w})=>w.hunger<50))s.status='Food service needed · Place a Kitchen blueprint; the Steward will staff it when built.';equipGatheringTools(d,at);return true;
}
export function startKingdomSteward(h:{combatLoot?:string},now=Date.now()){const d=islandDevelopment(h);if(d.steward.initializedAt)return false;d.steward.initializedAt=d.steward.nextAt=now;d.steward.enabled=true;d.steward.locks=d.residents.filter(w=>w.job!=='rest').map(w=>w.id);d.steward.status='Balanced automation enabled · Existing assigned jobs are locked for you.';const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return true;}
export function stewardAction(h:Owner,payload:unknown,now=Date.now()){const p=payload as any;if(p?.action==='starting-island-trade')return starterTradeAction(h,p,now);if(typeof p?.action==='string'&&p.action.startsWith('development-'))return kingdomDevelopmentAction(h,p,now);if(typeof p?.action==='string'&&p.action.startsWith('initiative-'))return residentInitiativeAction(h,p,now);const fail=(message:string)=>({ok:false,message});if(typeof p?.action==='string'&&p.action.startsWith('business-'))return residentBusinessAction(h,p,now);if(!personalIslandRegion(h.x,h.z))return fail('Manage the Steward in your own kingdom.');const d=islandDevelopment(h);if(!hallBuilt(d))return fail('Complete the Town Hall to manage the Steward.');
 if(p?.action==='raider-stronghold'){if((h.health??100)<=0||h.rideMode!==undefined&&h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Manage the stronghold expedition on foot after finishing your activity.');const result=chooseRaiderStronghold(d,p.choice,now,h);if(result.ok){d.steward.initializedAt||=now;d.steward.nextAt=now;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);}return result;}
 if(p?.action==='ironreach-plan'){if(d.hall.tier<2)return fail('Reach Town Hall Tier 2 before planning an Ironreach expedition.');const g=d.adventurersGuild??={sequence:0,members:[],history:[],scrap:0,discoveries:[]};if(!g.ironreach){g.ironreach=newIronreachProgress(now);g.ironreach.discoveredAt=0;}const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:'Ironreach route marked: kingdom mooring, Hearthgate, Elderwild, Ironreach. Board each connection on foot.'};}
 if(p?.action==='ironreach-unload'){const e=d.adventurersGuild?.ironreach;if((h.health??100)<=0||h.rideMode!==undefined&&h.rideMode!=='off'||h.castAt||h.woodcutTree||!e?.cargo||now<e.collectedAt)return fail('Return to your own Steward on foot with an Ironreach shipment.');if(!deliverIronreach(d,e.cargo,now))return fail('Make room for the iron shipment first.');const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:'12 iron unloaded. Your Steward will arrange iron tools for gathering workers.'};}
 if(p?.action==='iron-expedition'){
  const e=d.steward.ironExpedition;
  if(p.choice==='start'){
   if(e)return fail('This iron shipment is already assigned.');
   d.steward.ironExpedition={acceptedAt:now,collectedAt:0,returnedAt:0,work:0,kits:0,lastWorkAt:0,lastCraftAt:0};
  }else if(p.choice==='unload'){
   if(!e?.collectedAt||e.returnedAt||now<e.collectedAt)return fail('Recover the iron and return home first.');
   e.returnedAt=now;
  }else return fail('Choose an iron expedition action.');
  d.steward.nextAt=now;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
  return {ok:true,message:p.choice==='start'?'Iron expedition marked at Brightstone on Elderwild. Board the airship at your mooring.':'9 iron unloaded and reserved for 3 gathering kits. Each kit also needs 2 Heartwood.'};
 }
 if(p?.action==='mining-outpost'){
  const o=d.steward.miningOutpost;if(!o)return fail('Place your camp at Brightstone first.');
  if(p.choice==='recall'){o.recall=!!o.crew.length;o.enabled=false;}else if(p.choice==='resume'){o.enabled=true;o.recall=false;}else if(p.choice==='pause')o.enabled=false;else return fail('Choose Resume, Pause or Recall crew.');
  o.nextAt=now;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:o.recall?'Crew will return on booked airships. Cargo already flying still arrives.':o.enabled?'Outpost resumed. The Steward will arrange its next supplied shift.':'New mining shifts paused. Cargo already flying still arrives.'};
 }
 if(p?.action==='resource-expedition'){
  const e=d.steward.resourceExpedition;
  if(p.choice==='familiar-player'||p.choice==='familiar-guild'){if(!e?.returnedAt||e.familiar||e.searchAt)return fail('Finish the original Brightstone shipment first. One familiar supply run per kingdom.');e.searchAt=now;e.searchMode=p.choice==='familiar-player'?'player':'guild';d.steward.nextAt=now;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:e.searchMode==='player'?'Take your familiar to Brightstone, then bring its discovery home.':'Choose a ready adventurer with a fox, boar or stag at your Guild. Return airship and provisions are required.'};}
  if(p.choice==='unload'){
   if(!e||(e.searchMode??e.mode)!=='player'||!deliverResourceExpedition(d,now))return fail('Bring the recovered stone home first. This cargo can only be unloaded once.');
   advanceResourceExpedition(d,now);
  }else{
   if(e)return fail('This kingdom already has a Brightstone expedition.');
   if(!['player','guild'].includes(p.choice))return fail('Choose Go myself or Send adventurer.');
   if(d.townUpgrades?.some(u=>u.target==='stoneworks'))return fail('Your Quarry Yard is already commissioned.');
   d.steward.resourceExpedition={mode:p.choice,acceptedAt:now,collectedAt:0,returnedAt:0,commissionedAt:0,completedAt:0};
  }
  d.steward.initializedAt||=now;d.steward.nextAt=now;
  const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
  return {ok:true,message:p.choice==='unload'?(e?.familiar?'Stone and familiar supplies unloaded.':'18 stone unloaded.')+' The Steward will arrange the Quarry Yard when its supplies and budget are ready.':p.choice==='guild'?'Visit your Adventurers’ Guild and choose a ready Novice. The journey costs 5 gold and 2 meals.':'Expedition accepted. Board at the blue-flag mooring, travel through Hearthgate to Elderwild and follow the southern trail.'};
 }
 if(p?.action==='dragon-egg'){const r=p.choice==='unload'?(d.dragonNursery?.mode==='player'&&!d.dragonNursery?.wild&&deliverDragonEgg(d,now)?{ok:true,message:'Egg home! Build a Dragon Roost. The Steward will arrange care.'}:{ok:false,message:'Give wild eggs directly to the Keeper at your Dragon Roost.'}):startDragonEgg(h as any,d,p.choice,now);if(r.ok){const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);}return r;}
 if(p?.action==='direction')return fail('Your equipped philosophy cards guide the Steward. Change village values to change priorities.');
if(p?.action==='visitor-reinvestment'){
 if(typeof p.enabled!=='boolean'||!hasIslandBuilding(d,'tailor'))return fail('Choose a plan after building the Tailor.');
 if(p.enabled)d.steward.reinvestShops=true;
 else{
  delete d.steward.reinvestShops;
  if(d.steward.contracts)delete d.steward.contracts.tailorRequest;
 }
 d.steward.nextAt=now;
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 return {ok:true,message:p.enabled?'I’ll make extra cloaks when visitors buy us out and our budget allows.':'I’ll keep our usual stock and save the extra gold.'};
}if(p?.action==='focus-cards'){if(!validFocusLoadout(p.cards))return fail('Choose different cards for their matching policy slots.');d.steward.cards=readFocusCards(p.cards)!;d.steward.initializedAt||=now;d.steward.nextAt=now;
  advanceDirectionProject(h,d,now);if(d.steward.enabled)advanceSteward(h,d,now);const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,focusCards:[...d.steward.cards],message:'Village philosophy saved.'};}if(p?.action==='settings'){if(typeof p.enabled!=='boolean'||!stewardFocuses.includes(p.focus)||typeof p.reserve!=='number'||!Number.isInteger(p.reserve)||p.reserve<0||p.reserve>100000)return fail('Choose a valid focus and reserve from 0 to 100,000 gold.');if(p.exportBatch!==undefined&&(!Number.isInteger(p.exportBatch)||p.exportBatch<1||p.exportBatch>8)||p.productReserve!==undefined&&(!Number.isInteger(p.productReserve)||p.productReserve<1||p.productReserve>10))return fail('Choose export batches from 1 to 8 and a finished-goods reserve from 1 to 10.');if(p.toolTier!==undefined&&!['standard','tempered'].includes(p.toolTier))return fail('Choose standard or Tempered tool supply.');if(p.workshops!==undefined&&typeof p.workshops!=='boolean'||p.workshopBatches!==undefined&&(!Number.isInteger(p.workshopBatches)||p.workshopBatches<1||p.workshopBatches>3))return fail('Choose a workshop buffer from 1 to 3 batches.');if(p.tools!==undefined&&typeof p.tools!=='boolean'||p.preferred!==undefined&&(!Array.isArray(p.preferred)||p.preferred.length>3||p.preferred.some((v:any)=>!['ironOre','heartwood','travelTools','temperedKits'].includes(v?.good)||typeof v.supplier!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(v.supplier))))return fail('Choose valid tool supply and supplier preferences.');if(p.leatherBatch!==undefined&&p.leatherBatch!==0&&p.leatherBatch!==2&&p.leatherBatch!==4)return fail('Choose a shipment of two or four leather.');if(p.leatherExports!==undefined&&typeof p.leatherExports!=='boolean')return fail('Choose whether to sell spare leather.');if(p.enterpriseEnabled!==undefined&&(typeof p.enterpriseEnabled!=='boolean'||!enterpriseKinds.includes(p.enterpriseKind)))return fail('Choose a valid export speciality.');if(p.importSource!==undefined&&!['market','allies','both'].includes(p.importSource))return fail('Choose a valid import source.');if(p.importsEnabled!==undefined&&(typeof p.importsEnabled!=='boolean'||typeof p.importBudget!=='number'||!Number.isInteger(p.importBudget)||p.importBudget<0||p.importBudget>10000||typeof p.importPricePercent!=='number'||!Number.isInteger(p.importPricePercent)||p.importPricePercent<25||p.importPricePercent>200))return fail('Choose an import budget from 0–10,000 gold per hour and a price ceiling from 25–200%.');d.steward.enabled=p.enabled;d.steward.focus=p.focus;d.steward.reserve=p.reserve;if(p.importsEnabled!==undefined){const old=d.steward.contracts;d.steward.contracts=readSupplyContracts({...old,...(p.workshops!==undefined?{workshops:p.workshops}:{}),...(p.workshopBatches!==undefined?{workshopBatches:p.workshopBatches}:{}),...(p.toolTier!==undefined?{toolTier:p.toolTier==='tempered'?'tempered':undefined}:{}),...(p.tools!==undefined?{tools:p.tools}:{}),...(p.preferred!==undefined?{preferred:p.preferred}:{}),...(p.importSource?{source:p.importSource}:{}),enabled:p.importsEnabled,hourlyBudget:p.importBudget,pricePercent:p.importPricePercent,nextAt:now,status:p.importsEnabled?'Checking affordable supplier offers.':'New imports paused; paid cargo still arrives.'})!;}if(p.enterpriseEnabled!==undefined){const previous=d.steward.enterprise;d.steward.enterprise={...((p.leatherBatch??previous?.leatherBatch)?{leatherBatch:p.leatherBatch??previous?.leatherBatch}:{}),...((p.leatherExports??previous?.leatherExports)?{leatherExports:true as const}:{}),...(previous?.pendingCommission?{pendingCommission:previous.pendingCommission}:{}),...(p.exportBatch!==undefined?{exportBatch:p.exportBatch}:previous?.exportBatch!==undefined?{exportBatch:previous.exportBatch}:{}),...(p.productReserve!==undefined?{productReserve:p.productReserve}:previous?.productReserve!==undefined?{productReserve:previous.productReserve}:{}),startedAt:previous?.startedAt??now,enabled:p.enterpriseEnabled,kind:p.enterpriseKind,nextAt:now,work:previous&&previous.kind===p.enterpriseKind?previous.work:0,status:'Export policy saved · Essentials protected.',crafted:previous?.crafted??0,listed:previous?.listed??0,...(previous&&previous.kind===p.enterpriseKind?{...(previous.recipe?{recipe:previous.recipe}:{}),...(previous.lastWorkAt?{lastWorkAt:previous.lastWorkAt}:{}),...(previous.lastCraftAt?{lastCraftAt:previous.lastCraftAt}:{})}:{})};if(!previous&&!d.trade.auto){const v=merchantVisit(d,now);if(v)d.trade.cursor=Math.max(d.trade.cursor,v.status==='arriving'||v.available?v.index-1:v.index);}}}else if(p?.action==='lock'){if(!islandCottages.some(c=>c.id===p.resident)||typeof p.locked!=='boolean')return fail('Choose a resident and job lock.');const opening=d.kingdom.founding?.opening;if(opening&&opening.assignment?.resident===p.resident)delete opening.assignment;d.steward.locks=d.steward.locks.filter(id=>id!==p.resident);if(p.locked)d.steward.locks.push(p.resident);}else return fail('Choose a Steward action.');d.steward.initializedAt||=now;d.steward.nextAt=now;
  advanceDirectionProject(h,d,now);if(d.steward.enabled){equipGatheringTools(d,now);advanceSteward(h,d,now);}else d.steward.status='Automation paused · Existing jobs continue under your control.';const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:p.action==='lock'?'Resident job lock saved.':'Kingdom Steward settings saved.'};}
