import {pendingAdventurerBlades} from './adventurer-equipment';
import {escortHoldsCargo} from './visitor-escort-model';
import {policyGuardOreTarget} from './defence-readiness';
import {hallPreparationCost} from './hall-preparation';
import {stewardSpecialityPlan} from './steward-speciality';
import {kingdomCashPosition} from './kingdom-finance';
import {automaticTradeEligible,automaticSupplySpare,preferLocalProduction,tradeBuildStamp,recordKingdomShipment} from './steward-repeat-trade';
import {lodgeExportsEnabled} from './hunting-lodge';
import {lodgeLeatherLimit} from './hunting-lodge-model';
import {bakerySupplyPlan} from './bakery-supply';
import {recordHospitality,recordHospitalitySupply,recordLodgeSale,tailorEarnedBudget} from './hospitality-finance';
import {recordToolStock,toolStockBatch} from './tool-stock-model';
import {foodSupplyPlan} from './kingdom-food-plan';
import {exportOrderUnlocked} from './kingdom-order-reputation';
import {exportReserve,exportRemaining} from './kingdom-export-orders';
import {farmhouseReady} from './farmhouse';
import {recordProsperityTrade} from './kingdom-prosperity-record';
import {retailProductionTargets,shopReplenishment} from './shop-replenishment';
import {availableListingStock,marketDayTailorGoal} from './retail-stock-model';
import {workshopSupplyNeeds} from './workshop-supplies';
import type {SupplyWorkshop} from './kingdom-contracts-model';
import {squareBenchNeeded} from './resident-square';
import type {MakerMark} from './resident-craft-model';
import {forgeUpgradeNeed} from './kingdom-development-model';
import {gatheringToolRecipients,equipGatheringTools} from './kingdom-tool-supply';
import {latestSupplyLink,supplyPreference,noteSupplyUnavailable,recordSupplyOrder,recordSupplyDelivery} from './kingdom-supply-partners-model';
import {supplySourceAffinity} from './kingdom-supply-partners';
import {advanceMerchantVisit} from './kingdom-merchant-visit';
import {merchantForOffer,merchantDispatch,merchantArrival,merchantReview,merchantTripBudget} from './kingdom-merchant-route';
import {publicResidentWage} from './resident-wages-model';
import {recordTradeTrust,tradePartnerTrust} from './kingdom-trade-trust';
import {recordTradeProof,specialistTradeInterest} from './kingdom-trade-reputation';
import {dockLoadingDuration} from './kingdom-dock-activity';
import {localSpecialistJob} from './kingdom-specialities';
import {alliedSupplyGoods,type AlliedSupplyGood} from './allied-supplies-model';
import {alliedExportOffer,alliedSupplyPermission} from './allied-supplies';
import {snapshotProfile} from './profile';
import {type IslandDevelopment,islandDevelopment} from './island-development';import {readCombatLoot} from './combat-loot';import {enterpriseActive,leatherShipmentLimit} from './kingdom-enterprise-model';import {enterpriseRecipe,enterpriseReserve,enterpriseStockTarget} from './kingdom-enterprise';import {adjustMarketStock,marketCapacity,marketGoods,marketStock,marketReserve,recordListedLodgeSale} from './kingdom-market';import {hasIslandBuilding,islandProjectEntrance} from './island-planning';import {kingdomOrigin} from './kingdom-atlas';import {residentWage} from './resident-economy';import {residentPresent} from './kingdom';import {readSupplyContracts,type ContractGood,type SupplyContracts} from './kingdom-contracts-model';import {builderSites} from './resident-building';
export type ContractHero={combatLoot?:string;wood:number;name?:string};
export type ContractParty={id:string;key:string;slot:number;hero:ContractHero};
export const contractInterval=300000;
const leatherRequestPrice=5,fullLeatherShipment=4,leatherRushWait=300000;

function canBundleLeather(d:IslandDevelopment,at:number){
 return lodgeExportsEnabled(d)&&hasIslandBuilding(d,'hunting-lodge')&&
  leatherShipmentLimit(d.steward.enterprise)>=fullLeatherShipment&&
  (d.steward.enterprise?.startedAt??Infinity)<=at&&d.economy.treasury<=4294967295-fullLeatherShipment*leatherRequestPrice&&
  !(d.market.exportOrder?.good==='leather'&&exportRemaining(d)>0);
}

function needsRushLeather(h:ContractHero,d:IslandDevelopment,at:number){
 const plan=tailorLeatherPlan(h,d,at);
 if(marketDayTailorGoal(d,at)&&plan.available<plan.reserve)return true;
 if(plan.available||plan.leather>=2)return false;
 const price=d.visitors.shelves.tailor.price;
 const coming=d.visitors.active.some(v=>v.store==='tailor'&&v.outcome==='pending'&&v.budget>=price&&v.buyAt<=at+leatherRushWait||
  v.tailor?.outcome==='pending'&&v.budget-v.paid>=price&&v.tailor.buyAt<=at+leatherRushWait);
 const missed=(d.visitors.demand??[]).some(s=>s.store==='tailor'&&!s.good&&s.kind==='missed'&&s.at<=at&&s.at>at-leatherRushWait);
 const request=d.steward.contracts?.tailorRequest;
 return !!marketDayTailorGoal(d,at)||coming||missed||!!request&&at-request.id>=leatherRushWait;
}

