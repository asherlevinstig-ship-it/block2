import {readMarketDay,marketDayDue,type MarketDay} from './market-day-model';
import {planMarketDay,advanceMarketDay,marketDayOpen,recordMarketDaySale} from './market-day';
import {namedVisitorPreference,isVisitorPreference,type VisitorPreference} from './visitor-preferences';
import {adjustLeatherStock,marketStock} from './kingdom-market';
import {recordHospitality,recordTailorCash} from './hospitality-finance';
import {readHospitalityChoices,type HospitalityChoice} from './hospitality-choice-model';
import {visitorWalkingPath,planVisitorSquare,readVisitorSquareStop,type VisitorSquareStop} from './visitor-square';
import {supplierVisitorInterest} from './supplier-visitors';
import {readVisitorGrowth,rememberVisitor,type VisitorMemory} from './visitor-growth';
import {chooseVisitorAttraction,visitorPurposes,type VisitorPurpose} from './visitor-attractions';
import {offerInnStay,innCheckoutDue,finishInnStays,innPoint,innGuestProblem} from './kingdom-inn';
import {readInnLodging,type InnLodging} from './kingdom-inn-model';
import {tavernOpen,tavernStockBlock,tavernCrowded} from './tavern-service';
import {breadReserve} from './breadworks';
import {recordProsperityTrade} from './kingdom-prosperity-record';
import {readShopCustomers,type ShopCustomer} from './shop-loyalty-model';
import {readShopStockHolds,readShopDemandSignals,type ShopStockHold,type ShopDemandSignal,availableShelfStock,reserveShopStock,releaseShopStock,capitalShopClaim,capitalTailorClaim,noteRetailDemand} from './retail-stock-model';
import {tradePortReady} from './trade-port';
import {residentProduct,type ShopProductGood} from './shop-products-model';
import {readMakerMark,makerText,type MakerMark} from './resident-craft-model';
import {businessSale,businessCanSell,businessOwnedSale} from './resident-business-model';
import {recordTradeProof,deliveryTradeInterest} from './kingdom-trade-reputation';
import {advanceFounding} from './kingdom-founding-model';
import {identityVisitorStore} from './kingdom-identity';
import {migrationPoint} from './kingdom';
import {visitorIntent,visitReasons,visitLeisure,visitReasonText,visitorMemories,type VisitReason,type VisitLeisure} from './visitor-intentions';
import {kingdomVisitorAppeal,kingdomSafety} from './kingdom-standing';
import {kingdomPopulation} from './kingdom-population';
import {kingdomGoldRoom,creditKingdomIncome} from './resident-economy';
import {islandDevelopment,hallBuilt,islandHall,type IslandDevelopment} from './island-development';
import {hasIslandBuilding,islandProjectEntrance,projectComplete} from './island-planning';
import {kingdomQuality} from './kingdom';
import {personalIslandRegion} from './personal-island';
import {readCombatLoot} from './combat-loot';
export const visitorGoods=[{id:'tavern',name:'Supper & herbal tea',price:3,recipe:'1 surplus meal + 1 surplus herb · Staffed evening service'},{id:'bakery',name:'Fresh bread',price:6,recipe:'1 loaf above the resident food reserve'},{id:'blacksmith',name:'Iron travel tools',price:14,recipe:'2 Iron Scrap + 2 timber'},{id:'tailor',name:'Leather travel cloak',price:18,recipe:'2 Cured Leather'},{id:'potions',name:'Healing Potion',price:12,recipe:'1 potion above your saved reserve'},{id:'kitchen',name:'Packed meal',price:5,recipe:'1 meal · Keeps 2 shared meal breaks'}] as const;
export type VisitorStore=typeof visitorGoods[number]['id'];
export type VisitOutcome='pending'|'bought'|'empty'|'expensive'|'closed'|'full'|'unreachable'|'crowded';
export type CapitalVisit={marketDay?:number;preference?:VisitorPreference;tailorIntent?:true;tailor?:{buyAt:number;outcome:VisitOutcome;paid:number};hospitality?:true;square?:VisitorSquareStop;roomBudget?:number;referredBy?:string;purpose?:VisitorPurpose;lodging?:InnLodging;id:number;name:string;store:VisitorStore;arrivalAt:number;buyAt:number;endAt:number;budget:number;outcome:VisitOutcome;paid:number;reason?:VisitReason;leisure?:VisitLeisure;returning?:true};
export type VisitorCommerce={marketDay?:MarketDay;tailorShiftStock?:{at:number;endsAt:number};hospitalityChoices?:HospitalityChoice[];travellingCompleted?:{visitors:number;income:number;at:number};growth?:VisitorMemory[];completed?:{visitors:number;income:number;at:number;stays?:number};customers?:ShopCustomer[];holds?:ShopStockHold[];demand?:ShopDemandSignal[];startedAt:number;lastAt:number;nextWaveAt:number;nextId:number;totalVisitors:number;sales:number;income:number;shelves:Record<VisitorStore,{stock:number;price:number;stockedAt:number;target:number;targetSetAt:number;autoTarget?:boolean}>;active:CapitalVisit[];receipts:{preference?:VisitorPreference;referredBy?:string;purpose?:VisitorPurpose;at:number;name:string;store:VisitorStore;outcome:VisitOutcome;gold:number;treasuryGold?:number;maker?:MakerMark;source?:'capital'|'player'|'resident';note?:string;trip?:string;settlement?:'considering'|'stayed'|'moving'|'arrived';settlementReason?:string;good?:ShopProductGood;reason?:VisitReason;leisure?:VisitLeisure;returning?:true}[]};
export const visitorInterval=300000,visitorWalk=45000,visitorBrowse=15000,visitorReturn=45000;
const n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const store=(v:unknown):v is VisitorStore=>visitorGoods.some(g=>g.id===v);
const outcomes:VisitOutcome[]=['pending','bought','empty','expensive','closed','full','unreachable','crowded'];
export function readVisitors(raw:unknown):VisitorCommerce{const r=raw as any;return {...(readMarketDay(r?.marketDay)?{marketDay:readMarketDay(r.marketDay)}:{}),...(n(r?.tailorShiftStock?.at)>0&&n(r?.tailorShiftStock?.endsAt)>n(r.tailorShiftStock.at)&&n(r.tailorShiftStock.endsAt)-n(r.tailorShiftStock.at)<=300000?{tailorShiftStock:{at:n(r.tailorShiftStock.at),endsAt:n(r.tailorShiftStock.endsAt)}}:{}),...(Array.isArray(r?.hospitalityChoices)?{hospitalityChoices:readHospitalityChoices(r.hospitalityChoices)}:{}),...(r?.travellingCompleted&&n(r.travellingCompleted.at)>0?{travellingCompleted:{visitors:n(r.travellingCompleted.visitors,1e9),income:n(r.travellingCompleted.income),at:n(r.travellingCompleted.at)}}:{}),...(Array.isArray(r?.growth)?{growth:readVisitorGrowth(r.growth)}:{}),...(r?.completed&&n(r.completed.at)>0?{completed:{visitors:n(r.completed.visitors,1e9),income:n(r.completed.income),at:n(r.completed.at),...(n(r.completed.stays)?{stays:n(r.completed.stays,1e9)}:{})}}:{}),...(Array.isArray(r?.customers)?{customers:readShopCustomers(r.customers)}:{}),...(Array.isArray(r?.holds)?{holds:readShopStockHolds(r.holds)}:{}),...(Array.isArray(r?.demand)?{demand:readShopDemandSignals(r.demand)}:{}),startedAt:n(r?.startedAt),lastAt:n(r?.lastAt),nextWaveAt:n(r?.nextWaveAt),nextId:n(r?.nextId,1e9),totalVisitors:n(r?.totalVisitors,1e9),sales:n(r?.sales,1e9),income:n(r?.income),shelves:Object.fromEntries(visitorGoods.map(g=>[g.id,{...(typeof r?.shelves?.[g.id]?.autoTarget==='boolean'?{autoTarget:r.shelves[g.id].autoTarget}:{}),stock:n(r?.shelves?.[g.id]?.stock,20),target:typeof r?.shelves?.[g.id]?.target==='number'?n(r.shelves[g.id].target,20):5,targetSetAt:n(r?.shelves?.[g.id]?.targetSetAt),stockedAt:n(r?.shelves?.[g.id]?.stockedAt),price:typeof r?.shelves?.[g.id]?.price==='number'?Math.max(1,n(r.shelves[g.id].price,g.price*3)):g.price}])) as VisitorCommerce['shelves'],active:Array.isArray(r?.active)?r.active.filter((v:any)=>v&&store(v.store)&&typeof v.name==='string'&&outcomes.includes(v.outcome)).slice(0,6).map((v:any)=>({...(n(v.marketDay,1e9)?{marketDay:n(v.marketDay,1e9)}:{}),...(v.store==='bakery'&&v.tailorIntent===true?{tailorIntent:true as const}:{}),...(v.store==='bakery'&&v.outcome==='bought'&&n(v.tailor?.buyAt)>n(v.buyAt)&&n(v.tailor?.buyAt)<n(v.endAt)&&outcomes.includes(v.tailor.outcome)?{tailor:{buyAt:n(v.tailor.buyAt),outcome:v.tailor.outcome,paid:Math.min(n(v.tailor.paid,100),Math.max(0,n(v.budget,100)-n(v.paid,100)))}}:{}),...(v.hospitality===true&&v.store==='bakery'?{hospitality:true as const}:{}),... (v.store==='bakery'&&v.outcome==='bought'&&n(v.paid)>0&&readVisitorSquareStop(v.square,n(v.buyAt))?{square:readVisitorSquareStop(v.square,n(v.buyAt))}:{}),...(v.store==='bakery'&&n(v.roomBudget,8)>0?{roomBudget:n(v.roomBudget,8)}:{}),...(readInnLodging(v.lodging)?{lodging:readInnLodging(v.lodging)}:{}),...(visitorPurposes.includes(v.purpose)?{purpose:v.purpose}:{}),...(typeof v.referredBy==='string'&&v.referredBy.trim()?{referredBy:v.referredBy.trim().slice(0,20)}:{}),...(isVisitorPreference(v.preference)?{preference:v.preference}:{}),id:n(v.id,1e9),name:v.name.slice(0,20),store:v.store,arrivalAt:n(v.arrivalAt),buyAt:n(v.buyAt),endAt:n(v.endAt),budget:n(v.budget,100),outcome:v.outcome,paid:n(v.paid,100),...(visitReasons.includes(v.reason)?{reason:v.reason}:{}),...(visitLeisure.includes(v.leisure)?{leisure:v.leisure}:{}),...(v.returning===true?{returning:true as const}:{})})):[],receipts:Array.isArray(r?.receipts)?r.receipts.filter((v:any)=>v&&store(v.store)&&typeof v.name==='string'&&outcomes.includes(v.outcome)&&v.outcome!=='pending').slice(-12).map((v:any)=>({...(typeof v.referredBy==='string'&&v.referredBy.trim()?{referredBy:v.referredBy.trim().slice(0,20)}:{}),... (visitorPurposes.includes(v.purpose)?{purpose:v.purpose}:{}),...(isVisitorPreference(v.preference)?{preference:v.preference}:{}),at:n(v.at),name:v.name.slice(0,20),store:v.store,outcome:v.outcome,gold:n(v.gold,100),...((v.store==='bakery'||v.store==='tailor')&&v.source==='capital'&&typeof v.treasuryGold==='number'?{treasuryGold:n(v.treasuryGold,n(v.gold,100))}:{}),...(readMakerMark(v.maker,v.good)?{maker:readMakerMark(v.maker,v.good)}:{}),...(typeof v.trip==='string'?{trip:v.trip.slice(0,160)}:{}),...(['considering','stayed','moving','arrived'].includes(v.settlement)?{settlement:v.settlement,...(typeof v.settlementReason==='string'?{settlementReason:v.settlementReason.slice(0,160)}:{})}:{}),...(typeof v.note==='string'?{note:v.note.slice(0,160)}:{}),...(!!residentProduct(v.good)?{good:v.good}:{}),...(['capital','player','resident'].includes(v.source)?{source:v.source}:{}),...(visitReasons.includes(v.reason)?{reason:v.reason}:{}),...(visitLeisure.includes(v.leisure)?{leisure:v.leisure}:{}),...(v.returning===true?{returning:true as const}:{})})):[]};}
export function startVisitorCommerce(h:{combatLoot?:string},now=Date.now()){const d=islandDevelopment(h);if(d.visitors.startedAt)return false;d.visitors.startedAt=d.visitors.lastAt=now;d.visitors.nextWaveAt=now+120000;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return true;}
export function visitorDemand(d:IslandDevelopment,at=Date.now(),fairId?:number){const q=kingdomQuality(d,at),appeal=kingdomVisitorAppeal(d,q.appeal,at).score,shops=visitorGoods.filter(g=>d.projects.some(p=>p.id===g.id&&projectComplete(p)&&p.builtAt<=at)&&(g.id!=='tavern'||tavernOpen(d,at)));let reason='';if(!d.projects.some(p=>p.id==='airship-dock'&&projectComplete(p)&&p.builtAt<=at))reason='Build an Airship Dock to connect with the capital.';else if(!shops.length)reason='Build a shop to welcome visitors, such as a Bakery.';else if(!shops.some(g=>availableShelfStock(d,g.id,at,undefined,fairId)>0))reason='Shops are restocking. Stock goods before inviting shoppers.';else if(kingdomSafety(d,at)<55)reason='Visitors wait until the frontier and arrival route are safer.';else if(appeal<40)reason='Improve visitor appeal to 40 or more with stocked, fairly priced shops.';else if(d.kingdom.reputation<35)reason='Improve kingdom reputation to 35 or more.';const costly=shops.length?shops.reduce((sum,g)=>sum+Math.max(0,d.visitors.shelves[g.id].price/g.price-1),0)/shops.length:0;const size=Math.max(1,Math.min(tradePortReady(d,at)?4:3,1+(tradePortReady(d,at)?1:0)+Math.floor(((appeal+d.kingdom.reputation)/2+shops.length*5+shops.filter(g=>d.visitors.shelves[g.id].stock>0&&d.visitors.shelves[g.id].stockedAt<=at).length*4-costly*40-45)/25)));const deliveryShops=shops.filter(g=>availableShelfStock(d,g.id,at,undefined,fairId)>0&&d.visitors.shelves[g.id].price<=g.price&&deliveryTradeInterest(d,g.id,at)),supplierShops=shops.filter(g=>availableShelfStock(d,g.id,at,undefined,fairId)>0&&d.visitors.shelves[g.id].price<=g.price&&supplierVisitorInterest(d,g.id,at)>0),tradeBonus=!reason&&deliveryShops.length&&size<4?1:0,supplierBonus=!reason&&!tradeBonus&&supplierShops.length&&size<4?1:0;return {size:reason?0:size+tradeBonus+supplierBonus,reason,shops,appeal,tradeBonus,deliveryShops,supplierBonus,supplierShops};}
/** Diners choose a stocked, affordable food shop when the group has one. */
function preferAffordableFood<T extends (typeof visitorGoods)[number]>(d:IslandDevelopment,shops:T[],id:number){
 const isFood=(shop:T)=>shop.id==='kitchen'||shop.id==='bakery'||shop.id==='tavern';
 const affordable=(shop:T)=>d.visitors.shelves[shop.id].price<=Math.floor(shop.price*(1+(id%3)*.25));
 return shops.some(shop=>isFood(shop)&&affordable(shop))?shops.filter(shop=>!isFood(shop)||affordable(shop)):shops;
}
export function visitorShopPoint(d:IslandDevelopment,id:VisitorStore,slot=0){const p=d.projects.find(p=>p.id===id&&projectComplete(p));if(!p)return;const q=islandProjectEntrance(p),r=p.rotation*Math.PI/2,t=1.3+(slot%3)*.75;return {x:q.x+Math.cos(r)*t-Math.sin(r)*1.3,z:q.z+Math.sin(r)*t+Math.cos(r)*1.3};}
export const tailorWalk=30000;
export function capitalTailorRoute(d:IslandDevelopment,id:number){
 const bakery=visitorShopPoint(d,'bakery',id),tailor=visitorShopPoint(d,'tailor',id);
 if(!bakery||!tailor)return;
 const to=visitorWalkingPath(d,bakery,tailor),back=visitorWalkingPath(d,tailor,migrationPoint(d));
 if(to&&back)return {to,back};
}
export function capitalCheckoutAt(trip:CapitalVisit){
 return trip.outcome==='pending'?trip.buyAt:trip.tailor?.outcome==='pending'?trip.tailor.buyAt:Infinity;
}

