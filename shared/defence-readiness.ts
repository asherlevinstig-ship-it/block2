import {quarryGuardPoint} from './quarry-outpost-model';
import {kingdomCashPosition} from './kingdom-finance';
import {deployedGuard} from './kingdom-reinforcements-model';
import {residentOnDuty} from './resident-schedules';
import {recoveredGuardHealth} from './kingdom-guards-model';
import type {IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {residentPresent} from './kingdom';
import {publicResidentWage,residentWage} from './resident-wages-model';
import {guardHealth,guardKitGold,guardKitIron,guardLimit,guardMedicineReserve} from './kingdom-guards-model';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {accrueResidentWages} from './resident-economy';
import {discoveredDeposit} from './island-deposits';

/** Accepted defence requests may pause unlocked teaching; essential workers stay staffed. */
export function prepareKingdomDefence(d:IslandDevelopment,at:number,available:(i:number)=>boolean,request?:{shift:'day'|'night';limit:number;reason:string}){
 if(!d.steward.enabled||!hasIslandBuilding(d,'guard-post'))return false;
 const guards=()=>d.residents.filter((w,i)=>residentPresent(d,i)&&w.job==='guard'&&w.guard);
 let changed=false;const roster=guards();
 if(!request&&roster.length===2&&roster[0].shift===roster[1].shift){const w=[...roster].reverse().find(w=>!w.shiftLocked&&!d.steward.locks.includes(w.id)&&!deployedGuard(d,w.id,at));if(w){w.shift=w.shift==='day'?'night':'day';w.managedShift=true;changed=true;d.steward.events.push({at,resident:w.id,job:'guard',reason:'Cover the missing Guard Post watch.'});}}
 const food=kingdomFoodPlan(d);if(d.meals+d.bread*2<Math.max(2,food.demand)){d.steward.events=d.steward.events.slice(-8);return changed;}
 if(request&&!roster.some(w=>residentOnDuty(d,d.residents.indexOf(w),at)&&w.guard&&recoveredGuardHealth(w.guard,at)>=72&&w.rest>=60&&w.hunger>=60&&!deployedGuard(d,w.id,at))){const w=roster.find(w=>!w.shiftLocked&&!d.steward.locks.includes(w.id)&&!deployedGuard(d,w.id,at)&&w.rest>=60&&w.hunger>=60&&w.guard!.recoverAt<=at&&recoveredGuardHealth(w.guard!,at)>=72&&available(d.residents.indexOf(w)));if(w&&w.shift!==request.shift){w.shift=request.shift;w.managedShift=true;d.steward.events.push({at,resident:w.id,job:'guard',reason:request.reason});changed=true;}}
 const population=d.residents.filter((_,i)=>residentPresent(d,i)).length;
 while(guards().length<Math.min(guardLimit,request?.limit??guardLimit,Math.max(0,population-2))){
  const i=d.residents.findIndex((w,i)=>residentPresent(d,i)&&(w.job==='rest'||!!request&&w.job==='teacher'&&!w.shiftLocked)&&!d.steward.locks.includes(w.id)&&!w.incoming&&!w.settlement&&!w.movePlan&&w.hunger>=60&&w.rest>=60&&(!w.shiftLocked||(request?w.shift===request.shift:!guards().some(g=>g.shift===w.shift)))&&available(i));
  if(i<0)break;const w=d.residents[i],kit=!w.guard,cost=kit?guardKitGold:0;
  if(kit&&(!hasIslandBuilding(d,'blacksmith')||d.survey.iron<guardKitIron))break;
  const cash=kingdomCashPosition(d),wages=cash.payroll-publicResidentWage(d,w)+residentWage('guard');
  if(cash.available-cost<Math.max(20,wages*2))break;
  accrueResidentWages(d,i,at);if(kit){d.economy.treasury-=cost;d.survey.iron-=guardKitIron;w.guard={health:guardHealth,hurtAt:0,recoverAt:0};d.economy.ledger.push({at,kind:'guard-kit',amount:cost,resident:w.id});d.economy.ledger=d.economy.ledger.slice(-96);}
  const nextShift=request?.shift??(guards().some(g=>g.shift==='day')?'night':'day');
  w.job='guard';if(!w.shiftLocked)w.shift=nextShift;w.managedShift=true;w.assignedAt=w.lastAt=at;w.workCredit=0;delete w.shopStore;
  d.steward.events.push({at,resident:w.id,job:'guard',reason:request?.reason??'Equip the Guard Post and cover the '+w.shift+' watch.'});changed=true;
 }
 d.steward.events=d.steward.events.slice(-8);return changed;
}
export function defenceSupplyTasks(d:IslandDevelopment){
 const reserve=guardMedicineReserve(d);if(!reserve||d.potions>=reserve||d.potionTarget===0||!hasIslandBuilding(d,'potions'))return [];
 return d.herbs>=2?[{job:'alchemist' as const,priority:94,reason:'Replace medicine used by the kingdom guards.'}]:hasIslandBuilding(d,'herb-garden')||discoveredDeposit(d,'gardener')?[{job:'gardener' as const,priority:93,reason:'Gather herbs for the guard medicine reserve.'}]:[];
}

/** First paid guard kit for a commissioned policy project; no speculative equipment. */
export function policyGuardOreTarget(d:IslandDevelopment,at=Date.now()){const c=d.inn?.defence?.contract;return d.steward.enabled&&hasIslandBuilding(d,'guard-post')&&hasIslandBuilding(d,'blacksmith')&&(!!quarryGuardPoint(d,at)||d.steward.philosophyDevelopment?.plans.some(p=>p.id==='guard-post'&&!p.outcomeAt)||!!c&&c.host===d.kingdom.publicId&&c.state==='accepted'&&at<c.expiresAt&&c.localSupport?.state==='waiting'&&c.localSupport.block==='iron')&&!d.residents.some((w,i)=>residentPresent(d,i)&&w.job==='guard'&&w.guard&&(w.guard.health??0)>0)?guardKitIron:0;}