function surplusLeatherOffer(supplier:ContractHero,d:IslandDevelopment,at:number){
 const enterprise=d.steward.enterprise;
 if(!enterpriseActive(d)||!enterprise?.leatherExports||enterprise.startedAt>at)return 0;
 if(d.market.exportOrder?.good==='leather'&&exportRemaining(d)>0)return 0;
 return Math.max(0,Math.min(leatherShipmentLimit(enterprise),
  marketStock(supplier,d,'leather')-Math.max(marketReserve(d,'leather'),enterpriseReserve(d,'leather'))));
}
export function contractLimit(d:IslandDevelopment,good:ContractGood){const price=marketGoods.find(g=>g.id===good)!.npcBudget;return Math.max(1,Math.floor(price*(d.steward.contracts?.pricePercent??100)/100));}
export function tailorLeatherPlan(h:ContractHero,d:IslandDevelopment,at:number,incoming=0){
 const shelf=shopReplenishment(d,'tailor',at);
 const leather=marketStock(h,d,'leather');
 const coverage=shelf.available+Math.floor((leather+incoming)/2);
 // Refill while the last ready cloaks can still sell, with inputs for one extra cloak.
 const target=Math.min(shelf.standardTarget,shelf.reserve+1);
 const needed=shelf.reserve&&hasIslandBuilding(d,'tailor')&&coverage<=shelf.reserve
  ?Math.max(0,Math.min(4,(target-shelf.available)*2-leather-incoming)):0;
 return {reserve:shelf.reserve,available:shelf.available,leather,needed,minimum:(leather+incoming)%2?1:2};
}

export function tailorLeatherNeeded(h:ContractHero,d:IslandDevelopment,at:number){
 return tailorLeatherPlan(h,d,at).needed;
}
function tailorQuote(h:ContractHero,d:IslandDevelopment,at:number,production=false){
 const c=d.steward.contracts;
 if(!c||c.cargo&&(!production||c.cargo.good!=='leather')||c.source==='allies'||c.sequence>=1e9||!hasIslandBuilding(d,'airship-dock'))return;
 const {needed,minimum}=tailorLeatherPlan(h,d,at,production?c.cargo?.quantity??0:0),unitPrice=Math.min(leatherRequestPrice,contractLimit(d,'leather'),Math.floor((d.visitors.shelves.tailor.price-1)/2));
 if(!needed||unitPrice<1)return;
 const available=Math.min(tailorEarnedBudget(d,at),contractBudget(d,at).available);
 const quantity=Math.min(needed,Math.floor(available/unitPrice));
 if(quantity<minimum)return;
 return {quantity,unitPrice};
}

/** Allocate each funded shortage to one supplier, rather than asking every lodge to hunt for it. */
export function lodgeDemandByKingdom(parties:readonly ContractParty[],at:number){
 const entries=parties.map(p=>({p,d:islandDevelopment(p.hero),point:kingdomOrigin(p.slot)}));
 const suppliers=entries.filter(e=>lodgeExportsEnabled(e.d)&&hasIslandBuilding(e.d,'hunting-lodge'));
 const result=new Map<string,number>();
 if(!suppliers.length)return result;
 for(const buyer of entries){
  const quote=tailorQuote(buyer.p.hero,buyer.d,at,true);
  if(!quote||quote.unitPrice!==leatherRequestPrice)continue;
  const distance=(e:typeof buyer)=>Math.hypot(e.point.x-buyer.point.x,e.point.z-buyer.point.z);
  const choice=suppliers.filter(e=>e.p.key!==buyer.p.key&&e.p.id!==buyer.p.id&&e.d.economy.treasury<4294967295&&
   !(e.d.market.exportOrder?.good==='leather'&&exportRemaining(e.d)>0)&&
   (result.get(e.p.id)??0)<lodgeLeatherLimit).sort((a,b)=>
    (quote.quantity>=fullLeatherShipment?Number(canBundleLeather(b.d,at))-Number(canBundleLeather(a.d,at)):0)||
    distance(a)-distance(b)||a.p.id.localeCompare(b.p.id))[0];
  if(!choice)continue;
  result.set(choice.p.id,Math.min(lodgeLeatherLimit,(result.get(choice.p.id)??0)+quote.quantity));
 }
 return result;
}

export function activeTailorRequest(h:ContractHero,d:IslandDevelopment,at:number){
 const request=d.steward.contracts?.tailorRequest;
 if(!request||at<request.id||at>=request.expiresAt)return;
 const quote=tailorQuote(h,d,at);
 if(quote&&quote.quantity>=request.quantity&&quote.unitPrice>=request.unitPrice)return request;
}

function refreshTailorRequest(h:ContractHero,d:IslandDevelopment,c:SupplyContracts,at:number){
 const quote=tailorQuote(h,d,at);
 if(!quote){delete c.tailorRequest;return;}
 const existing=c.tailorRequest;
 // Let each public quote expire, then wait before advertising the same shortage again.
 if(existing&&at>=existing.expiresAt&&at<existing.expiresAt+300000)return;
 if(activeTailorRequest(h,d,at))return;
 c.tailorRequest={id:at,expiresAt:at+900000,...quote};
}

