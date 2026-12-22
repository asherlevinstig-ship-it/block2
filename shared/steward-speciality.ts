import type {IslandDevelopment,ResidentJob} from './island-development';
import {kingdomSpecialityProgress} from './kingdom-speciality-progress';
import {craftInfo} from './kingdom-craft-specialities-model';
import {cardWorkBias} from './kingdom-direction';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {kingdomCashPosition} from './kingdom-finance';
import {enterpriseRecipe,enterpriseReadyStock,enterpriseStockTarget,enterpriseLocalReserve} from './kingdom-enterprise';
import {marketStock,marketGoods} from './kingdom-market';
import {workshopLocalJob} from './workshop-supplies';
import {hasIslandBuilding} from './island-planning';
import {contractGoods,type ContractGood,type SupplyWorkshop} from './kingdom-contracts-model';
/** Existing products only; no policy switches, new buildings, free stock or earnings. */
export function stewardSpecialityPlan(h:{wood:number;combatLoot?:string},d:IslandDevelopment,at:number){
 const view=kingdomSpecialityProgress(d,at),info=craftInfo[view.id],cash=kingdomCashPosition(d),cards=d.steward.cards?.filter(Boolean)??[],bias=Math.max(cardWorkBias(d.steward.cards,info.job),info.store?cardWorkBias(d.steward.cards,'shopkeeper'):0),materials:{good:ContractGood;target:number;missing:number;name:string;job?:ResidentJob;workshop:SupplyWorkshop}[]=[],base={id:view.id,name:view.name,job:info.job as ResidentJob,store:info.store,bias,materials};
 const pause=(status:string)=>({...base,active:false,status,imports:[] as typeof materials});
 if(!d.steward.enabled)return pause('Steward paused.');
 if(!d.hall.builtAt||!hasIslandBuilding(d,info.building)||!view.sales&&!view.checks[2].done)return pause('Develop a real workshop and specialist first.');
 if(cards.length&&bias<=0)return pause('Following your cards: other work comes first.');
 if(d.meals+d.bread*2<kingdomFoodPlan(d).meals)return pause('Restoring shared meals first.');
 if(d.shields.repairs?.enabled&&d.shields.pillars.some(p=>(p.damage??0)>0))return pause('Restoring kingdom defences first.');
 if(cash.low||cash.arrears>0||cash.available<Math.max(24,cash.payroll*2))return pause('Protecting wages and the treasury reserve.');
 const recipe=d.steward.enterprise?.enabled&&d.steward.enterprise.startedAt<=at?enterpriseRecipe(d):undefined;
 if(recipe&&recipe.building===info.building&&(info.goods as readonly string[]).includes(recipe.id)&&enterpriseReadyStock(d)<enterpriseStockTarget(d,at))for(const [good,quantity]of Object.entries(recipe.cost)){
  if(!contractGoods.includes(good as ContractGood))continue;
  const target=enterpriseLocalReserve(d,good)+quantity,missing=Math.max(0,target-marketStock(h,d,good as ContractGood));if(!missing)continue;materials.push({good:good as ContractGood,target,missing,name:marketGoods.find(g=>g.id===good)!.name,job:workshopLocalJob(d,good),workshop:recipe.building as SupplyWorkshop});
 }
 const importPaused=!!d.steward.contracts&&(!d.steward.contracts.enabled||d.steward.contracts.workshops===false),imports=importPaused?[]:materials.filter(m=>!m.job),cargo=d.steward.contracts?.cargo,related=cargo&&materials.some(m=>m.good===cargo.good),status=related?(cargo!.state==='waiting'?'Paid supplies held at the Dock · ':'Supplies on the way · ')+cargo!.supplierName:importPaused&&materials.some(m=>!m.job)?'Material imports paused by your settings.':materials.length?'Waiting for '+materials.map(m=>m.name.toLowerCase()).join(', ')+'.':view.open?'Keeping speciality service ready.':'Helping our '+view.name.toLowerCase()+' grow.';
 return {...base,active:true,status,imports};
}
export function specialityTaskPriority(plan:ReturnType<typeof stewardSpecialityPlan>,task:{job:ResidentJob;priority:number;store?:string}){
 const match=task.job===plan.job||task.job==='shopkeeper'&&!!plan.store&&task.store===plan.store||plan.materials.some(m=>m.job===task.job);
 return plan.active&&match&&task.priority<80?Math.min(80,task.priority+6+Math.max(0,plan.bias)):task.priority;
}
