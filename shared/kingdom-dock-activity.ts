import {foundingOrder} from './kingdom-founding-income';
import {enterpriseRecipe} from './kingdom-enterprise';
import type {SupplyWorkshop} from './kingdom-contracts-model';
import {craftInfo,craftSpecialityIds} from './kingdom-craft-specialities-model';
import type {IslandDevelopment} from './island-development';
import {islandHall} from './island-development';
import {islandProjectEntrance,projectComplete} from './island-planning';
import {merchantVisit,merchantArrival,merchantStay} from './island-trade';
import {marketGoods,type MarketGood} from './kingdom-market';

export const dockLoadingDuration=45000,dockActivityDuration=60000;
export type DockActivity={id:string;kind:'export'|'import'|'merchant-export';at:number;endAt:number;good:MarketGood;quantity:number;gold:number;partner:string;manifest?:string;purpose?:string;workshop?:SupplyWorkshop;source:{x:number;z:number};target:{x:number;z:number};dock:{x:number;z:number}};
export function dockPoint(d:IslandDevelopment){const p=d.projects.find(p=>p.id==='airship-dock'&&projectComplete(p));return p?islandProjectEntrance(p):undefined;}
export function goodsPoint(d:IslandDevelopment,good:MarketGood,workshop?:SupplyWorkshop){
 if(workshop){const destination=d.projects.find(p=>p.id===workshop&&projectComplete(p));if(destination)return islandProjectEntrance(destination);const storage=d.projects.find(p=>p.id==='warehouse'&&projectComplete(p));return storage?islandProjectEntrance(storage):{...islandHall.board};}
 const defaultWorkshop=good==='wood'||good==='heartwood'||good==='fineBenches'||good==='oakBenches'||good==='royalBenches'?'lumberyard':good==='stone'||good==='ironOre'||good==='sunGlass'?'stoneworks':good==='temperedKits'||good==='masterworkKits'||good==='travelTools'?'blacksmith':good==='leather'||good==='heartweaveCloaks'||good==='travelCloaks'||good==='regalCloaks'?'tailor':good==='grain'||good==='vegetables'?'granary':good==='meals'?'kitchen':'potions';
 const p=d.projects.find(p=>p.id===defaultWorkshop&&projectComplete(p))??d.projects.find(p=>p.id==='warehouse'&&projectComplete(p));
 return p?islandProjectEntrance(p):{...islandHall.board};
}
/** Read-only presentation of committed transactions. No rewards, jobs or inventory are changed. */
export function dockActivities(d:IslandDevelopment,at:number):DockActivity[]{
 const paid=d.kingdom.founding?.capitalOrderAt,founderJob:DockActivity[] = paid&&at>=paid&&at<paid+dockActivityDuration?[{id:'founding-order:'+paid,kind:'export',at:paid,endAt:paid+dockActivityDuration,good:'wood',quantity:foundingOrder.wood,gold:foundingOrder.gold,partner:'Capital procurement',purpose:'First kingdom payroll',dock:foundingOrder.point,source:{...islandHall.board},target:foundingOrder.point}]:[];
 const dock=dockPoint(d);if(!dock)return founderJob;
 const jobs:DockActivity[]=[...founderJob];
 const add=(id:string,kind:DockActivity['kind'],start:number,good:MarketGood,quantity:number,gold:number,partner:string,endAt=start+dockActivityDuration,workshop?:SupplyWorkshop,purpose?:string)=>{
  if(at<start||at>=endAt||!quantity)return;
  const store=goodsPoint(d,good,workshop);jobs.push({...(workshop?{workshop}:{}),...(purpose?{purpose}:{}),id,kind,at:start,endAt,good,quantity,gold,partner,dock,source:kind==='import'?dock:store,target:kind==='import'?store:dock});
 };
 for(const r of d.market.receipts)if(r.side==='sale'&&(r.source==='contract'||r.source==='allied-contract'))add('export:'+r.at+':'+r.good+':'+r.partner,'export',r.at,r.good,r.quantity,r.gold,r.destination??r.partner);
 for(const r of d.steward.contracts?.history??[]){const recipe=enterpriseRecipe(d),workshop=r.workshop??(r.purpose==='Craft '+recipe?.name&&r.good in (recipe?.cost??{})?recipe?.building:undefined);add('import:'+r.id+':'+r.at,'import',r.at,r.good,r.quantity,r.gold,r.supplierName,undefined,workshop,r.purpose);}
 for(const r of d.market.receipts)if(r.side==='sale'&&r.source==='npc'&&craftSpecialityIds.some(id=>(craftInfo[id].goods as readonly string[]).includes(r.good)))add('speciality:'+r.at+':'+r.good,'merchant-export',r.at,r.good,r.quantity,r.gold,r.partner,r.at+45000);
 const sale=d.trade.last,visit=merchantVisit(d,at);
 if(sale&&visit?.available){const departure=visit.dock.builtAt+visit.index*300000+merchantArrival+merchantStay,lines=Object.entries(sale.lines).filter(([,n])=>n!>0),first=lines[0],before=jobs.length;if(first)add('merchant:'+sale.at,'merchant-export',sale.at,first[0] as MarketGood,first[1]!,sale.gold,'Visiting merchant',Math.min(sale.at+dockActivityDuration,departure));if(jobs.length>before)jobs.at(-1)!.manifest=lines.map(([g,n])=>n+' '+shipmentGoodName(g as MarketGood)).join(', ');}
 return jobs.sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id)).slice(0,4);
}
export function dockActivityPhase(job:DockActivity,at:number){const age=at-job.at,scale=Math.min(1,(job.endAt-job.at)/dockActivityDuration),t=age/scale;
 if(age<0||at>=job.endAt)return {phase:'finished' as const,progress:1,carrying:false};
 if(t<3000)return {phase:'pickup' as const,progress:0,carrying:false};
 if(t<40000)return {phase:'carry' as const,progress:(t-3000)/37000,carrying:true};
 if(t<45000)return {phase:'unload' as const,progress:1,carrying:true};
 return {phase:'return' as const,progress:1-(t-45000)/15000,carrying:false};
}
export function shipmentGoodName(good:MarketGood){return marketGoods.find(g=>g.id===good)!.name;}
