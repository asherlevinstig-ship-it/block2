import type {IslandDevelopment} from './island-development';
import {visitorGoods,visitorDemand} from './capital-visitors';
import {availableShelfStock} from './retail-stock-model';
import {shopReplenishment} from './shop-replenishment';
import {shopPreference,shopMemoryLifetime} from './shop-loyalty-model';
import {hasIslandBuilding} from './island-planning';
import {tavernOpen} from './tavern-service';
import {visitorMemoryDuration} from './visitor-growth';
export const foodVisitorStores=['kitchen','bakery','tavern'] as const;
const isFood=(store:string)=>foodVisitorStores.includes(store as any);
/** Retained paid checkouts, not projected income, treasury bonuses or local household purchases. */
export function foodVisitorView(d:IslandDevelopment,at:number){
 const shops=visitorGoods.filter(g=>isFood(g.id)&&hasIslandBuilding(d,g.id)&&d.projects.some(p=>p.id===g.id&&p.builtAt<=at)).map(g=>{const plan=shopReplenishment(d,g.id,at),s=d.visitors.shelves[g.id],open=g.id!=='tavern'||tavernOpen(d,at),available=availableShelfStock(d,g.id,at),worker=d.residents.find(w=>w.present&&w.job==='shopkeeper'&&w.shopStore===g.id);return {store:g.id,name:g.id==='kitchen'?'Kitchen':g.id==='bakery'?'Bakery':'Tavern',available:open?available:0,price:s.price,fair:s.price<=g.price,restock:!open?'Evening service':!plan.automatic?'Automatic stock paused':plan.reorder?worker?'Shopkeeper preparing stock':g.id==='bakery'?'Bakers stock surplus loaves':'Needs a Shopkeeper':'Shelves ready'};});
 const receipts=d.visitors.receipts.filter(r=>isFood(r.store)&&r.at<=at&&at-r.at<=1800000&&(r.source==='capital'||r.source==='resident'&&!!r.trip&&r.note!=='After-work supper')),paid=receipts.filter(r=>r.outcome==='bought'&&r.gold>0),regulars=new Map<string,string>();
 for(const c of d.visitors.customers??[])if(isFood(c.store)&&c.lastAt<=at&&at-c.lastAt<shopMemoryLifetime&&c.paidVisits>=2&&shopPreference([c],c.country,c.store,c.lastPrice,at).returning)regulars.set(c.id,c.name);
 for(const m of d.visitors.growth??[])if(m.store&&isFood(m.store)&&m.happy&&(m.shopSuccesses??0)>=2&&m.lastAt<=at&&at-m.lastAt<=visitorMemoryDuration&&!d.population.citizens?.some(c=>c.name===m.name))regulars.set('capital:'+m.name,m.name);
 const demand=visitorDemand(d,at),available=shops.reduce((n,s)=>n+s.available,0),fair=shops.some(s=>s.available>0&&s.fair),returnVisits=paid.filter(r=>r.returning).length;
 const reviews=receipts.slice(-3).reverse().map(r=>({name:r.name,store:r.store,returning:!!r.returning,result:r.outcome==='bought'&&r.gold>0?'Paid '+r.gold+' gold':r.outcome==='empty'?'Sold out':r.outcome==='expensive'?'Over budget':r.outcome==='closed'?'Shop closed':r.outcome==='unreachable'?'Route blocked':r.outcome==='crowded'?'No free seat':'No sale'}));
 return {visible:shops.length>0,shops,available,fair,sales:paid.length,spent:paid.reduce((n,r)=>n+r.gold,0),returnVisits,regulars:regulars.size,names:[...regulars.values()].slice(0,3),reviews,next:!available?'Keep food shelves stocked above resident reserves':!fair?'Lower food prices to attract more shoppers':'Stocked, fairly priced food welcomes shoppers',blocker:demand.reason};
}
