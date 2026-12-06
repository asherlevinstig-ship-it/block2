import {contractNeeds,contractBudget} from './kingdom-contracts';
import {hasIslandBuilding,islandProjectEntrance} from './island-planning';
import type {IslandDevelopment} from './island-development';
import {marketGoods} from './kingdom-market';
import type {ContractGood} from './kingdom-contracts-model';
export type PublicSupplyRequest={good:ContractGood;name:string;quantity:number;unitPrice:number;maxGold:number;reason:string;x:number;z:number};
/** Public willingness to buy, not reserved rewards. Execution rechecks needs, budgets and seller consent. */
export function publicSupplyRequests(h:{wood:number},d:IslandDevelopment,at:number):PublicSupplyRequest[]{
 const c=d.steward.contracts;if(!c?.enabled||!d.steward.enabled||c.source==='allies'||c.sequence>=1e9||c.cargo||!hasIslandBuilding(d,'airship-dock'))return [];
 const dock=d.projects.find(p=>p.id==='airship-dock'&&hasIslandBuilding(d,'airship-dock'))!,point=islandProjectEntrance(dock);let remaining=contractBudget(d,at).available;
 return contractNeeds(h,d,at).flatMap(n=>{const quantity=Math.min(8,n.missing,Math.floor(remaining/n.maxPrice));remaining-=quantity*n.maxPrice;return quantity>0?[{good:n.good,name:marketGoods.find(g=>g.id===n.good)!.name,quantity,unitPrice:n.maxPrice,maxGold:quantity*n.maxPrice,reason:n.reason,...point}]:[];}).slice(0,3);
}
