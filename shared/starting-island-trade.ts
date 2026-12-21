import {hallBuilt,islandCottages,islandDevelopment,islandStewardPoint,type IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {adjustMarketStock,marketCapacity,marketGoods,marketReserve,marketStock} from './kingdom-market';
import {constructionSupplyReserve} from './construction-supply';
import {kingdomPopulation} from './kingdom-population';
import {creditKingdomIncome,kingdomGoldRoom} from './resident-economy';
import {recordProsperityTrade} from './kingdom-prosperity-record';
import {readCombatLoot} from './combat-loot';
import {starterTradeGoods,starterTradeInterval,starterTradePayout,type StarterTradeGood,type StarterTradeMode} from './starting-island-trade-model';

type StockOwner={wood:number;gold?:number;combatLoot?:string};
type TradeOwner=StockOwner&{x:number;z:number;health?:number;rideMode?:string;castAt?:number;woodcutTree?:string};

export function noteStarterDelivery(d:IslandDevelopment,good:StarterTradeGood,amount:number,index:number,at:number){
 const local=d.resources&&starterTradeGoods[d.resources.biome];
 if(d.starterTrade||!local||local.good!==good||amount<=0||d.hall.tier>2||
  !hasIslandBuilding(d,local.building)||!d.projects.some(p=>p.id===local.building&&p.builtAt<=at))return false;
 d.starterTrade={delivery:{good,amount,at,resident:islandCottages[index]?.resident??'A resident'}};
 return true;
}

export function starterTradeOffer(h:StockOwner,d:IslandDevelopment){
 const local=d.resources&&starterTradeGoods[d.resources.biome];
 if(!local||d.starterTrade?.delivery.good!==local.good)return;
 const {good,quantity}=local,stock=marketStock(h,d,good);
 const reserve=constructionSupplyReserve(d.steward.enabled?d:{...d,steward:{...d.steward,enabled:true}});
 const floor=good==='wood'?Math.max(10,reserve.wood):good==='stone'?Math.max(6,reserve.stone)
  :good==='vegetables'?Math.max(2,kingdomPopulation(d).foodPerBreak*2):0;
 const protectedStock=Math.max(floor,marketReserve(d,good)),available=Math.max(0,stock-protectedStock);
 const gold=quantity*marketGoods.find(item=>item.id===good)!.npcBudget;
 const mealPrice=marketGoods.find(item=>item.id==='meals')!.npcBudget;
 const firstHousehold=!!d.population.startingCottage?.arrivedAt&&!d.population.startingCottage.meal;
 const foodQuantity=firstHousehold?quantity*Math.max(1,Math.ceil(2/Math.floor(gold/mealPrice))):quantity;
 const meals=Math.floor(gold*(foodQuantity/quantity)/mealPrice);
 const stockBlock=available<quantity?'Need '+(quantity-available)+' more '+local.label+' above your reserve.':'';
 return {...local,stock,protectedStock,available,gold,meals,foodQuantity,stockBlock,
  goldBlock:kingdomGoldRoom(h,d,true)<gold?'Treasury is full.':'',
  foodStockBlock:available<foodQuantity?'Need '+(foodQuantity-available)+' more '+local.label+' above your reserve.':'',
  foodBlock:marketCapacity(h,d,'meals')-d.meals<meals?'Pantry is full.':''};
}

export function starterTradeWork(h:StockOwner,d:IslandDevelopment,at:number){
 const local=d.resources&&starterTradeGoods[d.resources.biome],order=d.starterTrade;
 if(!local||!hasIslandBuilding(d,local.building)||local.job==='stone'&&!d.survey.found.includes('quarry'))return;
 if(!order)return d.hall.tier<=2?{job:local.job,priority:56,reason:'Bring in the first '+local.label+' from your island’s landmark.'}:undefined;
 if(!order.mode||!order.nextAt||at<order.nextAt)return;
 const offer=starterTradeOffer(h,d);
 if(!offer||!(order.mode==='gold'?offer.stockBlock:offer.foodStockBlock)||(order.mode==='gold'?offer.goldBlock:offer.foodBlock))return;
 return {job:local.job,priority:41,reason:'Gather surplus '+local.label+' for your island trade.'};
}

function settleStarterTrade(h:StockOwner,d:IslandDevelopment,mode:StarterTradeMode,at:number){
 const order=d.starterTrade,offer=starterTradeOffer(h,d);
 if(!order||!offer)return 'Wait for your first local delivery.';
 if(!d.economy.startedAt)return 'Wait for the kingdom treasury to open.';
 const block=mode==='gold'?offer.stockBlock||offer.goldBlock:offer.foodStockBlock||offer.foodBlock;
 if(block)return block;
 const received=mode==='gold'?offer.gold:offer.meals;
 if(mode==='gold'){
  if(!creditKingdomIncome(h,d,received,'capital-sale',at,true))return 'Treasury cannot accept the payment.';
  recordProsperityTrade(d,'export',received,at);
 }else adjustMarketStock(h,d,'meals',received);
 const quantity=mode==='food'?offer.foodQuantity:offer.quantity;
 adjustMarketStock(h,d,offer.good,-quantity);
 order.mode=mode;
 order.last={at,mode,quantity,received};
 order.nextAt=at+starterTradeInterval;
 return '';
}

export function starterTradeAction(h:TradeOwner,payload:unknown,at=Date.now()){
 const fail=(message:string)=>({ok:false,message});
 const p=payload as {choice?:unknown};
 const d=islandDevelopment(h),point=islandStewardPoint;
 if(!hallBuilt(d)||Math.hypot(h.x-point.x,h.z-point.z)>3.2||!(h.health&&h.health>0)||
  h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Talk to your Steward on foot.');
 const order=d.starterTrade;
 if(!order)return fail('Wait for your first local delivery.');
 if(p?.choice==='stop'){
  if(!order.mode)return fail('Repeat trade is already off.');
  delete order.mode;delete order.nextAt;
 }else if(p?.choice==='switch-food'){
  if(order.mode!=='gold')return fail('There is no repeat gold trade to switch.');
  order.mode='food';
 }else{
  if(p?.choice!=='gold'&&p?.choice!=='food')return fail('Choose gold or meals.');
  if(order.mode)return fail('Stop your current repeat order before choosing another.');
  if(order.last&&at<order.last.at+starterTradeInterval)return fail('The next capital order opens in '+Math.ceil((order.last.at+starterTradeInterval-at)/60_000)+' min.');
  const block=settleStarterTrade(h,d,p.choice,at);
  if(block)return fail(block);
 }
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 if(!order.mode)return {ok:true,message:'Repeat trade stopped.'};
 if(p?.choice==='switch-food')return {ok:true,message:'The next repeat trade will bring meals when there is surplus.'};
 const receipt=order.last!;
 return {ok:true,message:'Capital trade complete · +'+starterTradePayout(receipt.mode,receipt.received)+'. The Steward will repeat this trade when there is surplus.'};
}

export function advanceStarterTrade(h:StockOwner,d:IslandDevelopment,now:number){
 const order=d.starterTrade;
 if(!d.steward.enabled||!order?.mode||!order.nextAt||now<order.nextAt)return false;
 return !settleStarterTrade(h,d,order.mode,now);
}
