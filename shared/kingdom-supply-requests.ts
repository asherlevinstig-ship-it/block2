import {activeTailorRequest,contractNeeds,contractBudget,type ContractHero} from './kingdom-contracts';
import {hasIslandBuilding,islandProjectEntrance} from './island-planning';
import type {IslandDevelopment} from './island-development';
import {marketGoods} from './kingdom-market';
import type {ContractGood} from './kingdom-contracts-model';
export type PublicSupplyRequest={good:ContractGood;name:string;quantity:number;unitPrice:number;maxGold:number;reason:string;requestId?:number;expiresAt?:number;x:number;z:number};
/** Public willingness to buy, not reserved rewards. Execution rechecks needs, budgets and seller consent. */
export function publicSupplyRequests(h:ContractHero,d:IslandDevelopment,at:number):PublicSupplyRequest[]{
 const c=d.steward.contracts;if(!c||!d.steward.enabled||c.source==='allies'||c.sequence>=1e9||c.cargo||!hasIslandBuilding(d,'airship-dock'))return [];
 const dock=d.projects.find(p=>p.id==='airship-dock'&&hasIslandBuilding(d,'airship-dock'))!,point=islandProjectEntrance(dock);
 const request=activeTailorRequest(h,d,at);
 const leather:PublicSupplyRequest[] = request?[{good:'leather',name:'Cured Leather',quantity:request.quantity,unitPrice:request.unitPrice,maxGold:request.quantity*request.unitPrice,reason:'Restock the Tailor',requestId:request.id,expiresAt:request.expiresAt,...point}]:[];
 if(!c.enabled)return leather;
 let remaining=contractBudget(d,at).available-(leather[0]?.maxGold??0);
 const supplies=contractNeeds(h,d,at).flatMap(n=>{
  if(n.good==='leather')return [];
  const quantity=Math.min(8,n.missing,Math.floor(remaining/n.maxPrice));
  remaining-=quantity*n.maxPrice;
  return quantity>0?[{good:n.good,name:marketGoods.find(g=>g.id===n.good)!.name,quantity,unitPrice:n.maxPrice,maxGold:quantity*n.maxPrice,reason:n.reason,...point}]:[];
 });
 return [...leather,...supplies].slice(0,3);
}
