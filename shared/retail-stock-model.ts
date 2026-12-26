import {marketDayStocking,marketDayServing} from './market-day-model';
import {residentProduct,type ShopProductGood} from './shop-products-model';
import type {VisitorStore} from './capital-visitors';
import type {IslandDevelopment} from './island-development';

export type ShopStockHold={id:string;source:string;store:VisitorStore;createdAt:number;expiresAt:number;good?:ShopProductGood;listing?:number};
export type ShopDemandSignal={at:number;store:VisitorStore;kind:'sale'|'missed';quantity:number;good?:ShopProductGood};
export const retailDemandWindow=600000,shopHoldLimit=128;
const stores=['tavern','bakery','blacksmith','tailor','potions','kitchen'],time=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>0;
export function readShopStockHolds(raw:unknown):ShopStockHold[]{const seen=new Set<string>();return (Array.isArray(raw)?raw.slice(-shopHoldLimit):[]).flatMap(r=>{
 if(!r||typeof r.id!=='string'||!r.id||r.id.length>160||seen.has(r.id)||typeof r.source!=='string'||!r.source||r.source.length>160||!stores.includes(r.store)||!time(r.createdAt)||!time(r.expiresAt)||r.expiresAt<=r.createdAt||r.expiresAt-r.createdAt>1800000||r.good!==undefined&&(!residentProduct(r.good)||residentProduct(r.good)!.store!==r.store||!time(r.listing))||r.listing!==undefined&&!r.good)return [];
 seen.add(r.id);return [{id:r.id,source:r.source,store:r.store,createdAt:r.createdAt,expiresAt:r.expiresAt,...(r.good?{good:r.good,listing:r.listing}:{})}];
 });}
