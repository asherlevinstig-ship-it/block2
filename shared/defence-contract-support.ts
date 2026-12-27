import {islandHall,islandCottages,type IslandDevelopment} from './island-development';
import {prepareKingdomDefence} from './defence-readiness';
import {defencePost} from './kingdom-defence';
import {inGuardPatrol,guardPatrolRange,recoveredGuardHealth,guardKitGold,guardKitIron,guardLimit} from './kingdom-guards-model';
import {residentOnDuty,routinePhase} from './resident-schedules';
import {residentPresent} from './kingdom';
import {deployedGuard} from './kingdom-reinforcements-model';
import {residentPath} from './resident-jobs';
import {hasIslandBuilding} from './island-planning';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {kingdomCashPosition} from './kingdom-finance';
import {accrueResidentWages} from './resident-economy';
import {residentNapDuration} from './resident-care';
import {residentWage,publicResidentWage} from './resident-wages-model';
import type {DefenceLocalSupport} from './defence-support-model';
export function needsContractSupport(d:IslandDevelopment,at:number){const c=d.inn?.defence?.contract;return d.steward.enabled&&c&&c.host===d.kingdom.publicId&&['posted','accepted'].includes(c.state)&&at<c.expiresAt&&(c.state==='posted'||c.preparation?.supportRequired||!!c.localSupport)?c:undefined;}
/** Uses the normal guard recruiter and kit ledger. Never steals essential workers. */
export function prepareDefenceContractSupport(d:IslandDevelopment,at:number,available:(i:number)=>boolean){
 const c=needsContractSupport(d,at);if(!c)return false;
 const note=(state:DefenceLocalSupport['state'],reason:string,block?:DefenceLocalSupport['block'],resident?:string)=>{const name=resident?d.residents.find(w=>w.id===resident)?.citizen?.name??islandCottages.find(w=>w.id===resident)?.resident:undefined,next={state,reason,...(block?{block}:{}),...(resident?{resident,name}:{} )};const old=c.localSupport&&(({at,...rest})=>rest)(c.localSupport);if(JSON.stringify(next)===JSON.stringify(old))return false;c.localSupport={...next,at};if(state==='waiting')c.result='Need support · '+reason;return true;};
 const post=defencePost(d),target=d.raid&&d.raid.phase!=='finished'?d.raid.target:islandHall.board;
 if(!post)return note('waiting','Build a Guard Post near the supplies.','post');
 if(!inGuardPatrol(post,target,guardPatrolRange(d)))return note('waiting','Guard Post does not cover '+(d.raid&&d.raid.phase!=='finished'?d.raid.targetName??'these supplies':'Town Hall supplies')+'. Move or upgrade the post.','coverage');
 const path=residentPath(d,post,target);if(!path.length||Math.hypot(path.at(-1)!.x-target.x,path.at(-1)!.z-target.z)>2)return note('waiting','Clear a walking route from the Guard Post to the supplies.','coverage');
 const ready=()=>d.residents.find((w,i)=>residentPresent(d,i)&&w.job==='guard'&&w.guard&&w.guard.recoverAt<=at&&recoveredGuardHealth(w.guard,at)>=72&&w.missedPaydays<2&&w.hunger>=20&&w.rest>=20&&residentOnDuty(d,i,at)&&!deployedGuard(d,w.id,at)&&available(i));
 let guard=ready();if(guard)return note('ready','Local guard ready at supplies.',undefined,guard.id);
 const shift=!d.schedulesStartedAt||routinePhase('day',at).phase==='work'?'day' as const:'night' as const;
 const changed=prepareKingdomDefence(d,at,available,{shift,limit:Math.min(guardLimit,d.residents.filter((w,i)=>residentPresent(d,i)&&w.job==='guard'&&w.guard).length+1),reason:'Prepare local support before the allied defence commitment.'});
 guard=ready();if(guard){note('ready','Local guard ready at supplies.',undefined,guard.id);return true;}
 if(d.meals+d.bread*2<Math.max(2,kingdomFoodPlan(d).demand))return note('waiting','Restore meals before recruiting another guard.','food')||changed;
 const population=d.residents.filter((_,i)=>residentPresent(d,i)).length;
 // A reserved recruit can finish a normal nap without routine tasks taking them away.
 const eligible=(w:IslandDevelopment['residents'][number],i:number)=>residentPresent(d,i)&&['rest','teacher','wood','stone'].includes(w.job)&&!w.shiftLocked&&!d.steward.locks.includes(w.id)&&!w.incoming&&!w.settlement&&!w.movePlan&&!w.buildSite&&w.hunger>=60&&available(i);
 const held=c.localSupport?.resident,candidates=d.residents.map((w,i)=>({w,i})).filter(({w,i})=>eligible(w,i)).sort((a,b)=>Number(b.w.id===held)-Number(a.w.id===held)||Number(b.w.job==='rest')-Number(a.w.job==='rest')||b.w.rest-a.w.rest);
 const candidate=candidates[0]?.w;
 if(!candidate||d.residents.filter((w,i)=>residentPresent(d,i)&&w.job==='guard').length>=Math.min(guardLimit,Math.max(0,population-2)))return note('waiting','Need an available recruit; food workers and existing commitments stay protected.','resident')||changed;
 if(!candidate.guard&&!hasIslandBuilding(d,'blacksmith'))return note('waiting','Build a Blacksmith to equip the local guard.','smith')||changed;
 if(!candidate.guard&&d.survey.iron<guardKitIron)return note('waiting','Waiting for '+(guardKitIron-d.survey.iron)+' iron for the local guard kit.','iron',candidate.id)||changed;
 const cash=kingdomCashPosition(d),cost=candidate.guard?0:guardKitGold,newPayroll=cash.payroll-publicResidentWage(d,candidate)+residentWage('guard');
 if(cash.available-cost<Math.max(20,newPayroll*2))return note('waiting','Waiting for spare kingdom gold; wages and reserves are protected.','payroll',candidate.id)||changed;
 if(candidate.rest<60){
  let resting=false;
  if(candidate.job!=='rest'){const i=d.residents.indexOf(candidate);accrueResidentWages(d,i,at);candidate.job='rest';candidate.assignedAt=at;candidate.workCredit=0;d.steward.events.push({at,resident:candidate.id,job:'rest',reason:'Rest before the local defence watch.'});d.steward.events=d.steward.events.slice(-8);resting=true;}
  if(!candidate.restBreak||at>=candidate.restBreak.until){candidate.restBreak={startedAt:at,until:at+residentNapDuration};resting=true;}
  return note('waiting','Resting for guard duty - '+Math.floor(candidate.rest)+'/60 rest.','rest',candidate.id)||changed||resting;
 }
 // The recruiter only consumes a reserved resource worker after all safety checks pass.
 if((!candidate.guard||candidate.guard.recoverAt<=at&&recoveredGuardHealth(candidate.guard,at)>=72)&&(candidate.job==='wood'||candidate.job==='stone')){
  accrueResidentWages(d,d.residents.indexOf(candidate),at);candidate.job='rest';candidate.assignedAt=at;candidate.workCredit=0;
  const recruited=prepareKingdomDefence(d,at,i=>d.residents[i]===candidate&&available(i),{shift,limit:Math.min(guardLimit,d.residents.filter(w=>w.job==='guard').length+1),reason:'Equip the rested recruit for local allied defence.'});
  guard=ready();if(guard){note('ready','Local guard ready at supplies.',undefined,guard.id);return true;}if(recruited)return true;
 }
 return note('waiting','Waiting for a healthy guard whose shift covers the defence.','health',candidate.id)||changed;
}
