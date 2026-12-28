import {dungeonAdvert} from './dungeon-adverts';
import {islandProjectEntrance} from './island-planning';
import {marketBoardPoint} from './kingdom-market';
import type {ShoppingGoal} from './kingdom-shopping';
import {publicCraftSpeciality,type PublicCraftSpeciality} from './kingdom-craft-specialities';
import {craftInfo} from './kingdom-craft-specialities-model';
import {publicKingdomPersonality,type KingdomTrait} from './kingdom-personality';
import {tavernOpen} from './tavern-service';
import {isSatelliteView,type WorldKingdom} from './kingdom-atlas';
import {islandDevelopment,hallBuilt} from './island-development';
import {marketGoods} from './kingdom-market';
import {publicSupplyRequests} from './kingdom-supply-requests';
import {availableListingStock,availableShelfStock} from './retail-stock-model';
import {visitorGoods} from './capital-visitors';
import {hasIslandBuilding} from './island-planning';
import {isKingdomFocusId,type KingdomFocusId} from './kingdom-focus-model';
export type KingdomDirectoryEntry={activities?:string[];dungeonTrip?:ShoppingGoal;speciality?:PublicCraftSpeciality;specialityStock?:boolean;personality?:KingdomTrait[];id:string;name:string;owner:string;online:boolean;population:number;hallReady:boolean;values:KingdomFocusId[];sells:{name:string;quantity:number;price:number;trip?:ShoppingGoal}[];needs:{name:string;quantity:number;price:number}[]};
export type KingdomDirectoryPage={query:number;page:number;pages:number;total:number;at:number;rows:KingdomDirectoryEntry[]};
export const kingdomDirectoryPageSize=8;
/** Public offers only. No private inventory, treasury, resident records or account keys. */
export function kingdomDirectoryPage(kingdoms:WorldKingdom[],hero:(id:string)=>{wood:number;combatLoot?:string}|undefined,own:string,request:any,at:number):KingdomDirectoryPage{
 const term=typeof request?.search==='string'?request.search.trim().slice(0,60).toLocaleLowerCase():'',query=Number.isSafeInteger(request?.query)?request.query:0;
 const matches=kingdoms.filter(k=>k.id!==own&&!isSatelliteView(k)&&/^[a-f0-9]{24}$/.test(k.id)&&(!request?.onlineOnly||k.online)&&(k.name+' '+k.owner).toLocaleLowerCase().includes(term)).sort((a,b)=>Number(b.online)-Number(a.online)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id)),pages=Math.max(1,Math.ceil(matches.length/kingdomDirectoryPageSize)),page=Math.max(0,Math.min(pages-1,Number.isSafeInteger(request?.page)?request.page:0));
 const rows=matches.slice(page*kingdomDirectoryPageSize,(page+1)*kingdomDirectoryPageSize).flatMap(k=>{const h=hero(k.id);if(!h)return [];const d=islandDevelopment(h),speciality=publicCraftSpeciality(d,at),offers:(KingdomDirectoryEntry['sells'][number]&{specialist:boolean})[]=[],matches=(good:string)=>!!speciality&&(craftInfo[speciality.id].goods as readonly string[]).includes(good);
  for(const l of d.market.listings){const good=marketGoods.find(g=>g.id===l.good),quantity=availableListingStock(d,l,at);if(good&&quantity>0&&l.createdAt<=at)offers.push({name:good.name,quantity,price:l.price,trip:{kingdom:k.id,kind:'market',id:String(l.id),label:good.name,point:{...marketBoardPoint}},specialist:matches(l.good)});}
  for(const g of visitorGoods){const quantity=availableShelfStock(d,g.id,at);if((g.id!=='tavern'||tavernOpen(d,at))&&hasIslandBuilding(d,g.id)&&d.projects.some(p=>p.id===g.id&&p.builtAt<=at)&&d.visitors.shelves[g.id].stockedAt<=at&&quantity>0&&!offers.some(s=>s.name===g.name))offers.push({name:g.name,quantity,price:d.visitors.shelves[g.id].price,trip:{kingdom:k.id,kind:'shop',id:g.id,label:g.name,point:islandProjectEntrance(d.projects.find(p=>p.id===g.id)!)},specialist:matches(g.id)});}
  const specialityStock=offers.some(o=>o.specialist),sells=offers.sort((a,b)=>Number(b.specialist)-Number(a.specialist)).slice(0,3).map(({specialist,...offer})=>offer);
  const needs=publicSupplyRequests(h,d,at).slice(0,3).map(r=>({name:r.name,quantity:r.quantity,price:r.unitPrice})),values=[...new Set((d.steward.cards??[]).filter(isKingdomFocusId))].slice(0,6);
  const dungeon=dungeonAdvert(k.id,k.name,k.owner,d),activities=[...(hasIslandBuilding(d,'adventurers-guild')?['Adventurers Guild']:[]),...(dungeon?['Public dungeon']:[])];
  return [{activities,...(dungeon?{dungeonTrip:{kingdom:k.id,kind:'dungeon' as const,id:'gate',label:'Dungeon Gate',point:dungeon.point}}:{}),id:k.id,name:k.name.slice(0,40),owner:k.owner.slice(0,40),online:k.online,population:k.population,...(speciality?{speciality,specialityStock}:{}),personality:publicKingdomPersonality(d,at),hallReady:hallBuilt(d),values,sells,needs}];
 });return {query,page,pages,total:matches.length,at,rows};
}