export function readShopDemandSignals(raw:unknown):ShopDemandSignal[]{return (Array.isArray(raw)?raw.slice(-128):[]).flatMap(r=>r&&time(r.at)&&stores.includes(r.store)&&['sale','missed'].includes(r.kind)&&Number.isSafeInteger(r.quantity)&&r.quantity>0&&r.quantity<=20&&(!r.good||residentProduct(r.good)?.store===r.store)?[{at:r.at,store:r.store,kind:r.kind,quantity:r.quantity,...(r.good?{good:r.good}:{})}]:[]);}
export function activeShopHolds(d:IslandDevelopment,at:number){return (d.visitors.holds??[]).filter(h=>h.createdAt<=at&&h.expiresAt>at);}
/** Physical shelf goods after customer reservations. Market Day eligibility includes its protected stock. */
export function shelfStockAfterHolds(d:IslandDevelopment,store:VisitorStore,at:number,claim?:string){const shelf=d.visitors.shelves[store];return shelf.stockedAt>at?0:Math.max(0,shelf.stock-activeShopHolds(d,at).filter(h=>!h.good&&h.store===store&&h.id!==claim).length);}
/** A small public-shop buffer; explicit targets, paused/private shops and import budgets retain control. */
export function marketDayTailorGoal(d:IslandDevelopment,at:number,opening=false){const s=d.visitors.shelves.tailor;return !!d.visitors.marketDay&&d.steward.enabled&&d.steward.reinvestShops&&s.target>0&&retailAutomatic(s)&&!d.businesses?.some(b=>b.store==='tailor'&&(b.state==='active'||b.state==='paused'))&&d.projects.some(p=>p.id==='airship-dock'&&p.builtAt>0&&p.builtAt<=at)&&(opening||marketDayStocking(d.visitors.marketDay,at)||marketDayServing(d.visitors.marketDay,at))?4:0;}
export function marketDayPreparationReserve(d:IslandDevelopment,store:VisitorStore,at:number){const e=d.visitors.marketDay?.current,cloaks=store==='tailor'&&(!e||marketDayServing(d.visitors.marketDay,at))?marketDayTailorGoal(d,at):0;return cloaks?Math.min(cloaks,shelfStockAfterHolds(d,store,at)):store!=='tavern'&&e?.phase==='preparing'&&at>=e.plannedAt&&at<e.startsAt?Math.min(2,shelfStockAfterHolds(d,store,at)):0;}
export function availableShelfStock(d:IslandDevelopment,store:VisitorStore,at:number,claim?:string,fairId?:number){const e=d.visitors.marketDay?.current,fair=!!e&&fairId===e.id&&marketDayServing(d.visitors.marketDay,at)&&(e.phase==='open'||e.phase==='closing');const held=claim&&activeShopHolds(d,at).some(h=>h.id===claim&&!h.good&&h.store===store);return Math.max(0,shelfStockAfterHolds(d,store,at,claim)-(held||fair?0:marketDayPreparationReserve(d,store,at)));}
export function availableListingStock(d:IslandDevelopment,item:{id:number;quantity:number;createdAt:number},at:number,claim?:string){return item.createdAt>at?0:Math.max(0,item.quantity-activeShopHolds(d,at).filter(h=>h.listing===item.id&&h.id!==claim).length);}
export function reserveShopStock(d:IslandDevelopment,hold:ShopStockHold,fairId?:number){
 const at=hold.createdAt;d.visitors.holds=(d.visitors.holds??[]).filter(h=>h.expiresAt>at);
 const existing=d.visitors.holds.find(h=>h.id===hold.id);if(existing)return existing.source===hold.source&&existing.store===hold.store&&existing.good===hold.good&&existing.listing===hold.listing;
 const item=hold.good?d.market.listings.find(l=>l.id===hold.listing&&l.good===hold.good):undefined;
 if(d.visitors.holds.length>=shopHoldLimit||(hold.good?!item||availableListingStock(d,item,at)<1:availableShelfStock(d,hold.store,at,undefined,fairId)<1))return false;
 d.visitors.holds.push(hold);return true;
}
export function releaseShopStock(d:IslandDevelopment,id:string){if(d.visitors.holds)d.visitors.holds=d.visitors.holds.filter(h=>h.id!==id);}
export function noteRetailDemand(d:IslandDevelopment,store:VisitorStore,at:number,kind:'sale'|'missed',good?:ShopProductGood,quantity=1){
 if(!time(at)||quantity<1)return;d.visitors.demand=[...(d.visitors.demand??[]).filter(s=>s.at>at-retailDemandWindow),{at,store,kind,quantity:Math.min(20,Math.floor(quantity)),...(good?{good}:{})}].slice(-128);
}
export function retailAutomatic(shelf:{autoTarget?:boolean;targetSetAt:number}){return shelf.autoTarget??shelf.targetSetAt===0;}
export function retailDemandTarget(d:IslandDevelopment,store:VisitorStore,at:number){
 const s=d.visitors.shelves[store];if(!s.target||!retailAutomatic(s))return s.target;
 const recent=(d.visitors.demand??[]).filter(v=>v.store===store&&!v.good&&v.at<=at&&v.at>at-retailDemandWindow).reduce((n,v)=>n+v.quantity,0),held=activeShopHolds(d,at).filter(h=>h.store===store&&!h.good).length;
 return Math.min(20,Math.max(s.target,marketDayStocking(d.visitors.marketDay,at)?6:0,2+recent+held));
}
export function productDemandTarget(d:IslandDevelopment,good:string,at:number,base:number){
 const recent=(d.visitors.demand??[]).filter(v=>v.good===good&&v.at<=at&&v.at>at-retailDemandWindow).reduce((n,v)=>n+v.quantity,0),held=activeShopHolds(d,at).filter(h=>h.good===good).length;
 return Math.min(Math.max(base,8),Math.max(base,2+recent+held));
}
export const localShopClaim=(id:string,startedAt:number)=>'local:'+id+':'+startedAt;
export const householdShopClaim=(id:number,startedAt:number)=>'household:'+id+':'+startedAt;
export const capitalShopClaim=(id:number,startedAt:number)=>'capital:'+id+':'+startedAt;
export const captainShopClaim=(id:number,startedAt:number)=>'captain:'+id+':'+startedAt;

export const capitalTailorClaim=(id:number,startedAt:number)=>'capital-tailor:'+id+':'+startedAt;