export function capitalCheckout(h:{gold?:number},d:IslandDevelopment,visit:CapitalVisit,store:VisitorStore,at:number,budget:number,second=false){
 advanceFounding(d);
 const v=d.visitors,shelf=v.shelves[store],price=shelf.price;
 const claim=second?capitalTailorClaim(visit.id,visit.arrivalAt):capitalShopClaim(visit.id,visit.arrivalAt);
 const point=visitorShopPoint(d,store,visit.id);
 const route=second?capitalTailorRoute(d,visit.id)?.to:point&&visitorWalkingPath(d,migrationPoint(d),point);
 let outcome:VisitOutcome='bought',paid=0,treasuryGold=0;
 if(!hasIslandBuilding(d,store)||store==='tavern'&&!tavernOpen(d,at))outcome='closed';
 else if(store==='tavern'&&tavernCrowded(d,at))outcome='crowded';
 else if(!route||route.length<2)outcome='unreachable';
 else if(!availableShelfStock(d,store,at,claim,visit.marketDay))outcome='empty';
 else if(price>budget)outcome='expensive';
 else if(price>kingdomGoldRoom(h,d,!!businessOwnedSale(d,store))||!businessCanSell(d,store,price))outcome='full';
 if(outcome==='bought'){
  recordTradeProof(d,store,1,at);
  const privateSale=!!businessOwnedSale(d,store),income=businessSale(d,store,price,at),before=d.economy.treasury;
  shelf.stock--;
  creditKingdomIncome(h,d,income,'capital-sale',at,privateSale);
  treasuryGold=d.economy.treasury-before;
  if(store==='tailor')recordTailorCash(d,at,treasuryGold,0);
  if(store==='bakery')recordHospitality(d,at,{bakerySales:price,credited:treasuryGold,capitalLoaves:1,capitalBreadTreasury:treasuryGold,repeatSales:visit.returning?1:0});
  recordProsperityTrade(d,'export',price,at);
  paid=price;
  v.sales++;
  v.income=Math.min(Number.MAX_SAFE_INTEGER,v.income+price);
  d.kingdom.reputation=Math.min(100,d.kingdom.reputation+1);
 }else if(outcome!=='full')d.kingdom.reputation=Math.max(0,d.kingdom.reputation-1);
 if(claim)releaseShopStock(d,claim);if(!second&&outcome!=='bought')releaseShopStock(d,capitalTailorClaim(visit.id,visit.arrivalAt));
 if(outcome==='empty')noteRetailDemand(d,store,at,'missed');
 if(second)recordHospitality(d,at,outcome==='bought'?{tailorRouteSales:1,tailorRouteTreasury:treasuryGold}:{tailorRouteMisses:1,...(outcome==='empty'?{tailorRouteSoldOut:1}:{})});
 v.receipts.push({
  at,name:visit.name,store,outcome,gold:paid,source:'capital',...(visit.preference?{preference:visit.preference}:{}),
  ...(outcome==='bought'&&(store==='bakery'||second)?{treasuryGold}:{}),
  ...(visit.referredBy?{referredBy:visit.referredBy}:{}),...(visit.purpose?{purpose:visit.purpose}:{}),
  ...(visit.reason?{reason:visit.reason}:{}),...(visit.leisure?{leisure:visit.leisure}:{}),
  ...(visit.returning?{returning:true as const}:{}),
  ...(second?{note:outcome==='expensive'?'Over their remaining budget':outcome==='empty'?'Tailor sold out':'Second stop after the Bakery'}:{})
 });
 recordMarketDaySale(d,visit,store,outcome,paid,treasuryGold,second);
 v.receipts=v.receipts.slice(-12);
 return {outcome,paid,treasuryGold};
}

