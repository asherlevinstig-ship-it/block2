import type {IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {residentPresent} from './kingdom';
import {publicResidentWage,residentWage} from './resident-wages-model';
import {guardHealth,guardKitGold,guardKitIron,guardLimit,guardMedicineReserve} from './kingdom-guards-model';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {accrueResidentWages} from './resident-economy';
import {discoveredDeposit} from './island-deposits';

/** Recruiting only idle, unlocked adults preserves the existing economy and essential workers. */
export function prepareKingdomDefence(d:IslandDevelopment,at:number,available:(i:number)=>boolean){
 if(!d.steward.enabled||!hasIslandBuilding(d,'guard-post'))return false;
 const guards=()=>d.residents.filter((w,i)=>residentPresent(d,i)&&w.job==='guard'&&w.guard);
 let changed=false;const roster=guards();
 if(roster.length===2&&roster[0].shift===roster[1].shift){const w=[...roster].reverse().find(w=>!w.shiftLocked&&!d.steward.locks.includes(w.id));if(w){w.shift=w.shift==='day'?'night':'day';w.managedShift=true;changed=true;d.steward.events.push({at,resident:w.id,job:'guard',reason:'Cover the missing Guard Post watch.'});}}
 const food=kingdomFoodPlan(d);if(d.meals+d.bread*2<Math.max(2,food.demand)){d.steward.events=d.steward.events.slice(-8);return changed;}
 const population=d.residents.filter((_,i)=>residentPresent(d,i)).length;
 while(guards().length<Math.min(guardLimit,Math.max(0,population-2))){
  const i=d.residents.findIndex((w,i)=>residentPresent(d,i)&&w.job==='rest'&&!d.steward.locks.includes(w.id)&&!w.incoming&&!w.settlement&&!w.movePlan&&w.hunger>=60&&w.rest>=60&&(!w.shiftLocked||!guards().some(g=>g.shift===w.shift))&&available(i));
  if(i<0)break;const w=d.residents[i],kit=!w.guard,cost=kit?guardKitGold:0;
  if(kit&&(!hasIslandBuilding(d,'blacksmith')||d.survey.iron<guardKitIron))break;
  const wages=d.residents.reduce((n,w)=>n+publicResidentWage(d,w),0)+residentWage('guard'),debts=d.residents.reduce((n,w)=>n+w.arrears+Math.ceil(w.wageAccrued),0);
  if(d.economy.treasury-cost-d.steward.reserve-debts<Math.max(20,wages*2))break;
  accrueResidentWages(d,i,at);if(kit){d.economy.treasury-=cost;d.survey.iron-=guardKitIron;w.guard={health:guardHealth,hurtAt:0,recoverAt:0};d.economy.ledger.push({at,kind:'guard-kit',amount:cost,resident:w.id});d.economy.ledger=d.economy.ledger.slice(-96);}
  const nextShift=guards().some(g=>g.shift==='day')?'night':'day';
  w.job='guard';if(!w.shiftLocked)w.shift=nextShift;w.managedShift=true;w.assignedAt=w.lastAt=at;w.workCredit=0;delete w.shopStore;
  d.steward.events.push({at,resident:w.id,job:'guard',reason:'Equip the Guard Post and cover the '+w.shift+' watch.'});changed=true;
 }
 d.steward.events=d.steward.events.slice(-8);return changed;
}
export function defenceSupplyTasks(d:IslandDevelopment){
 const reserve=guardMedicineReserve(d);if(!reserve||d.potions>=reserve||d.potionTarget===0||!hasIslandBuilding(d,'potions'))return [];
 return d.herbs>=2?[{job:'alchemist' as const,priority:94,reason:'Replace medicine used by the kingdom guards.'}]:hasIslandBuilding(d,'herb-garden')||discoveredDeposit(d,'gardener')?[{job:'gardener' as const,priority:93,reason:'Gather herbs for the guard medicine reserve.'}]:[];
}

/** First paid guard kit for a commissioned policy project; no speculative equipment. */
export function policyGuardOreTarget(d:IslandDevelopment){return d.steward.enabled&&hasIslandBuilding(d,'guard-post')&&hasIslandBuilding(d,'blacksmith')&&d.steward.philosophyDevelopment?.plans.some(p=>p.id==='guard-post'&&!p.outcomeAt)&&!d.residents.some((w,i)=>residentPresent(d,i)&&w.job==='guard'&&w.guard&&(w.guard.health??0)>0)?guardKitIron:0;}
