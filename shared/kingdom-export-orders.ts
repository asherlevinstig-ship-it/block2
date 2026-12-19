import {exportRequiredTier,exportOrderUnlocked,tradeOrderStanding} from './kingdom-order-reputation';
import {availableListingStock} from './retail-stock-model';
import {localSpecialistJob} from './kingdom-specialities';
import {enterpriseActive} from './kingdom-enterprise-model';
import {enterpriseRecipe} from './kingdom-enterprise';
import {exportGoods,type ExportGood} from './kingdom-export-orders-model';
import {prepareContract,type ContractParty} from './kingdom-contracts';
import {publicSupplyRequests} from './kingdom-supply-requests';
import {islandDevelopment,type IslandDevelopment,type ResidentJob} from './island-development';
import {readCombatLoot} from './combat-loot';
import {marketStock,marketReserve,marketGoods,nearMarketBoard} from './kingdom-market';
import {hasIslandBuilding} from './island-planning';
import {constructionSupplyReserve} from './construction-supply';
import {mealCapacity,vegetableCapacity} from './island-food';
import {discoveredDeposit} from './island-deposits';
export type ExportOpportunity={buyer:string;name:string;good:ExportGood;quantity:number;price:number;gold:number;reason:string;requestId?:number;expiresAt?:number;unlocked?:boolean;requiredDeliveries?:number};
export function exportOrderCatalog(parties:{id:string;owner:string;name:string;wood:number;combatLoot:string}[],own:string,search='',good='',at=Date.now()){
 const query=search.toLowerCase().slice(0,60),supplier=parties.find(p=>p.id===own),standing=tradeOrderStanding(islandDevelopment(supplier??{}));const rows=parties.filter(p=>p.id!==own).flatMap(p=>publicSupplyRequests(p,islandDevelopment(p),at).filter(r=>exportGoods.includes(r.good as ExportGood)&&(!good||r.good===good)&&(!query||(p.name+' '+r.name).toLowerCase().includes(query))).map(r=>({buyer:p.id,name:p.name,good:r.good as ExportGood,quantity:r.quantity,price:r.unitPrice,gold:r.maxGold,reason:r.reason,...(r.requestId?{requestId:r.requestId,expiresAt:r.expiresAt}:{}),unlocked:standing.tier>=exportRequiredTier(r.good as ExportGood),requiredDeliveries:exportRequiredTier(r.good as ExportGood)===2?8:exportRequiredTier(r.good as ExportGood)===1?3:0}))).sort((a,b)=>Number(b.unlocked)-Number(a.unlocked)||b.gold-a.gold||a.buyer.localeCompare(b.buyer)||a.good.localeCompare(b.good));const unlocked=rows.filter(r=>r.unlocked),locked=rows.filter(r=>!r.unlocked);return locked.length&&unlocked.length>8?[...unlocked.slice(0,12-Math.min(4,locked.length)),...locked.slice(0,4)]:rows.slice(0,12);
}
export function exportReserve(d:IslandDevelopment,good:ExportGood){const construction=constructionSupplyReserve(d);return Math.max(marketReserve(d,good),good==='wood'?construction.wood:good==='stone'?construction.stone:0);}
export function exportRemaining(d:IslandDevelopment){const o=d.market.exportOrder;return o?.active?Math.max(0,o.quantity-o.shipped):0;}
export function exportOrderJob(d:IslandDevelopment,good:ExportGood):ResidentJob|undefined{const native=localSpecialistJob(d.resources,good);if(['heartwood','ironOre','medicinal','grain','sunGlass'].includes(good))return native&&(native==='wood'||!!discoveredDeposit(d,native))?native:undefined;if(['travelTools','temperedKits'].includes(good)){const recipe=enterpriseRecipe(d);return enterpriseActive(d)&&recipe?.id===good&&hasIslandBuilding(d,recipe.building)?'smith':undefined;}return good==='wood'?'wood':good==='stone'&&(!d.resources||discoveredDeposit(d,'stone'))?'stone':good==='vegetables'&&(hasIslandBuilding(d,'vegetable-patch')||discoveredDeposit(d,'farmer'))?'farmer':good==='meals'&&hasIslandBuilding(d,'kitchen')?'cook':good==='herbs'&&(hasIslandBuilding(d,'herb-garden')||discoveredDeposit(d,'gardener'))?'gardener':good==='potions'&&hasIslandBuilding(d,'potions')?'alchemist':undefined;}
export function exportProductionNeed(h:{wood:number;combatLoot?:string},d:IslandDevelopment){const o=d.market.exportOrder,remaining=exportRemaining(d);if(!o||!remaining||!d.steward.enabled)return;const target=exportReserve(d,o.good)+remaining;if(marketStock(h,d,o.good)>=target)return;return {good:o.good,target,job:exportOrderJob(d,o.good),name:marketGoods.find(g=>g.id===o.good)!.name};}
export function chooseExportOrder(h:{wood:number;x:number;z:number;health:number;rideMode:string;combatLoot?:string},p:any,target:ContractParty|undefined,at:number){
 const d=islandDevelopment(h),fail=(message:string)=>({ok:false,message});if(!nearMarketBoard(h,d)||h.health<=0||h.rideMode!=='off')return fail('Visit your Market Board on foot to choose an order.');
 if(p.action==='export-cancel'){if(!d.market.exportOrder)return fail('No selected order.');d.market.exportOrder.active=false;}
 else{if(!target||!exportGoods.includes(p.good)||!d.steward.enabled||!hasIslandBuilding(d,'airship-dock'))return fail('Enable your Steward and complete an Airship Dock first.');if(!exportOrderUnlocked(d,p.good))return fail('Complete '+(exportRequiredTier(p.good)===2?8:3)+' confirmed delivery rounds in one trade speciality to unlock this order.');const previous=d.market.exportOrder;if(previous&&(previous.active&&previous.delivered<previous.quantity||previous.shipped>previous.delivered))return fail('Finish or cancel your current order. Sent cargo must arrive before choosing another.');const buyer=islandDevelopment(target.hero),request=publicSupplyRequests(target.hero,buyer,at).find(r=>r.good===p.good);if(!request||request.unitPrice!==p.price||request.quantity!==p.quantity||p.good==='leather'&&request.requestId!==p.requestId)return fail('That request changed. Refresh kingdom orders.');const capacity=p.good==='meals'?mealCapacity(d):p.good==='vegetables'?vegetableCapacity(d):p.good==='herbs'?30:4294967295;if(capacity<=exportReserve(d,p.good))return fail('Increase storage or lower your saved trade reserve before exporting these goods.');if(p.good==='leather'&&marketStock(h,d,'leather')-exportReserve(d,'leather')<request.quantity)return fail('Bring enough unprotected leather above your shop reserve.');
 if(!exportOrderJob(d,p.good)&&marketStock(h,d,p.good)-exportReserve(d,p.good)+d.market.listings.filter(l=>!l.business&&l.good===p.good).reduce((n,l)=>n+availableListingStock(d,l,at),0)<p.quantity)return fail('Build or discover the workplace for these goods first.');d.market.exportOrder={id:at,buyer:target.id,name:buyer.visitorAccess.name==='Island Kingdom'?(target.hero.name??'Neighbour')+' Kingdom':buyer.visitorAccess.name,good:p.good,quantity:request.quantity,price:request.unitPrice,shipped:0,delivered:0,gold:0,active:true,startedAt:at,deliveredAt:0};d.steward.nextAt=at;}
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:p.action==='export-cancel'?'New shipments stopped. Cargo already paid for will still arrive.':'Order selected. Your Steward will prepare surplus and arrange shipping.'};
}