/** Persistent chronological events: budgets, stock and gold are resolved on the server clock. */
export function advanceCapitalVisitors(h:{gold?:number},d:IslandDevelopment,now:number){const v=d.visitors;if(!v.startedAt||!hallBuilt(d)||typeof h.gold!=='number'||now<=v.lastAt)return false;const limit=hasIslandBuilding(d,'warehouse')?86400000:28800000,start=Math.max(v.lastAt,now-limit);let changed=false,lastEvent=start;if(start>v.lastAt){finishInnStays(d,start);v.active=v.active.filter(t=>t.endAt>=start);const oldFair=v.marketDay?.current;if(oldFair&&oldFair.endsAt<start){advanceMarketDay(d,oldFair.startsAt);advanceMarketDay(d,start);advanceMarketDay(d,start);}v.nextWaveAt=Math.max(v.nextWaveAt,start);changed=true;}if(!v.nextWaveAt)v.nextWaveAt=start+visitorInterval;
 for(let guard=0;guard<3072;guard++){const purchase=v.active.reduce<CapitalVisit|undefined>((next,visit)=>capitalCheckoutAt(visit)<(next?capitalCheckoutAt(next):Infinity)?visit:next,undefined),end=v.active.length?Math.min(...v.active.map(t=>t.endAt)):Infinity,squareDue=v.active.filter(t=>t.square&&!t.square.finished).sort((a,b)=>a.square!.leaveAt-b.square!.leaveAt)[0],at=Math.min(marketDayDue(v.marketDay),v.nextWaveAt,purchase?capitalCheckoutAt(purchase):Infinity,end,innCheckoutDue(d),squareDue?.square?.leaveAt??Infinity);if(at>now)break;changed=true;lastEvent=at;
  if(at===marketDayDue(v.marketDay)){advanceMarketDay(d,at);if(marketDayOpen(d,at))v.nextWaveAt=Math.min(v.nextWaveAt,at);continue;}
  if(at===innCheckoutDue(d)){finishInnStays(d,at);continue;}
  if(at===end){const leaving=v.active.filter(t=>t.endAt<=at),completed=v.completed??={visitors:0,income:0,at:0};completed.visitors=Math.min(1e9,completed.visitors+leaving.length);completed.income=Math.min(Number.MAX_SAFE_INTEGER,completed.income+leaving.reduce((n,t)=>n+t.paid+(t.tailor?.paid??0)+(t.lodging?.paid??0),0));const stays=leaving.filter(t=>t.lodging?.reviewed).length;if(stays)completed.stays=Math.min(1e9,(completed.stays??0)+stays);completed.at=at;for(const visit of leaving)rememberVisitor(d,visit,at);v.active=v.active.filter(t=>t.endAt>at);advanceMarketDay(d,at);continue;}
  if(squareDue?.square&&at===squareDue.square.leaveAt){
   squareDue.square.finished=true;
   const problem=squareDue.roomBudget!==undefined&&innPoint(d)?innGuestProblem(d,at,squareDue.roomBudget):undefined;
   if(!offerInnStay(h,d,squareDue,at,squareDue.square)&&problem){
    const reason=problem==='room-stock'?'no room was ready':problem==='room-price'?'the room cost too much':'reception was closed';
    v.hospitalityChoices=[...(v.hospitalityChoices??[]),{at,name:squareDue.name,selected:false,problem,...(problem==='room-price'?{roomBudget:squareDue.roomBudget}:{}),text:squareDue.name+' left without an Inn room because '+reason+'.'}].slice(-16);
   }
   continue;
  }
  if(purchase&&at===capitalCheckoutAt(purchase)){
   if(purchase.tailor?.outcome==='pending'){
    Object.assign(purchase.tailor,capitalCheckout(h,d,purchase,'tailor',at,purchase.budget-purchase.paid,true));
   }else{
    Object.assign(purchase,capitalCheckout(h,d,purchase,purchase.store,at,purchase.budget));
    if(purchase.outcome==='bought'){
     if(purchase.tailorIntent){
      const buyAt=at+tailorWalk+visitorBrowse;
      purchase.tailor={buyAt,outcome:'pending',paid:0};
      purchase.endAt=buyAt+visitorReturn;
     }else{
      const shop=purchase.store==='bakery'&&visitorShopPoint(d,purchase.store,purchase.id);
      if(shop)purchase.square=planVisitorSquare(d,purchase,shop,at);
      if(purchase.square){purchase.leisure='eat';purchase.endAt=purchase.square.leaveAt+visitorReturn;}
      else offerInnStay(h,d,purchase,at);
     }
    }
   }
   advanceFounding(d);
   continue;
  }
  planMarketDay(d,at);const fair=marketDayOpen(d,at);v.nextWaveAt=at+(fair?60000:visitorInterval);const demand=visitorDemand(d,at,fair?.id);for(let i=0;i<demand.size&&v.active.length<6;i++){const ready=demand.shops.filter(g=>availableShelfStock(d,g.id,at,undefined,fair?.id)>0);if(!ready.length)break;const id=v.nextId++,referral=i>=demand.size-demand.tradeBonus-demand.supplierBonus,candidates=referral?ready.filter(g=>(demand.tradeBonus?demand.deliveryShops:demand.supplierShops).some(s=>s.id===g.id)):ready;if(!candidates.length)break;const identity=visitorIntent(d,id,'',at),preference=namedVisitorPreference(identity.name),attraction=chooseVisitorAttraction(d,candidates,id,at,shops=>identityVisitorStore(d,preferAffordableFood(d,shops,id),id,at),preference);if(!attraction)break;const g=attraction.shop,arrivalAt=at+i*4000;if(!reserveShopStock(d,{id:capitalShopClaim(id,arrivalAt),source:'capital',store:g.id,createdAt:at,expiresAt:arrivalAt+visitorWalk+visitorBrowse+visitorReturn},fair?.id))continue;const intention=visitorIntent(d,id,g.id,arrivalAt),tailorIntent=g.id==='bakery'&&attraction.purpose==='shopper'&&id%2===0&&!!capitalTailorRoute(d,id)&&Math.floor((g.price+18)*(1+(id%3)*.25))-d.visitors.shelves.bakery.price>=d.visitors.shelves.tailor.price&&reserveShopStock(d,{id:capitalTailorClaim(id,arrivalAt),source:'capital',store:'tailor',createdAt:at,expiresAt:arrivalAt+visitorWalk+visitorBrowse+tailorWalk+visitorBrowse+visitorReturn},fair?.id);if(fair)fair.arrivals++;v.active.push({...(fair?{marketDay:fair.id}:{}),id,...intention,name:identity.name,reason:identity.returning?'returning':identity.referredBy?'recommended':intention.reason,returning:identity.returning,referredBy:identity.referredBy,preference,purpose:attraction.purpose,...(!identity.returning&&!identity.referredBy&&attraction.purpose!=='shopper'?{reason:attraction.purpose==='guest'?'welcome' as const:'adventure' as const}:{}),...(referral?{reason:demand.tradeBonus?'trade' as const:'supplier' as const}:{}),store:g.id,...(tailorIntent?{tailorIntent:true as const}:{}),...(g.id==='bakery'?{roomBudget:6+id%3}:{}),arrivalAt,buyAt:arrivalAt+visitorWalk+visitorBrowse,endAt:arrivalAt+visitorWalk+visitorBrowse+visitorReturn,budget:Math.floor((g.price+(tailorIntent?18:0))*(1+(id%3)*.25)),outcome:'pending',paid:0});v.totalVisitors++;}
 }if(changed)v.lastAt=lastEvent;return changed;
}
export function canManageVisitorStore(h:{x:number;z:number;combatLoot?:string},id:VisitorStore){if(!personalIslandRegion(h.x,h.z))return false;const d=islandDevelopment(h);if(!hasIslandBuilding(d,id))return false;if(Math.hypot(h.x-islandHall.board.x,h.z-islandHall.board.z)<=islandHall.board.radius)return true;const p=d.projects.find(p=>p.id===id&&projectComplete(p))!;const q=islandProjectEntrance(p);return Math.hypot(h.x-q.x,h.z-q.z)<=4;}
export function visitorCommerceAction(h:{x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree:string;wood:number;combatLoot?:string},payload:unknown,now=Date.now()){const p=payload as {action?:unknown;store?:unknown;price?:unknown;quantity?:unknown},fail=(message:string)=>({ok:false as const,message});if(!store(p?.store)||!canManageVisitorStore(h,p.store))return fail('Manage a completed shop from its entrance or your Town Hall board.');if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Finish your activity and manage visitor shelves on foot.');const b=readCombatLoot(h.combatLoot),d=islandDevelopment(h),g=visitorGoods.find(g=>g.id===p.store)!,s=d.visitors.shelves[g.id];
 if(p.action==='retail-price'){if(typeof p.price!=='number'||!Number.isInteger(p.price)||p.price<1||p.price>g.price*3)return fail('Choose a whole price between 1 and '+g.price*3+' gold.');s.price=p.price;}
 else if(p.action==='retail-stock'){if(typeof p.quantity!=='number'||!Number.isInteger(p.quantity)||p.quantity<1||p.quantity>20)return fail('Choose a quantity from 1 to 20.');const qty=p.quantity;if(s.stock+qty>20)return fail('Visitor shelves hold 20 items per shop.');if(g.id==='blacksmith'){if(b.bag.scrap-b.kept.scrap<qty*2||h.wood<qty*2)return fail('Each tool set needs 2 unprotected Iron Scrap and 2 timber.');b.bag.scrap-=qty*2;h.wood-=qty*2;}else if(g.id==='tailor'){if(marketStock(h,d,'leather')<qty*2)return fail('Each travel cloak needs 2 unprotected Cured Leather.');adjustLeatherStock(d,b,-qty*2);}else if(g.id==='potions'){if(d.potions-qty<d.trade.reserves.potions)return fail('Keep your saved potion reserve ('+d.trade.reserves.potions+') in your pouch. Brew more or lower the reserve at the dock.');d.potions-=qty;}else if(g.id==='tavern'){if(tavernStockBlock(d,qty))return fail(tavernStockBlock(d,qty));d.meals-=qty;d.herbs-=qty;}else if(g.id==='bakery'){if(d.bread-qty<breadReserve(d))return fail('Keep '+breadReserve(d)+' bread for residents. Bake more before stocking shelves.');d.bread-=qty;}else{const reserve=kingdomPopulation(d).foodPerBreak*2;if(d.meals-qty<reserve)return fail('Keep '+reserve+' meals for residents (2 each). Cook more before stocking visitor meals.');d.meals-=qty;}s.stock+=qty;s.stockedAt=now;}
 else return fail('Choose a visitor shop action.');b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:p.action==='retail-price'?'Visitor price saved · '+s.price+' gold per '+g.name+'.':'Visitor shelves stocked · '+s.stock+'/20 '+g.name+'.'};
}

