import {bakeryGrainReserve,bakeryProductionGoal,breadworksCapacity} from './breadworks';
import {discoveredDeposit} from './island-deposits';
import {islandCottages,type IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {farmhouseReady} from './farmhouse';
import {migrationDuration,residentPresent} from './kingdom';
import {residentName} from './resident-migration-model';

export function bakerySupplyPlan(d:IslandDevelopment,at:number){
 if(!hasIslandBuilding(d,'bakery')||d.bread>=bakeryProductionGoal(d,at))return;
 if(d.bread>breadworksCapacity(d,'bread')-4)return {stage:'storage' as const};
 if(d.flour>=2)return {stage:'bake' as const};
 if(!hasIslandBuilding(d,'mill'))return {stage:'mill-needed' as const};
 if(d.survey.grain>=2)return {stage:'mill' as const};
 if(farmhouseReady(d)||discoveredDeposit(d,'farmer')?.special)return {stage:'grow' as const};
 const cargo=d.steward.contracts?.cargo;
 if(cargo?.good==='grain')return {stage:'inbound' as const};
 if(d.steward.enabled&&d.steward.contracts?.enabled&&hasIslandBuilding(d,'airship-dock'))
  return {stage:'import' as const,grainTarget:bakeryGrainReserve(d,at)};
 return {stage:'grain-needed' as const};
}

export function bakerySupplyNote(d:IslandDevelopment,at:number){
 if(!d.steward.enabled)return '';
 const plan=bakerySupplyPlan(d,at);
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
 if(plan.stage==='grow')return name?'The Mill needs grain. '+name+' is assigned to grow it.':'The Mill needs grain. Waiting for an available farmer.';
 if(plan.stage==='mill')return name?'The Bakery needs flour. '+name+' is assigned to mill it.':'The Bakery needs flour. Waiting for an available miller.';
 return name?'Flour is ready. '+name+' is assigned to bake more bread.':'Flour is ready. Waiting for an available baker.';
}
