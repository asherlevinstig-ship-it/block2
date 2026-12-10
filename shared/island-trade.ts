import {townUpgradeComplete} from './town-upgrades-model';
import {constructionSupplyReserve} from './construction-supply';
import {tradePortReady,recordTradePortShipment} from './trade-port';
import {recordTradeProof} from './kingdom-trade-reputation';
import {advanceFounding} from './kingdom-founding-model';
import {merchantStanding} from './kingdom-standing';
import {enterpriseReserve} from './kingdom-enterprise';
import {enterpriseActive} from './kingdom-enterprise-model';
import {kingdomGoldRoom,creditKingdomIncome} from './resident-economy';
import {islandDevelopment,type IslandDevelopment} from './island-development';
import {islandProjectEntrance,projectComplete,hasIslandBuilding} from './island-planning';
import {personalIslandRegion} from './personal-island';
import {readCombatLoot} from './combat-loot';
export const tradeGoods=[{id:'wood',name:'Timber',price:1,reserve:60},{id:'stone',name:'Stone',price:1,reserve:30},{id:'herbs',name:'Healing herbs',price:2,reserve:10},{id:'vegetables',name:'Vegetables',price:2,reserve:12},{id:'potions',name:'Healing Potions',price:6,reserve:5}] as const;
export type TradeGood=typeof tradeGoods[number]['id'];
export const merchantPeriod=300000,merchantArrival=20000,merchantStay=90000,merchantDeparture=20000;
export type TradeState={auto:boolean;cursor:number;reserves:Record<TradeGood,number>;last?:{at:number;gold:number;lines:Partial<Record<TradeGood,number>>}};
const count=(v:unknown,max=4294967295)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function readTrade(raw:unknown):TradeState{const r=raw as any;return {auto:r?.auto===true,cursor:typeof r?.cursor==='number'&&Number.isFinite(r.cursor)?Math.max(-1,Math.floor(r.cursor)):-1,reserves:Object.fromEntries(tradeGoods.map(g=>[g.id,typeof r?.reserves?.[g.id]==='number'?count(r.reserves[g.id]):g.reserve])) as Record<TradeGood,number>,...(r?.last&&count(r.last.at)>0?{last:{at:count(r.last.at,Number.MAX_SAFE_INTEGER),gold:count(r.last.gold),lines:Object.fromEntries(tradeGoods.filter(g=>count(r.last.lines?.[g.id])>0).map(g=>[g.id,count(r.last.lines[g.id])]))}}:{})};}
export function merchantVisit(d:IslandDevelopment,now=Date.now()){
 const dock=d.projects.find(p=>p.id==='airship-dock'&&projectComplete(p));if(!dock)return;
 const elapsed=Math.max(0,now-dock.builtAt),index=Math.floor(elapsed/merchantPeriod),phase=elapsed%merchantPeriod;
 const status=phase<merchantArrival?'arriving':phase<merchantArrival+merchantStay?'docked':phase<merchantArrival+merchantStay+merchantDeparture?'departing':'away';
 return {dock,index,phase,status,available:status==='docked',remaining:status==='docked'?merchantArrival+merchantStay-phase:status==='arriving'?merchantArrival-phase:merchantPeriod-phase+merchantArrival};
}
export function nearTradeDock(h:{x:number;z:number;combatLoot?:string}){if(!personalIslandRegion(h.x,h.z))return false;const v=merchantVisit(islandDevelopment(h));if(!v)return false;const p=islandProjectEntrance(v.dock);return Math.hypot(h.x-p.x,h.z-p.z)<=6;}
export function surplusQuote(h:{wood:number;gold?:number},d:IslandDevelopment,treasury=false,at=Infinity,automatic=false){const reserved=automatic?constructionSupplyReserve(d):{wood:0,stone:0};const bonus=1+merchantPriceBonus(d)/100;let gold=0,space=kingdomGoldRoom(h,d,treasury);const lines:Partial<Record<TradeGood,number>>={};for(const g of tradeGoods){const stock=g.id==='wood'?h.wood:d[g.id],amount=Math.min(Math.max(0,stock-Math.max(g.id==='wood'?reserved.wood:g.id==='stone'?reserved.stone:0,d.trade.reserves[g.id],at>=(d.steward.enterprise?.startedAt??0)?enterpriseReserve(d,g.id):0)),Math.floor(space/(g.price*bonus)));if(amount){lines[g.id]=amount;const earned=Math.floor(amount*g.price*bonus);gold+=earned;space-=earned;}}return {gold,lines};}
function sell(h:{wood:number;gold?:number},d:IslandDevelopment,at:number,automatic=false){if(typeof h.gold!=='number'||!Number.isFinite(h.gold))return 0;const toTreasury=automatic&&enterpriseActive(d)&&at>=(d.steward.enterprise?.startedAt??0),q=surplusQuote(h,d,toTreasury,at,automatic);if(!q.gold)return 0;for(const g of tradeGoods){const n=q.lines[g.id]??0;if(g.id==='wood')h.wood-=n;else d[g.id]-=n;}creditKingdomIncome(h,d,q.gold,'merchant-sale',at,toTreasury);d.trade.last={...q,at};recordTradePortShipment(d,at);for(const g of tradeGoods)if(q.lines[g.id])recordTradeProof(d,g.id,q.lines[g.id]!,at);return q.gold;}
/** One automatic transaction per visit. The saved cursor also covers missed/offline visits. */
export function advanceMerchant(h:{wood:number;gold?:number},d:IslandDevelopment,now:number){const v=merchantVisit(d,now);if(!v||(!d.trade.auto&&!enterpriseActive(d))||typeof h.gold!=='number')return false;if(!d.trade.auto&&now<(d.steward.enterprise?.startedAt??Infinity))return false;const eligible=Math.floor((now-v.dock.builtAt-merchantArrival)/merchantPeriod);if(eligible<0||eligible<=d.trade.cursor)return false;d.trade.cursor=eligible;sell(h,d,Math.max(enterpriseActive(d)?d.steward.enterprise?.startedAt??0:0,v.dock.builtAt+eligible*merchantPeriod+merchantArrival),true);return true;}
export function islandTradeAction(h:{x:number;z:number;wood:number;gold:number;health:number;rideMode:string;castAt:number;woodcutTree:string;combatLoot?:string},payload:unknown,now=Date.now()){
 const p=payload as {action?:unknown;auto?:unknown;reserves?:unknown},fail=(message:string)=>({ok:false as const,message});if(!nearTradeDock(h))return fail('Visit your completed Airship Dock to manage merchant trading.');if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Finish your activity and trade on foot.');const d=islandDevelopment(h),v=merchantVisit(d,now)!;
 let message='';if(p?.action==='trade-settings'){const r=p.reserves as Record<string,unknown>;if(typeof p.auto!=='boolean'||!r||tradeGoods.some(g=>typeof r[g.id]!=='number'||!Number.isInteger(r[g.id])||(r[g.id] as number)<0||(r[g.id] as number)>4294967295))return fail('Enter a whole reserve of 0 or more for every supply.');if(p.auto&&!d.trade.auto)d.trade.cursor=v.available||v.status==='arriving'?v.index-1:v.index;d.trade.auto=p.auto;for(const g of tradeGoods)d.trade.reserves[g.id]=r[g.id] as number;if(v.available&&d.trade.auto)advanceMerchant(h,d,now);message=d.trade.auto?'Reserves saved · Automatically sell surplus once per merchant visit.':'Reserves saved · Automatic selling is off.';}
 else if(p?.action==='trade-sell'){if(!v.available)return fail('The merchant is not docked. You can save your reserves while waiting.');const earned=sell(h,d,now);if(!earned)return fail(kingdomGoldRoom(h,d)<=0?'Your selected gold destination is full.':'No surplus to sell above your saved reserves.');message='Surplus sold · +'+earned+' gold'+(d.economy.startedAt&&d.economy.routeIncome?' to the kingdom treasury':'')+'. Your saved reserves were kept.';}
 else return fail('Choose a merchant action.');advanceFounding(d);const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message};
}

export const merchantPriceBonus=(d:IslandDevelopment)=>(hasIslandBuilding(d,'trading-house')?(townUpgradeComplete(d,'trading-house')?40:25):0)+(tradePortReady(d)?10:0)+merchantStanding(d).bonus;