export function tailorImportStatus(h:ContractHero,d:IslandDevelopment,at:number){
 if(!d.steward.reinvestShops)return '';
 const c=d.steward.contracts,cargo=c?.cargo;
 if(cargo?.good==='leather')return cargo.state==='waiting'?'Paid leather is waiting for space at the dock.':cargo.quantity+' leather on an airship from '+cargo.supplierName+'.';
 if(!tailorLeatherNeeded(h,d,at)){
  const delivered=c?.history.filter(r=>r.good==='leather'&&at-r.at>=0&&at-r.at<300000).at(-1);
  return delivered?'Delivered '+delivered.quantity+' leather from '+delivered.supplierName+'.':'';
 }
 if(!hasIslandBuilding(d,'airship-dock'))return 'Build an Airship Dock to bring in leather.';
 if(c?.source==='allies')return 'Leather needs market suppliers. Your imports are set to allies only.';
 if(tailorEarnedBudget(d,at)<tailorLeatherPlan(h,d,at).minimum)return 'Waiting for more cloak earnings to buy leather.';
 if(c?.cargo)return 'Leather order waiting for the current delivery.';
 if(c?.tailorStatus?.startsWith('Waiting for four leather'))return c.tailorStatus;
 const request=activeTailorRequest(h,d,at);
 if(request)return 'Market Board request open for '+request.quantity+' leather at '+request.unitPrice+' gold each.';
 return c?.tailorStatus??'Looking for affordable leather.';
}

