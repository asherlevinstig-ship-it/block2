import {kingdomExpansion} from './kingdom-expansion';
import type {IslandDevelopment} from './island-development';
import {cottageBuilt,hallBuilt} from './island-development';
import {kingdomOutlook,type KingdomNext} from './kingdom-outlook';
import {kingdomPopulation} from './kingdom-population';
import {residentPresent,migrationDuration} from './kingdom';
import {builderSites} from './resident-building';
import {enterpriseActive} from './kingdom-enterprise-model';
import {enterpriseOutput,enterpriseStockTarget,enterpriseRecipe,enterpriseLocalReserve} from './kingdom-enterprise';
import {hasIslandBuilding} from './island-planning';
import {specialistStock,type SpecialistGood} from './island-industry-model';
import {marketGoods} from './kingdom-market';
import {contractBudget} from './kingdom-contracts';

export type GrowthAction=KingdomNext|{kind:'automation';label:string}|{kind:'supplies';label:string}|{kind:'trade';label:string};
const saleKinds=new Set(['capital-sale','merchant-sale','market-sale','contract-sale','merchant-retail-sale','foreign-resident-sale','resident-sale','household-sale','furniture-sale','supply-order','allied-service']);
/** A read-only explanation of the current economy. It creates no demand, migrants or tasks. */
export function kingdomGrowth(d:IslandDevelopment,now:number,wood=0){
 const outlook=kingdomOutlook(d,now),population=kingdomPopulation(d),homes=d.cottages.filter(cottageBuilt).length;
 const workers=d.residents.map((w,i)=>({w,i})).filter(({i})=>residentPresent(d,i));
 const arrivals=workers.filter(({w})=>w.migration==='arriving'&&w.migrationAt>0&&now>=w.migrationAt&&now<w.migrationAt+migrationDuration).length;
 const employed=workers.filter(({w})=>w.job!=='rest').length;
 const goods=Object.entries(d.visitors.shelves).reduce((n,[id,s])=>n+(hasIslandBuilding(d,id)?s.stock:0),0)+d.market.listings.reduce((n,l)=>n+l.quantity,0);
 const sales=d.economy.ledger.filter(e=>saleKinds.has(e.kind)&&e.at<=now&&e.at>=now-1800000&&e.amount>0),income=sales.reduce((n,e)=>n+e.amount,0);
 const recipe=enterpriseRecipe(d),enterprise=d.steward.enterprise,finished=recipe?enterpriseOutput(d):0;
 let headline=outlook.headline,detail=outlook.detail,next:GrowthAction|undefined=outlook.next,stage='homes',automatic='The Steward handles routine staffing and supplies within your priorities, treasury reserve and job locks.';
 const choose=(s:string,title:string,reason:string,action:GrowthAction)=>{stage=s;headline=title;detail=reason;next=action;};
 const essentials=!hallBuilt(d)||!homes||!workers.length||outlook.atRisk>0||!hasIslandBuilding(d,'kitchen')||!outlook.foodSecure||outlook.next?.kind==='treasury';
 if(essentials){stage=!hallBuilt(d)||!homes?'homes':!workers.length?'people':'work';}
 else if(!d.steward.enabled)choose('work','Let your Steward handle daily work','Your kingdom is under manual control. Review automation to let residents meet routine needs while you decide where to expand.',{kind:'automation',label:'Review automation'});
 else {
  const sites=builderSites(d),site=sites[0],missing=recipe?Object.entries(recipe.cost).flatMap(([good,cost])=>{const amount=Math.max(0,enterpriseLocalReserve(d,good)+cost-specialistStock(d,good as SpecialistGood));return amount?[{good,amount,name:marketGoods.find(g=>g.id===good)!.name}]:[]}):[];
  if(!hasIslandBuilding(d,'airship-dock')){const dock=d.projects.find(p=>p.id==='airship-dock');choose('income',dock?'Finish your connection to the capital':'Connect your kingdom to paying visitors','Capital shoppers and surplus exports need a completed Airship Dock. Stocked shelves alone cannot fund the town without buyers.',{kind:'construction',target:'airship-dock',placed:!!dock,label:dock?'Track Airship Dock':'Plan Airship Dock'});automatic=dock?'The Steward can gather materials and organise unlocked builders. Food, wages and existing job locks remain protected.':'Choose a safe Dock location. The Steward can organise supplies and construction once its blueprint is placed.';}
  else if(site){choose('homes','Complete '+site.name,'A placed blueprint is waiting. '+Math.max(0,site.needWood-site.wood)+' timber and '+Math.max(0,site.needStone-site.stone)+' stone remain to be installed. Keep its entrance clear.',{kind:'construction',target:site.key,placed:true,label:'Track '+site.name});automatic='The Steward gathers materials and organises unlocked builders when workers and payroll are available. You can continue exploring.';}
  else if(enterpriseActive(d)&&recipe&&d.hall.tier<2)choose('goods','Unlock workshop production','Town Hall Tier 2 unlocks premium crafted goods. Your residents can keep gathering while you prepare the upgrade.',{kind:'hall',label:'Review Town Hall upgrade'});
  else if(enterpriseActive(d)&&recipe&&!hasIslandBuilding(d,recipe.building))choose('goods','Give your residents a workshop','A completed '+recipe.workshop+' lets residents turn materials into '+recipe.name+'. You choose its position; the Steward can organise construction.',{kind:'construction',target:recipe.building,label:'Plan '+recipe.workshop});
  else if(enterpriseActive(d)&&recipe&&finished<enterpriseStockTarget(d)&&missing.length){
   const cargo=d.steward.contracts?.cargo,relevant=cargo&&missing.some(m=>m.good===cargo.good),budget=contractBudget(d,now);
   choose('goods',relevant?'Workshop supplies are on the way':recipe.workshop+' needs materials',relevant?(cargo.state==='waiting'?'Paid cargo is held safely. Restore the Dock or free storage so it can be released.':cargo.quantity+' '+marketGoods.find(g=>g.id===cargo.good)!.name+' from '+cargo.supplierName+' is inbound. Arrival in about '+Math.max(0,Math.ceil((cargo.arriveAt-now)/1000))+' seconds.'):'Above protected reserves, the next '+recipe.name+' needs '+missing.map(m=>m.amount+' more '+m.name).join(' and ')+'.',{kind:'supplies',label:relevant?'Review incoming supplies':'Review material supply'});
   automatic=relevant?'Paid cargo will arrive through the existing delivery service. No second payment is needed.':d.steward.contracts?.enabled&&budget.available>0?'The Steward seeks eligible missing imports within your price and spending limits. Local deposits must be inspected before residents can work them.':'The Steward can gather accessible local materials. Review import settings and safe treasury funding for materials your island cannot supply.';
  }
  else if(enterpriseActive(d)&&recipe&&finished>0&&goods===0){choose('income','Bring finished goods to market',finished+' '+recipe.name+' in store. Surplus above local reserves can be listed for paying buyers; stock alone earns no gold.',{kind:'automation',label:'Review export production'});}
  else if(goods>0&&!income){choose('income','Ready for paying customers',goods+' goods are available across shops and public listings. Income appears after a completed sale, not when stock is posted.',{kind:'trade',label:'Review goods & prices'});automatic='Your Steward maintains public stock when materials, suitable workers and treasury funding allow. Buyers still need reachable shops, fair prices and available goods.';}
  else if(outlook.next?.kind==='construction'||outlook.next?.kind==='hall'){stage='homes';headline='Make room for the next residents';}
  else if(outlook.vacancies>0){stage='people';}
  else stage='work';
 }
 if(!d.steward.enabled)automatic='Automation is paused. Existing assigned jobs continue; review the Steward to change this.';
 const visit=d.population.visit,visiting=visit?.outcome==='visiting'&&visit.startAt<=now&&now<visit.decideAt;
 const welcome=!homes?'Complete your first cottage to give a resident a home.':visiting?'Two prospective settlers are inspecting a home and the food supply. Their decision is still pending.':arrivals?arrivals+' resident'+(arrivals===1?' is':'s are')+' arriving and unpacking.':outlook.vacancies?outlook.vacancies+' completed home'+(outlook.vacancies===1?' is':'s are')+' vacant. New arrivals depend on conditions and gradual migration.':'All '+homes+' resident homes are occupied. Another cottage creates space for newcomers.';
 const expansion=kingdomExpansion(d,now);
 if(d.steward.enabled&&!expansion.bootstrap&&!expansion.ready&&!builderSites(d).length&&next?.kind==='construction'&&!next.placed)automatic='Expansion waits. '+expansion.reason+' Daily jobs continue.';
 const action=next as GrowthAction|undefined;
 const handling=!d.steward.enabled?'Manual control - review automation when you want help.':action?.kind==='supplies'?(headline==='Workshop supplies are on the way'?'Delivery pending - you can keep exploring.':d.steward.contracts?.enabled&&contractBudget(d,now).available>0?'Steward task - seeking eligible supplies.':'Your choice - review material supply policy.'):action?.kind==='construction'?action.placed?'Steward task - organising available builders.':'Your choice - place the next building.':action?.kind==='treasury'?'Your choice - review kingdom funding.':'Steward active - daily work continues automatically.';
 const steps=[{id:'homes',name:'Homes',value:homes+' built',ready:homes>0},{id:'people',name:'Residents',value:population.specialists+' settled / arriving',ready:population.specialists>0},{id:'work',name:'Work',value:employed+' assigned',ready:employed>0},{id:'goods',name:'Goods',value:goods+' for sale',ready:goods>0},{id:'income',name:'Income',value:income+' gold recorded',ready:income>0}].map(s=>({...s,current:s.id===stage}));
 return {headline,detail,next:action,handling,automatic,welcome,steps,population:population.total,homes,occupied:population.specialists,vacancies:outlook.vacancies,income,treasury:d.economy.treasury,wood,condition:outlook.atRisk?'poor':outlook.foodSecure?'good':'watch'};
}
