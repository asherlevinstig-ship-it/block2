import {supplierVisitorInterest} from './supplier-visitors';
import {shopCustomerView} from './shop-loyalty-model';
import {availableShelfStock,availableListingStock} from './retail-stock-model';
import {residentProduct,type ShopProductGood} from './shop-products-model';
import type {MakerMark} from './resident-craft-model';
import type {IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {visitorGoods,type VisitorStore} from './capital-visitors';
import {tradeDiscipline,tradeRank,tradeReliability} from './kingdom-trade-reputation';
export const shoppingKits=['travelTools','masterworkKits','temperedKits'] as const;
export type ShoppingKit=typeof shoppingKits[number];
export type ResidentShopOffer={maker?:MakerMark;store:Exclude<VisitorStore,'bakery'|'tavern'>;price:number;quality:number;name:string;good?:ShopProductGood;listing?:number};
export const kitQuality=(good:ShopProductGood)=>residentProduct(good)?.quality??1;
export function residentShopOffers(d:IslandDevelopment,at:number):ResidentShopOffer[]{const offers:ResidentShopOffer[]=[];for(const g of visitorGoods){if(g.id==='bakery'||g.id==='tavern')continue;const s=d.visitors.shelves[g.id];if(hasIslandBuilding(d,g.id)&&d.projects.some(p=>p.id===g.id&&p.builtAt<=at)&&availableShelfStock(d,g.id,at)>0)offers.push({store:g.id,price:s.price,quality:1,name:g.name});}for(const l of d.market.listings){const product=residentProduct(l.good);if(!product||l.createdAt>at||availableListingStock(d,l,at)<1||l.price>100||!hasIslandBuilding(d,product.store)||!d.projects.some(p=>p.id===product.store&&p.builtAt<=at))continue;offers.push({store:product.store,price:l.price,quality:product.quality,name:product.name,good:product.id,listing:l.id,...(l.maker?{maker:l.maker}:{})});}return offers;}
/** Actual checkout and paid trade evidence influence this small, bounded preference. Stock and affordability are prerequisites. */
export function shopperReputation(d:IslandDevelopment,store:VisitorStore,at:number){const discipline=tradeDiscipline(store),t=discipline&&d.tradeReputation?.tracks[discipline];const service=shopCustomerView(d.visitors.customers,store,at),proofs=service.paid+service.failed,bonus=proofs>=3?service.reputation:0;return supplierVisitorInterest(d,store,at)+(t&&t.proofs>=5&&t.lastWindow<=Math.floor(at/300000)?tradeRank(t.xp).tier*tradeReliability(d,at)/100:0)+bonus;}
export function shoppingValue(offer:ResidentShopOffer,ambition:number){return offer.quality*(24+ambition*.08)-offer.price;}
export function shoppingReason(o:ResidentShopOffer,local:ResidentShopOffer|undefined,reputation:number){if(o.quality>(local?.quality??1))return 'I travelled for your '+(o.good==='temperedKits'?'Master Forge tools':o.name.toLowerCase())+(o.store==='potions'?'. Reliable remedies are worth the journey.':'. Better equipment is worth the journey.');if(local&&o.price<local.price)return 'I travelled for a better price on '+o.name.toLowerCase()+'.';if(reputation>0)return 'Your regular service drew me here for '+o.name.toLowerCase()+'.';return 'You stock '+o.name.toLowerCase()+' that I cannot buy at home.';}