/** Both draft kingdoms are committed together by the room, after rechecking the quote. */
export function fillTailorRequest<T extends ContractParty['hero']&{x:number;z:number;health:number;rideMode:string}>(
 supplier:ContractParty&{hero:T},buyer:ContractParty,payload:unknown,at:number
){
 const p=payload as {buyer?:unknown;good?:unknown;action?:unknown;requestId?:unknown};
 if(p?.action!=='export-select'||p.good!=='leather'||p.buyer!==buyer.id||
  typeof p.requestId!=='number'||supplier.key===buyer.key||supplier.id===buyer.id)
  return {ok:false as const,message:'Choose another kingdom’s current leather order.'};
 const sellerDraft={...supplier,hero:{...supplier.hero}},buyerDraft={...buyer,hero:{...buyer.hero}};
 const selected=chooseExportOrder(sellerDraft.hero,p,buyerDraft,at);
 if(!selected.ok)return {ok:false as const,message:selected.message};
 const result=prepareContract(buyerDraft,[sellerDraft],at,{requestId:p.requestId});
 if(result.seller?.key!==supplier.key)return {ok:false as const,message:'The request changed or no longer fits the buyer’s budget.'};
 const cargo=islandDevelopment(buyerDraft.hero).steward.contracts?.cargo;
 if(!cargo||cargo.good!=='leather')return {ok:false as const,message:'The order is no longer available.'};
 return {ok:true as const,buyer:buyerDraft,supplier:sellerDraft,message:'Airship booked · '+cargo.quantity+' leather sold for '+cargo.gold+' gold.'};
}
