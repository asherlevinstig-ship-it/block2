import {bakeryGrainReserve,bakeryProductionGoal,breadworksCapacity,millableGrain,millGrainReserve} from './breadworks';
import {discoveredDeposit} from './island-deposits';
import {islandCottages,type IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {farmhouseReady} from './farmhouse';
import {kingdomPopulation} from './kingdom-population';
import {routinePhase} from './resident-schedules';
import {worldDayDurationMs} from './day-night';
import {townUpgradeComplete} from './town-upgrades-model';
import {migrationDuration,residentPresent} from './kingdom';
import {residentName} from './resident-migration-model';

export function bakerySupplyPlan(d:IslandDevelopment,at:number){
 if(!hasIslandBuilding(d,'bakery')||d.bread>=bakeryProductionGoal(d,at))return;
 if(d.bread>breadworksCapacity(d,'bread')-4)return {stage:'storage' as const};
 if(d.flour>=2)return {stage:'bake' as const};
 if(!hasIslandBuilding(d,'mill'))return {stage:'mill-needed' as const};
 if(millableGrain(d)>=2)return {stage:'mill' as const};
 if(farmhouseReady(d)||discoveredDeposit(d,'farmer')?.special)return {stage:'grow' as const};
 const cargo=d.steward.contracts?.cargo;
 if(cargo?.good==='grain')return {stage:'inbound' as const};
 if(d.steward.enabled&&d.steward.contracts?.enabled&&hasIslandBuilding(d,'airship-dock'))
  return {stage:'import' as const,grainTarget:bakeryGrainReserve(d,at)};
 return {stage:'grain-needed' as const};
}

/** Use the final eight minutes of the outgoing shift to prepare the next baking cycle. */
export function bakeryShiftSupply(d:IslandDevelopment,at:number){
 if(!d.steward.enabled||!d.schedulesStartedAt||at<d.schedulesStartedAt||
  !hasIslandBuilding(d,'mill')||!hasIslandBuilding(d,'bakery'))return;
 const shift=(['day','night'] as const).find(shift=>{
  const phase=routinePhase(shift,at);
  if(phase.phase!=='work')return false;
  // Midnight splits the night routine without actually ending the shift.
  const following=routinePhase(shift,Math.ceil(phase.next)+1);
  const shiftEnd=following.phase==='work'?following.next:phase.next;
  return shiftEnd-at<=worldDayDurationMs/5;
 });
 if(!shift)return;
 const mouths=kingdomPopulation(d).foodPerBreak;
 const expectedBreadUse=Math.ceil(Math.max(0,mouths*2-d.meals)/2);
 const demand=Math.max(0,bakeryProductionGoal(d,at)+expectedBreadUse-d.bread);
 if(!mouths&&!demand)return;
 const batch=townUpgradeComplete(d,'bakery')?4:2;
 const flourTarget=Math.min(8,Math.max(batch,Math.ceil(demand/4)*2));
 const reserve=millGrainReserve(d);
 const grainTarget=reserve+Math.min(8,Math.max(batch,Math.ceil((flourTarget-d.flour)/2)*2));
 if(d.flour<flourTarget&&millableGrain(d)>=2)return {job:'miller' as const,shift,flourTarget,grainTarget};
 if(d.survey.grain<grainTarget&&reserve>0)return {job:'farmer' as const,shift,flourTarget,grainTarget};
}

export function bakerySupplyNote(d:IslandDevelopment,at:number){
 if(!d.steward.enabled)return '';
 const plan=bakerySupplyPlan(d,at);
 const handoff=bakeryShiftSupply(d,at);
 if(handoff&&(!plan||plan.stage==='bake')){
  const job=handoff.job;
  const worker=d.residents.findIndex((w,i)=>w.shift===handoff.shift&&w.job===job&&residentPresent(d,i)&&w.migration!=='departing'&&
   (w.migration!=='arriving'||at-w.migrationAt>=migrationDuration));
  const helping=(d.population.citizens??[]).find(c=>{
   const task=c.work?.task;
   return task?.job===job&&task.startedAt<=at&&at<task.endsAt&&(job!=='farmer'||task.target==='farmhouse');
  });
  const who=worker<0?helping?.name:residentName(d,worker,islandCottages[worker].resident);
  const ingredient=job==='miller'?'Flour':'Grain';
  const action=job==='miller'?'mill more':'grow more';
  return ingredient+' may run low next shift. '+(who?who+' is assigned to '+action+'.':'Waiting for an available '+job+'.');
 }
 if(!plan)return '';
 if(plan.stage==='storage')return 'The Bakery needs room for four loaves before it can bake again.';
 if(plan.stage==='mill-needed')return 'The Bakery needs flour. Build a Mill to supply it.';
 if(plan.stage==='inbound')return 'The Mill needs grain. A shipment is on its way.';
 if(plan.stage==='import')return d.steward.contracts?.status.startsWith('Imports paused')
  ?'The Mill needs grain. The import budget is on hold.'
  :'The Mill needs grain. I’ll look for a supplier within your budget.';
 if(plan.stage==='grain-needed')return d.projects.some(p=>p.id==='farmhouse'&&!p.builtAt)
  ?'The Mill needs grain. The Farmhouse is still being built.'
  :'The Mill needs grain. A Farmhouse or grain imports can supply it.';
 const job=plan.stage==='grow'?'farmer':plan.stage==='mill'?'miller':'baker';
 const worker=d.residents.findIndex((w,i)=>w.job===job&&residentPresent(d,i)&&w.migration!=='departing'&&
  (w.migration!=='arriving'||at-w.migrationAt>=migrationDuration));
 const citizen=(d.population.citizens??[]).find(c=>{
  const task=c.work?.task;
  return task?.job===job&&task.startedAt<=at&&at<task.endsAt&&(job!=='farmer'||task.target==='farmhouse');
 });
 const name=worker>=0?residentName(d,worker,islandCottages[worker].resident):citizen?.name;
 if(plan.stage==='grow'){
  const reason=millGrainReserve(d)&&d.survey.grain>=2&&millableGrain(d)<2
   ?'Keeping 2 grain in reserve until the next harvest.':'The Mill needs grain.';
  return reason+' '+(name?name+' is assigned to grow it.':'Waiting for an available farmer.');
 }
 if(plan.stage==='mill')return name?'The Bakery needs flour. '+name+' is assigned to mill it.':'The Bakery needs flour. Waiting for an available miller.';
 return name?'Flour is ready. '+name+' is assigned to bake more bread.':'Flour is ready. Waiting for an available baker.';
}

/** Recovery is observed only after the field, flour bin and oven have all recorded real work. */
export function bakeryRecoveryObserved(d:IslandDevelopment,at:number){
 const farm=d.projects.find(p=>p.id==='farmhouse'&&p.builtAt>0&&p.builtAt<=at);
 const bakery=d.breadworks,wheat=d.farmhouse;
 if(!farm||!bakery||!wheat?.harvests)return false;
 return [wheat.harvestAt,bakery.flourAt,bakery.breadAt].every(time=>time>=farm.builtAt&&time<=at);
}