export function contractNeeds(h:ContractHero,d:IslandDevelopment,at=Date.now()){
 if(d.alliances.support?.cargo)return [];
 const result:{good:ContractGood;target:number;missing:number;maxPrice:number;reason:string;workshop?:SupplyWorkshop;project?:string}[]=[];
 const add=(good:ContractGood,target:number,reason='Maintain supply reserves',workshop?:SupplyWorkshop,project?:string)=>{const existing=result.find(v=>v.good===good);if(existing){existing.target=Math.max(existing.target,target);existing.missing=Math.max(0,existing.target-marketStock(h,d,good));return;}const missing=Math.max(0,target-marketStock(h,d,good));if(missing)result.push({good,target,missing,maxPrice:contractLimit(d,good),reason,...(project?{project}:{}),...(workshop?{workshop}:{})});};
 if(pendingAdventurerBlades(d,at).length&&d.survey.iron<2&&!localSpecialistJob(d.resources,'ironOre'))add('ironOre',2,'Forge an adventurer’s personal blade','blacksmith');
 const food=foodSupplyPlan(d,at),bakery=bakerySupplyPlan(d,at);
 if(food.shortage)add('meals',food.mealTarget,'Feed residents');
 if(food.needsIngredients){add('vegetables',food.ingredientTarget,'Supply the Kitchen');add('grain',food.ingredientTarget,'Supply the Kitchen');}
 if(bakery?.stage==='import'&&bakery.grainTarget)add('grain',bakery.grainTarget,'Restart the Bakery');
 if(d.steward.contracts?.tools&&hasIslandBuilding(d,'airship-dock')){const need=gatheringToolRecipients(d,at).length;if(need)add(d.steward.contracts.toolTier==='tempered'?'temperedKits':'travelTools',Math.min(8,need),d.steward.contracts.toolTier==='tempered'?'Upgrade gathering residents (+15% work)':'Equip gathering residents (+5% work)');}
 if(forgeUpgradeNeed(d,'ironOre')>0&&!localSpecialistJob(d.resources,'ironOre'))add('ironOre',forgeUpgradeNeed(d,'ironOre'),'Upgrade the Master Forge');
 if(policyGuardOreTarget(d,at)>d.survey.iron&&!localSpecialistJob(d.resources,'ironOre'))add('ironOre',policyGuardOreTarget(d,at),'Equip the Guard Post');if(squareBenchNeeded(d))for(const [good,target]of [['heartwood',4],['ironOre',2]] as const)if(!localSpecialistJob(d.resources,good))add(good,target,'Furnish the residents square');
 const r=enterpriseRecipe(d);
 if(!food.shortage&&enterpriseActive(d)&&r&&d.hall.tier>=2&&hasIslandBuilding(d,r.building)&&marketStock(h,d,r.id)+d.market.listings.filter(l=>l.good===r.id&&!l.business).reduce((n,l)=>n+l.quantity,0)<enterpriseStockTarget(d,at))for(const g of Object.keys(r.cost) as ContractGood[])if(!localSpecialistJob(d.resources,g)&&!(g==='grain'&&farmhouseReady(d)))add(g,enterpriseReserve(d,g),'Craft '+r.name);
 const preparation=hallPreparationCost(d);if(preparation){add('wood',preparation.wood,'Prepare Town Hall Tier '+preparation.tier);add('stone',preparation.stone,'Prepare Town Hall Tier '+preparation.tier);}const sites=builderSites(d).filter(s=>s.key!=='hall-upgrade');
 for(const [good,field,limit]of [['wood','needWood',60],['stone','needStone',30]] as const){const stock=marketStock(h,d,good),stockField=good==='wood'?'wood':'stone';let target=0;for(const site of sites){target+=Math.max(0,site[field]-site[stockField]);if(target>stock){add(good,Math.min(limit,target),'Build '+site.name,undefined,site.key);break;}}}
 const retail=retailProductionTargets(d,at);if(hasIslandBuilding(d,'potions')&&d.potions<retail.potions&&retail.herbs>d.herbs&&!localSpecialistJob(d.resources,'medicinal'))add('herbs',retail.herbs,'Replenish Potion Shop ingredients','potions');
 const speciality=stewardSpecialityPlan(h,d,at);if(speciality.active&&d.steward.contracts?.workshops!==false)for(const need of speciality.imports)add(need.good,need.target,'Support '+speciality.name,need.workshop);
 for(const need of workshopSupplyNeeds(d,at))add(need.good,need.target,need.reason,need.workshop);
 if(d.alliances.supplies?.enabled)for(const g of alliedSupplyGoods){const t=d.alliances.supplies.goods[g.id];if(t.buy)add(g.id,Math.min(t.target,marketCapacity(h,d,g.id)),'Maintain agreed allied supplies');}
 const leather=tailorLeatherNeeded(h,d,at);
 if(leather)result.push({good:'leather',target:leather+marketStock(h,d,'leather'),missing:leather,maxPrice:Math.min(contractLimit(d,'leather'),Math.floor((d.visitors.shelves.tailor.price-1)/2)),reason:marketDayTailorGoal(d,at)?'Prepare cloaks for Market Day':'Restock the Tailor',workshop:'tailor'});
 const incoming=d.dragonTradeIncoming;if(incoming&&incoming.expiresAt>at)for(const need of result)if(need.good==='stone')need.missing=Math.max(0,need.missing-incoming.amount);
 return (d.steward.contracts?.source==='allies'?result.filter(v=>alliedSupplyGoods.some(g=>g.id===v.good)&&d.alliances.supplies?.goods[v.good as AlliedSupplyGood].buy):result).filter(v=>v.missing>0);
}
export function contractBudget(d:IslandDevelopment,now:number){const c=d.steward.contracts;if(!c)return {spent:0,available:0};const spent=c.spending.filter(s=>s.at>now-3600000&&s.at<=now).reduce((n,s)=>n+s.gold,0)+(d.alliances.support?.spending.filter(s=>s.at>now-3600000&&s.at<=now).reduce((n,s)=>n+s.gold,0)??0),cash=kingdomCashPosition(d);return {spent,available:Math.max(0,Math.min(c.hourlyBudget-spent,cash.available-cash.payroll*2))};}
function store(h:ContractHero,d:IslandDevelopment){const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);}
function dock(d:IslandDevelopment,slot:number){const p=d.projects.find(p=>p.id==='airship-dock'&&hasIslandBuilding(d,'airship-dock'));if(!p)return;const q=islandProjectEntrance(p),o=kingdomOrigin(slot);return {x:o.x+q.x,z:o.z+q.z-700};}
/** Arrival never charges again, and paid cargo waits safely if the dock or storage is unavailable. */
export function receiveContractCargo(h:ContractHero,now:number){const d=islandDevelopment(h),c=d.steward.contracts,ship=c?.cargo;if(!c||!ship||ship.arriveAt>now)return false;if(escortHoldsCargo(d.visitorCommissions?.active,ship)){const message='Escort defence · Paid cargo waiting for safe unloading';if(ship.state==='waiting'&&c.status===message)return false;ship.state='waiting';c.status=message;store(h,d);return true;}if(!hasIslandBuilding(d,'airship-dock')||marketStock(h,d,ship.good)+ship.quantity>marketCapacity(h,d,ship.good)){const message=!hasIslandBuilding(d,'airship-dock')?'Paid cargo held safely · Restore the Airship Dock.':'Paid cargo held safely · Free storage space.';if(ship.state==='waiting'&&c.status===message)return false;ship.state='waiting';c.status=message;store(h,d);return true;}adjustMarketStock(h,d,ship.good,ship.quantity);recordToolStock(d,ship.good,ship.quantity,now,ship.maker,ship.supplierName);const equipped=equipGatheringTools(d,now);c.history.push({...(ship.maker?{maker:ship.maker}:{}),...(ship.workshop?{workshop:ship.workshop}:{}),...(ship.purpose?{purpose:ship.purpose}:{}),id:ship.id,at:now,good:ship.good,quantity:ship.quantity,gold:ship.gold,supplierName:ship.supplierName,...(ship.allied?{allied:true as const}:{})});c.history=c.history.slice(-8);c.status='Delivered '+ship.quantity+' '+marketGoods.find(g=>g.id===ship.good)!.name+' from '+ship.supplierName+(equipped?' · '+equipped+' residents equipped':'');delete c.cargo;recordKingdomShipment(d,ship,'import',ship.supplier,ship.supplierName,now,true);store(h,d);return true;}
export function prepareContract(buyer:ContractParty,suppliers:ContractParty[],now:number,tailorFill?:{requestId:number}){
 const d=islandDevelopment(buyer.hero),leather=tailorLeatherNeeded(buyer.hero,d,now);
 const c=d.steward.contracts??(leather?d.steward.contracts=readSupplyContracts({})!:(automaticTradeEligible(d,buyer.hero.wood,now)||hasIslandBuilding(d,'airship-dock')&&stewardSpecialityPlan(buyer.hero,d,now).imports.length>0)?d.steward.contracts=readSupplyContracts({automatic:true,enabled:true,hourlyBudget:30,pricePercent:100,source:'market'})!:undefined);
 if(!c||c.cargo||(!c.enabled&&!leather)||!d.steward.enabled||(!tailorFill&&now<c.nextAt))return {changed:false};
 const request=tailorFill?activeTailorRequest(buyer.hero,d,now):undefined;
 if(tailorFill&&request?.id!==tailorFill.requestId)return {changed:false};
 c.nextAt=now+60000;
 if(!tailorFill)refreshTailorRequest(buyer.hero,d,c,now);
 if(leather)c.tailorStatus='No affordable leather available within the cloak budget.';
 else delete c.tailorStatus;
 const target=dock(d,buyer.slot),needs=contractNeeds(buyer.hero,d,now).filter(need=>request?need.good==='leather':(c.enabled||need.good==='leather')&&!preferLocalProduction(d,need.good,now)),budget=contractBudget(d,now),source=c.source??'market';let status='No production shortages · Monitoring supplies.';
 if(!target)status='Build an Airship Dock before importing supplies.';
 else if(!c.hourlyBudget||!budget.available){
  status='Imports paused · Hourly budget or protected payroll reserve reached.';
  if(leather)c.tailorStatus='Waiting for room in the import budget after wages and reserves.';
 }
 else if(needs.length&&c.sequence<1e9){
  status=source==='allies'?'No matching allied surplus · Both rulers must enable permissions, with stock above reserves and price ceilings.':'No affordable supplier stock · Waiting within your price ceilings.';
  for(const need of needs){
   const tailor=need.good==='leather',spend=tailor?Math.min(budget.available,tailorEarnedBudget(d,now)):budget.available;
   const wantsBundle=tailor&&!request&&source!=='allies'&&need.missing>=fullLeatherShipment&&
    spend>=fullLeatherShipment*leatherRequestPrice&&need.maxPrice>=leatherRequestPrice&&
    marketCapacity(buyer.hero,d,need.good)-marketStock(buyer.hero,d,need.good)>=fullLeatherShipment;
   const bundleSupplier=wantsBundle&&suppliers.some(p=>p.id!==buyer.id&&p.key!==buyer.key&&canBundleLeather(islandDevelopment(p.hero),now));
   const rush=bundleSupplier&&needsRushLeather(buyer.hero,d,now);
   const waitForBundle=bundleSupplier&&!rush;
   const minQuantity=request?.quantity??(tailor?tailorLeatherPlan(buyer.hero,d,now).minimum:1);
   if(spend<minQuantity)continue;
   if(waitForBundle)c.tailorStatus='Waiting for four leather to make two cloaks together.';
   const offers=suppliers.filter(p=>p.id!==buyer.id&&p.key!==buyer.key).flatMap(p=>{
    const book=islandDevelopment(p.hero),from=dock(book,p.slot);if(!from||book.economy.treasury>=4294967295)return [];
    const offers:{party:ContractParty;book:IslandDevelopment;source:{x:number;z:number};allied:boolean;direct?:boolean;surplusLeather?:boolean;exportOrder?:number;listing:{maker?:MakerMark;id:number;good:ContractGood;quantity:number;price:number;createdAt:number}}[]=[];
    if(source!=='allies')for(const l of book.market.listings)if(!l.business&&l.good===need.good&&availableListingStock(book,l,now)>0&&l.price<=need.maxPrice){const order=book.market.exportOrder,chosen=!!(book.steward.enabled&&order?.active&&order.buyer===buyer.id&&order.good===need.good&&order.price<=need.maxPrice&&order.startedAt<=now&&exportRemaining(book)>0&&exportOrderUnlocked(book,order.good));offers.push({party:p,book,source:from,allied:false,...(chosen?{exportOrder:order!.id}:{}),listing:{...l,price:chosen?order!.price:l.price,quantity:Math.min(availableListingStock(book,l,now),chosen?exportRemaining(book):Infinity),good:need.good}});}
    const selected=book.market.exportOrder;if(source!=='allies'&&book.steward.enabled&&selected?.active&&exportOrderUnlocked(book,selected.good)&&selected.buyer===buyer.id&&selected.good===need.good&&selected.price<=need.maxPrice&&selected.startedAt<=now&&exportRemaining(book)>0){const spare=Math.max(0,marketStock(p.hero,book,selected.good)-exportReserve(book,selected.good));if(spare>0)offers.push({party:p,book,source:from,allied:false,direct:true,exportOrder:selected.id,listing:{id:0,good:need.good,quantity:Math.min(spare,exportRemaining(book)),price:selected.price,createdAt:selected.startedAt}});}
    if(tailor&&!request&&source!=='allies'&&leatherRequestPrice<=need.maxPrice){
     const quantity=surplusLeatherOffer(p.hero,book,now);
     if(quantity>0)offers.push({party:p,book,source:from,allied:false,direct:true,surplusLeather:true,
      listing:{id:0,good:'leather',quantity,price:leatherRequestPrice,createdAt:now}});
    }
    if(!tailor&&source!=='allies'&&enterpriseActive(book)&&now>=(book.steward.enterprise?.startedAt??Infinity)&&!book.market.listings.some(l=>!l.business&&l.good===need.good)){
     const spare=Math.max(0,marketStock(p.hero,book,need.good)-marketReserve(book,need.good)),price=marketGoods.find(g=>g.id===need.good)!.npcBudget;
     if(spare>0&&price<=need.maxPrice)offers.push({party:p,book,source:from,allied:false,direct:true,listing:{id:0,good:need.good,quantity:spare,price,createdAt:now}});
    }
    if(source!=='allies'&&!enterpriseActive(book)&&!book.market.listings.some(l=>!l.business&&l.good===need.good)){
     const spare=automaticSupplySpare(p.hero,book,need.good),price=marketGoods.find(g=>g.id===need.good)!.npcBudget;
     if(spare>0&&price<=need.maxPrice)offers.push({party:p,book,source:from,allied:false,direct:true,listing:{id:0,good:need.good,quantity:spare,price,createdAt:now}});
    }
    if(source!=='market'&&alliedSupplyPermission({id:buyer.id,development:d},{id:p.id,development:book},need.good,now)){
     const offer=alliedExportOffer(p.hero,book,need.good as AlliedSupplyGood);if(offer.enabled&&offer.spare>0&&offer.price<=need.maxPrice)offers.push({party:p,book,source:from,allied:true,listing:{id:0,good:need.good,quantity:offer.spare,price:offer.price,createdAt:Math.max(d.alliances.supplies!.changedAt,book.alliances.supplies!.changedAt)}});
    }return offers;
   });
   const previous=latestSupplyLink(d,need.good),previousParty=previous&&suppliers.find(p=>p.id===previous.supplier),previousOffer=previous&&offers.filter(o=>o.party.id===previous.supplier).sort((a,b)=>a.listing.price-b.listing.price||Number(b.allied)-Number(a.allied))[0];
   if(previous?.deliveries&&previousParty&&!previousOffer&&budget.available>=Math.max(1,previous.lastPrice)){const book=islandDevelopment(previousParty.hero),permitted=source!=='allies'||alliedSupplyPermission({id:buyer.id,development:d},{id:previousParty.id,development:book},need.good,now),costly=book.market.listings.find(l=>l.good===need.good&&l.quantity>0&&l.createdAt<=now&&l.price>need.maxPrice);if(permitted&&(!costly||costly.price>previous.lastPrice))noteSupplyUnavailable(d,need.good,previous.supplier,!dock(book,previousParty.slot)?'Supplier Dock unavailable':book.economy.treasury>=4294967295?'Supplier treasury cannot receive payment':costly?'Supplier quote exceeds the price ceiling':'No eligible surplus above supplier reserves',now);}
   const fullOffer=(o:typeof offers[number])=>wantsBundle&&o.listing.quantity>=fullLeatherShipment&&o.listing.price*fullLeatherShipment<=spend;
   offers.sort((a,b)=>Number(!!b.exportOrder)-Number(!!a.exportOrder)||Number(c.partners?.some(p=>p.good===need.good&&p.supplier===b.party.id))-Number(c.partners?.some(p=>p.good===need.good&&p.supplier===a.party.id))||Number(fullOffer(b))-Number(fullOffer(a))||a.listing.price-b.listing.price||Number(b.allied)-Number(a.allied)||Number(d.steward.contracts?.preferred?.some(p=>p.good===need.good&&p.supplier===b.party.id))-Number(d.steward.contracts?.preferred?.some(p=>p.good===need.good&&p.supplier===a.party.id))||tradePartnerTrust(d,b.party.id)-tradePartnerTrust(d,a.party.id)||supplyPreference(d,need.good,b.party.id,now)-supplyPreference(d,need.good,a.party.id,now)||supplySourceAffinity(b.book,need.good)-supplySourceAffinity(a.book,need.good)||specialistTradeInterest(b.book,need.good,now)-specialistTradeInterest(a.book,need.good,now)||Number(!!a.direct)-Number(!!b.direct)||a.listing.createdAt-b.listing.createdAt||a.party.id.localeCompare(b.party.id));
   for(const offer of offers){
    if(request&&(!offer.direct||!offer.exportOrder||offer.listing.price!==request.unitPrice))continue;
    if(offer.allied||offer.direct){const batch=toolStockBatch(offer.book,need.good,offer.listing.quantity);offer.listing={...offer.listing,quantity:batch.quantity,...(batch.maker?{maker:batch.maker}:{})};}
    const supplierLabel=offer.book.visitorAccess.name==='Island Kingdom'?(offer.party.hero.name??'Supplier')+'’s Kingdom':offer.book.visitorAccess.name,route=offer.listing.price<=merchantTripBudget?merchantForOffer(d,offer.book,buyer.id,offer.party.id,supplierLabel,offer.source,now):undefined;
    const quantity=Math.min(request?.quantity??8,need.missing,offer.listing.quantity,Math.floor(Math.min(spend,route?.budget??Infinity)/offer.listing.price),Math.floor((4294967295-offer.book.economy.treasury)/offer.listing.price),marketCapacity(buyer.hero,d,need.good)-marketStock(buyer.hero,d,need.good));if(quantity<minQuantity||waitForBundle&&!offer.exportOrder&&quantity<fullLeatherShipment)continue;
    const gold=quantity*offer.listing.price,from=offer.source,to=target;
    if(offer.allied||offer.direct){
     const fromLodge=adjustMarketStock(offer.party.hero,offer.book,need.good,-quantity);
     if(fromLodge)recordLodgeSale(offer.book,fromLodge,offer.listing.price,now);
    }else{const listing=offer.book.market.listings.find(l=>l.id===offer.listing.id)!;recordListedLodgeSale(offer.book,listing,quantity,offer.listing.price,now);listing.quantity-=quantity;offer.book.market.listings=offer.book.market.listings.filter(l=>l.quantity>0);}
    offer.book.economy.treasury+=gold;offer.book.economy.ledger.push({at:now,kind:'contract-sale',amount:gold});offer.book.economy.ledger=offer.book.economy.ledger.slice(-96);d.economy.treasury-=gold;recordHospitalitySupply(d,need.good,gold,now);if(tailor){
     if(offer.surplusLeather&&quantity===fullLeatherShipment)recordHospitality(d,now,{tailorBulkLeatherOrders:1});
     else if(rush&&offer.surplusLeather&&quantity===2)recordHospitality(d,now,{tailorRushLeatherOrders:1});
     delete c.tailorStatus;delete c.tailorRequest;
    }recordProsperityTrade(d,'import',gold,now);d.economy.ledger.push({at:now,kind:'contract-purchase',amount:gold});d.economy.ledger=d.economy.ledger.slice(-96);
    c.spending=c.spending.filter(v=>v.at>now-3600000);c.spending.push({at:now,gold});c.sequence++;c.nextAt=now+contractInterval;
    const supplierName=offer.book.visitorAccess.name==='Island Kingdom'?(offer.party.hero.name??'Supplier')+'’s Kingdom':offer.book.visitorAccess.name;
    const productionRecipe=enterpriseRecipe(d);
    if(offer.exportOrder){const order=offer.book.market.exportOrder!;order.shipped+=quantity;order.gold+=gold;}
    c.cargo={...(need.project&&tradeBuildStamp(d,need.project)?{project:need.project,projectStamp:tradeBuildStamp(d,need.project)!.stamp}:{}),...(offer.exportOrder?{exportOrder:offer.exportOrder}:{}),...(need.workshop?{workshop:need.workshop}:{}),...(need.reason==='Furnish the residents square'?{workshop:'lumberyard' as const}:{}),...(offer.listing.maker?{maker:offer.listing.maker}:{}),...(productionRecipe&&need.reason==='Craft '+productionRecipe.name&&need.good in productionRecipe.cost?{workshop:productionRecipe.building}:{}),purpose:need.reason,...(d.supplyPartnerships?.links.some(l=>l.good===need.good&&l.supplier===offer.party.id&&l.deliveries>=2)?{regular:true as const}:{}),id:c.sequence,good:need.good,quantity,gold,supplier:offer.party.id,supplierName,departAt:now+dockLoadingDuration,arriveAt:now+dockLoadingDuration+Math.max(60000,Math.min(180000,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/4*1000))),from,to,state:'flying',...(offer.allied?{allied:true as const}:{})};
    const trustedChoice=tradePartnerTrust(d,offer.party.id)>0&&offers.some(o=>o.party.id!==offer.party.id&&o.listing.price===offer.listing.price&&tradePartnerTrust(d,o.party.id)<tradePartnerTrust(d,offer.party.id));
    const reason=c.partners?.some(p=>p.good===need.good&&p.supplier===offer.party.id)?'Your chosen supplier within the budget and price ceiling':trustedChoice?'Trusted kingdom at the same eligible price':!previous?'First order · Best eligible price and resource fit':previous.supplier===offer.party.id?previous.deliveries>=2?'Repeat order from a proven material supplier':'Continuing the supplier trial':!previousParty?'Previous supplier temporarily unavailable':previousOffer&&offer.listing.price<previousOffer.listing.price?'Lower current price ('+previousOffer.listing.price+' → '+offer.listing.price+' gold each)':offer.allied&&previousOffer&&!previousOffer.allied?'Allied agreement at the same price':previousOffer?d.steward.contracts?.preferred?.some(p=>p.good===need.good&&p.supplier===offer.party.id)?'Your preferred supplier at the same eligible price':'Better delivery record or resource fit at the same price':'Previous supplier has no eligible surplus within current limits';
    recordSupplyOrder(d,c.cargo,need.reason,reason,now);recordKingdomShipment(offer.book,c.cargo,'export',buyer.id,d.kingdom.publicName||buyer.hero.name||'Neighbour kingdom',now);
    if(route)merchantDispatch(d,route,c.cargo,now);else merchantReview(d,now,true);
    c.status=(offer.allied?'Allied supply':offer.surplusLeather?'Surplus leather':offer.direct?c.automatic?'Kingdom trade':'Public request':'Supply')+' airship inbound · '+quantity+' '+marketGoods.find(g=>g.id===need.good)!.name+' · '+gold+' treasury gold paid';
    offer.book.market.receipts.push({at:now,side:'sale',good:need.good,...(offer.listing.maker?{maker:offer.listing.maker}:{}),quantity,gold,partner:buyer.hero.name??'Contract buyer',destination:d.visitorAccess.name==='Island Kingdom'?(buyer.hero.name??'Buyer')+'’s Kingdom':d.visitorAccess.name,kingdom:supplierName,source:offer.allied?'allied-contract':'contract'});offer.book.market.receipts=offer.book.market.receipts.slice(-16);
    d.market.receipts.push({at:now,side:'buy',good:need.good,...(offer.listing.maker?{maker:offer.listing.maker}:{}),quantity,gold,partner:supplierName,kingdom:supplierName,source:offer.allied?'allied-contract':'contract'});d.market.receipts=d.market.receipts.slice(-16);store(buyer.hero,d);store(offer.party.hero,offer.book);return {changed:true,seller:offer.party};
   }
  }
 }
 merchantReview(d,now,needs.length>0);c.status=status;store(buyer.hero,d);return {changed:true};
}
/** Bounded authoritative transactions; both parties remain locked until their atomic save succeeds. */
export async function runSupplyContracts(parties:ContractParty[],now:number,locks:Set<string>,save:(entries:[string,ContractHero][])=>Promise<unknown>,limit=8){
 let processed=0,failed=0;
 const due=parties.filter(p=>{if(locks.has(p.key))return false;const d=islandDevelopment(p.hero),c=d.steward.contracts;const visit=d.merchantRoute?.captain?.visit;return (visit?.outcome==='pending'&&visit.buyAt<=now)||(c?.cargo?c.cargo.arriveAt<=now:d.steward.enabled&&(c?.nextAt??0)<=now&&(c?.enabled||automaticTradeEligible(d,p.hero.wood,now)||!c&&hasIslandBuilding(d,'airship-dock')&&stewardSpecialityPlan(p.hero,d,now).imports.length>0||tailorLeatherNeeded(p.hero,d,now)>0));});
 for(const buyer of due){
  if(processed>=limit)break;if(locks.has(buyer.key))continue;
  const incoming=islandDevelopment(buyer.hero).steward.contracts?.cargo,supplier=incoming&&parties.find(p=>p.id===incoming.supplier&&p.key!==buyer.key);
  // Delivery and the supplier's proof must commit together; retry when its owner lock is free.
  if(supplier&&locks.has(supplier.key))continue;
  processed++;
  const staged=parties.filter(p=>!locks.has(p.key)).map(p=>({...p,hero:{combatLoot:p.hero.combatLoot,wood:p.hero.wood,name:p.hero.name}})),copy=staged.find(p=>p.key===buyer.key)!;
  locks.add(buyer.key);let seller:ContractParty|undefined;
  try{
   const arrival=receiveContractCargo(copy.hero,now);const visitBook=islandDevelopment(copy.hero),visitChanged=advanceMerchantVisit(visitBook,now);if(visitChanged)store(copy.hero,visitBook);let changed=arrival||visitChanged;if(arrival&&incoming&&!islandDevelopment(copy.hero).steward.contracts?.cargo){const delivered=islandDevelopment(copy.hero);const routeChanged=merchantArrival(delivered,incoming,now),partnershipChanged=recordSupplyDelivery(delivered,incoming,now);if(routeChanged||partnershipChanged)store(copy.hero,delivered);}
   if(arrival&&incoming&&!islandDevelopment(copy.hero).steward.contracts?.cargo&&supplier){
    const draft=staged.find(p=>p.key===supplier.key)!,book=islandDevelopment(draft.hero);
    const order=book.market.exportOrder,orderDelivered=!!(incoming.exportOrder&&order?.id===incoming.exportOrder&&order.buyer===buyer.id&&order.good===incoming.good&&order.delivered+incoming.quantity<=order.shipped);if(orderDelivered){order!.delivered+=incoming.quantity;order!.deliveredAt=now;if(order!.delivered>=order!.quantity)order!.active=false;}
    const shipmentChanged=recordKingdomShipment(book,incoming,'export',buyer.id,islandDevelopment(copy.hero).kingdom.publicName||buyer.hero.name||'Neighbour kingdom',now,true);
    const prosperity=recordProsperityTrade(book,'export',incoming.gold,now,true);const proof=recordTradeProof(book,incoming.good,incoming.quantity,now,true),buyerBook=islandDevelopment(copy.hero),name=(party:ContractParty,book:IslandDevelopment)=>book.visitorAccess.name==='Island Kingdom'?(party.hero.name??'Ruler')+'’s Kingdom':book.visitorAccess.name;
    const supplierTrust=recordTradeTrust(book,buyer.id,name(buyer,buyerBook),now),buyerTrust=recordTradeTrust(buyerBook,draft.id,name(draft,book),now);
    if(buyerTrust)store(copy.hero,buyerBook);if(shipmentChanged||orderDelivered||prosperity||proof||supplierTrust){store(draft.hero,book);seller=draft;}
   }
   if(!arrival&&!islandDevelopment(copy.hero).steward.contracts?.cargo){const result=prepareContract(copy,staged,now);seller=result.seller;changed=result.changed||changed;}
   if(seller)locks.add(seller.key);
   if(changed){
    const updates=seller?[copy,seller]:[copy],entries:[string,ContractHero][]=updates.map(p=>{const actual=parties.find(v=>v.key===p.key)!;return [p.key,{...snapshotProfile(actual.hero),combatLoot:p.hero.combatLoot,wood:p.hero.wood,name:p.hero.name}];});
    await save(entries);
    for(const p of updates){const actual=parties.find(v=>v.key===p.key)!;actual.hero.combatLoot=p.hero.combatLoot;actual.hero.wood=p.hero.wood;}
   }
  }catch{failed++;}finally{locks.delete(buyer.key);if(seller)locks.delete(seller.key);}
 }
 return {processed,failed};
}
