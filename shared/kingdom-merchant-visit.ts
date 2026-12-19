import {recordHospitality,recordTailorCash} from './hospitality-finance';
import {tavernOpen} from './tavern-service';
import {recordProsperityTrade} from './kingdom-prosperity-record';
import {availableShelfStock,reserveShopStock,releaseShopStock,captainShopClaim,noteRetailDemand} from './retail-stock-model';
import type {IslandDevelopment} from './island-development';
import type {MerchantRoute} from './kingdom-merchant-route';
import {visitorGoods,visitorShopPoint} from './capital-visitors';
import {dockPoint} from './kingdom-dock-activity';
import {residentPath} from './resident-navigation';
import {residentStreetReachable} from './resident-street-routes';
import {businessCanSell,businessSale} from './resident-business-model';
import {recordTradeProof} from './kingdom-trade-reputation';
import {merchantTemperament,type MerchantCaptain,type MerchantVisit} from './kingdom-merchant-visit-model';
/** Personal NPC starting cash, initialized once and never replenished per arrival. */
export function startMerchantVisit(d:IslandDevelopment,r:MerchantRoute,at:number){
 const c=r.captain??={purse:24,hunger:40,goods:{},welcome:0};c.hunger=Math.max(0,c.hunger-15);delete c.visit;
 const dock=dockPoint(d);if(!dock||c.purse<1)return;
 const p=merchantTemperament(r.name),offers=visitorGoods.flatMap(g=>{if((g.id==='kitchen'||g.id==='bakery'||g.id==='tavern')?c.hunger>=70:!!c.goods[g.id])return [];const shop=visitorShopPoint(d,g.id);if(!shop||!residentStreetReachable(d,dock,shop)||!residentStreetReachable(d,shop,dock))return [];const shelf=d.visitors.shelves[g.id];if(g.id==='tavern'&&!tavernOpen(d,at)||!availableShelfStock(d,g.id,at))return [];const budget=Math.min(c.purse,Math.floor(g.price*p.priceFactor)),score=((g.id==='kitchen'||g.id==='bakery'||g.id==='tavern')&&c.hunger<50?30:0)+(g.id===p.favourite?12:0)+(shelf.stock>0&&shelf.stockedAt<=at?20:0)+(shelf.price<=budget?20:0)-shelf.price/g.price*4;return [{g,shop,budget,score}];}).sort((a,b)=>b.score-a.score||a.g.id.localeCompare(b.g.id));
 const best=offers[0];if(!best)return;
 const path=residentPath(d,dock,best.shop),length=path.slice(1).reduce((n,q,i)=>n+Math.hypot(q.x-path[i].x,q.z-path[i].z),0),walk=Math.max(6000,Math.ceil(length/1.8*1000));if(walk>100000)return;
 c.visit={id:r.successfulVisits,startedAt:at,walkAt:at+6000,buyAt:at+6000+walk+8000,returnAt:at+6000+walk+11000,endAt:at+12000+walk*2+11000,dock:{...dock},shop:{...best.shop},store:best.g.id,priceLimit:best.budget,budget:best.budget,outcome:'pending',paid:0,reason:p.kind+' captain · '+(best.g.id==='kitchen'||best.g.id==='bakery'||best.g.id==='tavern'?'Hungry after the journey':'Needs '+best.g.name.toLowerCase())};
 if(!reserveShopStock(d,{id:captainShopClaim(c.visit.id,c.visit.startedAt),source:'captain',store:c.visit.store,createdAt:at,expiresAt:c.visit.endAt})){delete c.visit;return;}return c.visit;
}
/** One durable purchase, resolved against current stock, prices and a reachable return route. */
export function advanceMerchantVisit(d:IslandDevelopment,at:number){
 const r=d.merchantRoute,c=r?.captain,v=c?.visit;if(!r||!c||!v||v.outcome!=='pending'||at<v.buyAt)return false;
 const g=visitorGoods.find(g=>g.id===v.store)!,shop=visitorShopPoint(d,v.store),dock=dockPoint(d),shelf=d.visitors.shelves[v.store];let outcome:MerchantVisit['outcome']='bought';
 if(!shop||!d.projects.some(p=>p.id===v.store&&p.builtAt>0&&p.builtAt<=at))outcome='closed';
 else if(!dock||Math.hypot(shop.x-v.shop.x,shop.z-v.shop.z)>2||Math.hypot(dock.x-v.dock.x,dock.z-v.dock.z)>2||!residentStreetReachable(d,v.dock,shop)||!residentStreetReachable(d,shop,v.dock))outcome='unreachable';
 else if(!availableShelfStock(d,v.store,at,captainShopClaim(v.id,v.startedAt)))outcome='empty';
 else if(shelf.price>v.priceLimit||shelf.price>c.purse)outcome='expensive';
 else if(d.economy.treasury+shelf.price>4294967295||!businessCanSell(d,v.store,shelf.price))outcome='full';
 if(outcome==='bought'){recordProsperityTrade(d,'export',shelf.price,at);c.purse-=shelf.price;v.paid=shelf.price;const income=businessSale(d,v.store,shelf.price,at);d.economy.treasury+=income;if(v.store==='tailor')recordTailorCash(d,at,income,0);if(v.store==='bakery')recordHospitality(d,at,{bakerySales:v.paid,credited:income});shelf.stock--;d.economy.localSales++;d.economy.ledger.push({at,kind:'merchant-retail-sale',amount:income,store:v.store,payer:r.name});d.economy.ledger=d.economy.ledger.slice(-96);recordTradeProof(d,v.store,1,at);if(v.store==='kitchen'||v.store==='bakery'||v.store==='tavern')c.hunger=Math.min(100,c.hunger+55);else c.goods[v.store]=1;c.welcome=Math.min(3,c.welcome+1);}
 else if(outcome!=='full')c.welcome=Math.max(-3,c.welcome-1);
 v.outcome=outcome;releaseShopStock(d,captainShopClaim(v.id,v.startedAt));if(outcome==='empty')noteRetailDemand(d,v.store,at,'missed');
 // A late/offline resolution must leave real time for the return walk and boarding.
 const delay=Math.max(0,at-v.buyAt);v.returnAt+=delay;v.endAt+=delay;
 if(r.returning){const shift=Math.max(0,v.endAt-r.returning.departAt);r.returning.departAt+=shift;r.returning.arriveAt+=shift;r.nextVisitAt=Math.max(r.returning.arriveAt+30000,r.nextVisitAt+shift+(outcome==='bought'?-30000:outcome==='full'?0:120000));}
 return true;
}
export function merchantVisitStatus(c:MerchantCaptain|undefined,at:number){const v=c?.visit;if(!v)return '';const phase=at<v.walkAt?'Disembarking':v.outcome==='pending'&&at>=v.buyAt?'Browsing · Waiting for purchase confirmation':at<v.buyAt-8000?'Walking to shop':at<v.returnAt?'Browsing':at<v.endAt-6000?'Returning to ship':at<v.endAt?'Boarding':'Back aboard';return phase+' · '+v.reason+(v.outcome==='pending'?'':v.outcome==='bought'?' · Bought '+visitorGoods.find(g=>g.id===v.store)!.name+' for '+v.paid+' gold':' · Left without buying: '+v.outcome);}
