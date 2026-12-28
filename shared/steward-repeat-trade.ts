import {builderSites} from './resident-building';
import {hasIslandBuilding,projectComplete,islandBuildingTypes} from './island-planning';
import {cottageBuilt,islandCottageSites,type IslandDevelopment} from './island-development';
import {citizenHouseComplete} from './citizen-housing-model';
import {marketCapacity,marketReserve,marketStock,marketGoods} from './kingdom-market';
import {constructionSupplyReserve} from './construction-supply';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {foodSupplyPlan} from './kingdom-food-plan';
import {roadSite} from './construction-roads';
import type {ContractGood,ContractCargo} from './kingdom-contracts-model';

export function automaticTradeEligible(d:IslandDevelopment,wood:number,at:number){return d.steward.enabled&&d.hall.builtAt>0&&hasIslandBuilding(d,'airship-dock')&&!d.steward.contracts&&(foodSupplyPlan(d,at).shortage||builderSites(d).some(s=>s.needStone-s.stone>d.stone||s.needWood-s.wood>wood));}
const production={wood:{building:'lumberyard',job:'wood',field:'timber'},stone:{building:'stoneworks',job:'stone',field:'stone'},vegetables:{building:'vegetable-patch',job:'farmer',field:'fertility'},herbs:{building:'herb-garden',job:'gardener',field:'herbs'},grain:{building:'farmhouse',job:'farmer',field:'fertility'}} as const;
export function automaticSupplySpare(h:{wood:number;combatLoot?:string},d:IslandDevelopment,good:ContractGood){
 const p=production[good as keyof typeof production];if(!p||!d.steward.enabled||d.steward.enterprise?.enabled===false||!hasIslandBuilding(d,'airship-dock')||!hasIslandBuilding(d,p.building))return 0;
 if((d.resources?.[p.field]??0)<55||['vegetables','grain'].includes(good)&&foodSupplyPlan(d,d.kingdom.lastAt).shortage)return 0;
 return Math.max(0,marketStock(h,d,good)-automaticSupplyReserve(d,good));
}
function automaticSupplyReserve(d:IslandDevelopment,good:ContractGood){
 const protectedConstruction=constructionSupplyReserve(d),food=kingdomFoodPlan(d),floor=good==='wood'?Math.max(60,protectedConstruction.wood,builderSites(d).reduce((n,s)=>n+Math.max(0,s.needWood-s.wood),0)):good==='stone'?Math.max(30,protectedConstruction.stone,builderSites(d).reduce((n,s)=>n+Math.max(0,s.needStone-s.stone),0)):good==='vegetables'?Math.max(12,food.vegetables):8;
 return Math.max(floor,marketReserve(d,good));
}
/** One modest refill after real sales. This does not produce goods or guarantee a future buyer. */
export function repeatTradeProduction(h:{wood:number;combatLoot?:string},d:IslandDevelopment,at:number){
 if(!d.steward.enabled||d.steward.enterprise?.enabled===false||!hasIslandBuilding(d,'airship-dock'))return;
 const recent=(d.steward.repeatTrade?.shipments??[]).filter(s=>s.side==='export'&&s.at<=at&&at-Math.max(s.at,s.deliveredAt)<1800000).sort((a,b)=>b.at-a.at);
 for(const sale of recent){const p=production[sale.good as keyof typeof production];if(!p||!hasIslandBuilding(d,p.building)||(d.resources?.[p.field]??0)<55)continue;
  const target=Math.min(marketCapacity(h,d,sale.good),automaticSupplyReserve(d,sale.good)+8);
  if(marketStock(h,d,sale.good)<target)return {job:p.job,good:sale.good,target,reason:'Prepare a small '+(marketGoods.find(g=>g.id===sale.good)?.name??sale.good)+' surplus for recent kingdom customers.'};
 }
}
export function preferLocalProduction(d:IslandDevelopment,good:ContractGood,at:number){
 const p=production[good as keyof typeof production];return !!p&&!!d.steward.contracts?.automatic&&!foodSupplyPlan(d,at).shortage&&(d.resources?.[p.field]??0)>=65&&hasIslandBuilding(d,p.building)&&d.residents.some(w=>w.present&&w.job===p.job&&w.hunger>=35&&w.rest>=20);
}
export function tradeBuildStamp(d:IslandDevelopment,id:string){
 const p=d.projects.find(p=>p.id===id),home=d.population.housing?.homes.find(h=>h.id===id),index=id.startsWith('cottage:')?d.cottages.findIndex(c=>c.id===id.slice(8)):-1,site=roadSite(d,id);
 if(!site)return;
 if(p)return {stamp:site.signature,name:islandBuildingTypes.find(t=>t.id===p.id)!.name,completedAt:projectComplete(p)?p.builtAt:0};
 if(home)return {stamp:site.signature,name:'Neighbourhood Cottage',completedAt:citizenHouseComplete(home)?home.builtAt:0};
 if(index>=0&&!d.cottages[index].cancelled)return {stamp:site.signature,name:islandCottageSites(d)[index].name,completedAt:cottageBuilt(d.cottages[index])?d.cottages[index].builtAt:0};
}
/** Receipts describe paid dispatch/delivery. They do not allocate fungible gold or claim materials were consumed. */
export function recordKingdomShipment(d:IslandDevelopment,ship:ContractCargo,side:'import'|'export',partnerId:string,partner:string,at:number,arrived=false){
 const state=d.steward.repeatTrade??={shipments:[]},key=side+':'+partnerId+':'+ship.id,old=state.shipments.find(s=>s.key===key),building=ship.project&&tradeBuildStamp(d,ship.project);
 if(old){if(arrived&&!old.deliveredAt){old.deliveredAt=at;return true;}return false;}
 state.shipments=[...state.shipments,{key,side,at,deliveredAt:arrived?at:0,good:ship.good,quantity:ship.quantity,gold:ship.gold,partner:partner.slice(0,80),completedAt:0,...(side==='import'&&ship.project&&building&&building.stamp===ship.projectStamp&&!building.completedAt?{project:ship.project,stamp:ship.projectStamp,building:building.name}:{})}].slice(-12);return true;
}
export function observeTradeBuildings(d:IslandDevelopment,at:number){
 let changed=false;for(const s of d.steward.repeatTrade?.shipments??[]){if(s.side!=='import'||!s.project||!s.deliveredAt||s.completedAt)continue;const built=tradeBuildStamp(d,s.project);if(built&&built.stamp===s.stamp&&built.completedAt>=s.deliveredAt&&built.completedAt<=at){s.completedAt=built.completedAt;changed=true;}}
 return changed;
}
export function repeatTradeView(d:IslandDevelopment){
 const records=d.steward.repeatTrade?.shipments??[],cargo=d.steward.contracts?.cargo,imports=[...records].reverse().find(s=>s.side==='import'&&s.deliveredAt),sale=[...records].reverse().find(s=>s.side==='export'),built=[...records].reverse().find(s=>s.completedAt);
 const good=(id:string)=>marketGoods.find(g=>g.id===id)?.name??id;
 if(!cargo&&!imports&&!sale&&!d.steward.contracts?.automatic)return;
 return {purpose:cargo?.purpose,regular:!!cargo?.regular,status:cargo?cargo.quantity+' '+good(cargo.good)+' from '+cargo.supplierName+(cargo.state==='waiting'?' · Held safely':' · On the way'):imports?imports.quantity+' '+good(imports.good)+' arrived from '+imports.partner:d.steward.contracts?.status??'Watching local supplies and affordable neighbours.',sale:sale?sale.quantity+' '+good(sale.good)+' sold to '+sale.partner+' · '+sale.gold+' gold earned':undefined,result:built?built.building+' finished · '+records.filter(s=>s.project===built.project&&s.stamp===built.stamp&&s.completedAt===built.completedAt&&s.good===built.good&&s.partner===built.partner).reduce((n,s)=>n+s.quantity,0)+' '+good(built.good)+' delivered for this project from '+built.partner:undefined,budget:d.steward.contracts?.hourlyBudget??30,enabled:!!d.steward.enabled&&!!d.steward.contracts?.enabled};
}
