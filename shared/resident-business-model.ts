import type {VisitorStore} from './capital-visitors';
import {readBusinessTrading,noteBusinessFlow,type BusinessTrading} from './business-trading-model';
import {noteHouseholdBudget} from './household-budget-model';
import {noteRetailDemand} from './retail-stock-model';
import {residentProduct} from './shop-products-model';
import {readBusinessExpansion,type BusinessExpansion} from './business-expansion-model';
import {recordSpecialitySale} from './kingdom-craft-specialities-model';
import type {IslandDevelopment,ResidentWork} from './island-development';
export const businessStores=['blacksmith','tailor','potions','kitchen'] as const;
export const businessNames={blacksmith:'Blacksmith',tailor:'Tailor Store',potions:'Potion Shop',kitchen:'Kitchen'};
export type BusinessStore=typeof businessStores[number];
export type ResidentBusiness={trading?:BusinessTrading;expansion?:BusinessExpansion;specialist?:'boutique'|'apothecary';store:BusinessStore;owner:string;ownerName:string;state:'proposed'|'active'|'paused'|'declined'|'closed';at:number;reviewAt:number;reason:string;capital:number;ownedStock:number;sales:number;gross:number;tax:number;dividends:number};
export const businessInvestment=30,businessFloat=20,businessTaxPercent=20,businessCapitalLimit=1000000000;
export const businessWholesale:Record<BusinessStore,number>={blacksmith:8,tailor:6,potions:6,kitchen:3};
const n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function readResidentBusinesses(raw:unknown):ResidentBusiness[]|undefined{if(!Array.isArray(raw))return;const seen=new Set<string>();return raw.slice(0,4).flatMap((b:any)=>{if(!businessStores.includes(b?.store)||seen.has(b.store)||typeof b.owner!=='string'||!b.owner||b.owner.length>160||!['proposed','active','paused','declined','closed'].includes(b.state)||!n(b.at))return [];seen.add(b.store);return [{...(readBusinessTrading(b.trading)?{trading:readBusinessTrading(b.trading)}:{}),...((b.store==='tailor'&&b.specialist==='boutique'||b.store==='potions'&&b.specialist==='apothecary')&&readBusinessExpansion(b.expansion)?{expansion:readBusinessExpansion(b.expansion)}:{}),...(b.specialist==='boutique'&&b.store==='tailor'||b.specialist==='apothecary'&&b.store==='potions'?{specialist:b.specialist}:{}),store:b.store,owner:b.owner,ownerName:typeof b.ownerName==='string'?b.ownerName.slice(0,30):'Resident',state:b.state==='closed'&&(n(b.capital)>0||n(b.ownedStock)>0||n(b.expansion?.escrow)>0)?'paused':b.state,at:n(b.at),reviewAt:n(b.reviewAt),reason:typeof b.reason==='string'?b.reason.slice(0,180):'',capital:n(b.capital,businessCapitalLimit),ownedStock:n(b.ownedStock,999),sales:n(b.sales,1000000000),gross:n(b.gross,1000000000),tax:n(b.tax,1000000000),dividends:n(b.dividends,1000000000)}];});}
export function businessForStore(d:Pick<IslandDevelopment,'businesses'>,store:string){return d.businesses?.find(b=>b.store===store&&(b.state==='active'||b.state==='paused'));}
export function businessOperator(d:Pick<IslandDevelopment,'businesses'>,w:Pick<ResidentWork,'citizen'|'job'|'shopStore'>){return w.citizen&&w.job==='shopkeeper'&&d.businesses?.some(b=>b.owner===w.citizen!.uid&&b.store===w.shopStore&&(b.state==='active'||b.state==='paused'));}
export function businessOwnerIndex(d:IslandDevelopment,b:ResidentBusiness){return d.residents.findIndex((w,i)=>w.citizen?.uid===b.owner&&w.present&&d.cottages[i].builtAt>0&&d.cottages[i].wood>=20);}
export function businessOwnedSale(d:IslandDevelopment,store:VisitorStore){const b=businessForStore(d,store);return b&&b.ownedStock>0&&d.visitors.shelves[store].stock<=b.ownedStock?b:undefined;}
export function businessCanSell(d:IslandDevelopment,store:VisitorStore,price:number){const b=businessOwnedSale(d,store);return !b||b.capital+price-Math.ceil(price*businessTaxPercent/100)<=businessCapitalLimit;}
/** Called before shelf decrement. Municipal goods sell first, so existing public stock never becomes private profit. */
export function businessSale(d:IslandDevelopment,store:VisitorStore,price:number,at:number){
 const b=businessOwnedSale(d,store);if(!b){if(price>0){recordSpecialitySale(d,store,at);noteRetailDemand(d,store,at,'sale');}return price;}
 b.ownedStock--;const income=businessRevenue(d,b,price,at);if(price>0)noteRetailDemand(d,store,at,'sale');return income;
}
export function businessRevenue(d:IslandDevelopment,b:ResidentBusiness,price:number,at:number){const tax=Math.ceil(price*businessTaxPercent/100),share=price-tax;if(b.capital+share>businessCapitalLimit)throw Error('Business account is full');
 noteBusinessFlow(b,at,'receipts',share,tax);b.capital+=share;b.sales=Math.min(1000000000,b.sales+1);b.gross=Math.min(1000000000,b.gross+price);b.tax=Math.min(1000000000,b.tax+tax);
 const i=businessOwnerIndex(d,b);if(i>=0){const w=d.residents[i],payment=Math.min(Math.max(0,b.capital-(b.expansion&&['building','complete'].includes(b.expansion.state)?80:b.trading?.mode==='growing'?businessFloat+Math.floor((w.personality?.caution??50)/5):businessFloat)),Math.max(0,1000000-w.savings));w.savings+=payment;if(payment>0)noteHouseholdBudget(d,at,'income',payment);if(payment>0){if(w.furnishing&&(!w.furnishing.trip||w.furnishing.trip.endAt<=at))d.residents[i].furnishing!.nextAt=Math.min(w.furnishing.nextAt||at+30000,at+30000);d.homeInvestmentNextAt=Math.min(d.homeInvestmentNextAt??at+30000,at+30000);}b.capital-=payment;b.dividends=Math.min(1000000000,b.dividends+payment);}
 if(price>0)recordSpecialitySale(d,b.store,at);return tax;
}

export function businessListingCanSell(d:IslandDevelopment,item:{business?:string},price:number){if(!item.business)return true;const b=d.businesses?.find(b=>b.owner===item.business&&b.expansion?.state==='complete');return !!b&&b.capital+price-Math.ceil(price*.2)<=businessCapitalLimit;}
export function businessListingRevenue(d:IslandDevelopment,item:{business?:string;good?:string;price?:number},price:number,at:number){const product=residentProduct(item.good);const record=()=>{if(product&&price>0)noteRetailDemand(d,product.store,at,'sale',product.id,Math.max(1,Math.floor(price/(item.price??price))));};if(!item.business){record();return price;}const b=d.businesses?.find(b=>b.owner===item.business&&b.expansion?.state==='complete');if(!b||!businessListingCanSell(d,item,price))throw Error('Private business account unavailable');const income=businessRevenue(d,b,price,at);record();return income;}