export function visitorOutcomeText(outcome:VisitOutcome){return {crowded:'Left disappointed: Tavern terrace full · −1 reputation',pending:'Still browsing',bought:'Found what they wanted · +1 reputation',empty:'Left disappointed: shelves empty · −1 reputation',expensive:'Left disappointed: price over budget · −1 reputation',closed:'Left disappointed: shop closed · −1 reputation',unreachable:'Left disappointed: shop route blocked · −1 reputation',full:'Sale paused: income storage full · No reputation penalty'}[outcome];}
export function dockVisitorReport(d:IslandDevelopment,now=Date.now()){const demand=visitorDemand(d,now),recent=d.visitors.receipts.filter(r=>r.source==='capital'&&r.at<=now&&now-r.at<=1800000),active=d.visitors.active.filter(t=>t.arrivalAt<=now&&t.endAt>now),happy=recent.filter(r=>r.outcome==='bought'),disappointed=recent.filter(r=>['empty','expensive','closed','unreachable','crowded'].includes(r.outcome)),reasons=visitReasons.map(id=>({id,label:visitReasonText[id],count:recent.filter(r=>r.reason===id).length})).filter(r=>r.count);return {active:active.length,returning:active.filter(t=>t.returning).length,arrivals:d.visitors.totalVisitors,sales:d.visitors.sales,income:d.visitors.income,happy:happy.length,disappointed:disappointed.length,returnGuests:visitorMemories(d,now).filter(r=>r.outcome==='bought').length,reasons,nextWaveAt:d.visitors.nextWaveAt,expected:demand.size,blocker:demand.reason,reviews:recent.slice(-6).reverse()};}

/** Foreign residents pay from their own savings; these reviews never claim capital-tour reputation bonuses. */
export function travellingCustomerFeedback(d:IslandDevelopment,at=Date.now()){return d.visitors.receipts.filter(r=>r.source==='resident'&&(r.store!=='tavern'||r.note!=='After-work supper')&&r.at<=at&&at-r.at<=1800000).slice(-4).reverse().map(r=>({name:r.name,item:residentProduct(r.good)?.name??visitorGoods.find(g=>g.id===r.store)!.name,reason:(r.returning?'Returning customer. ':'')+(r.note??'')+(r.maker?' '+makerText(r.maker)+'.':''),settlement:r.settlement?({considering:'Considering moving here',stayed:'Decided to stay at home',moving:'Travelling here to settle',arrived:'Moved to this kingdom'}[r.settlement]+(r.settlementReason?' · '+r.settlementReason:'')):'',result:r.outcome==='bought'?'Bought for '+r.gold+' gold':r.outcome==='empty'?'Left empty-handed: item sold out':r.outcome==='expensive'?'Left empty-handed: price changed':r.outcome==='closed'?'Shop closed':r.outcome==='unreachable'?'Shop route blocked':'Sale paused: income storage full'}));}
