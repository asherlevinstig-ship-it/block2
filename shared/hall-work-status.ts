import {dungeonBreakShelter} from './dungeon-threat-model';
import type {IslandDevelopment} from './island-development';
import {hallConstructionSite,hallConstructionKey} from './hall-construction';
import {builderSite} from './resident-building';
import {residentPresent} from './kingdom';
import {residentOnDuty} from './resident-schedules';
import {residentMealBreak} from './island-food';
import {residentName} from './resident-migration-model';
import {islandCottages} from './island-development';
import {raidShelter} from './kingdom-raid-model';

export function assignedHallBuilders(d:IslandDevelopment,wood:number){return d.residents.flatMap((w,i)=>residentPresent(d,i)&&w.job==='build'&&(w.buildSite===hallConstructionKey||builderSite(d,i,wood)?.key===hallConstructionKey)?[i]:[]);}
export function hallBuilderReady(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];return residentOnDuty(d,i,at)&&!residentMealBreak(d,i,at)&&!(w.buildReason?.startsWith('Route blocked'))&&w.hunger>=25&&w.rest>=20;}
export function hallReliefNeeded(d:IslandDevelopment,wood:number,at:number){
 if(!hallConstructionSite(d)||(raidShelter(d.raid,at)||!!dungeonBreakShelter(d.dungeon,at)))return false;
 const crew=assignedHallBuilders(d,wood);return crew.length>0&&!crew.some(i=>hallBuilderReady(d,i,at))&&crew.some(i=>!d.residents[i].buildReason?.startsWith('Route blocked'));
}
export function hallWorkStatus(d:IslandDevelopment,wood:number,at=Date.now()){
 const site=hallConstructionSite(d),crew=site?assignedHallBuilders(d,wood):[],active=crew.filter(i=>hallBuilderReady(d,i,at)),helpers=(d.population.citizens??[]).filter(c=>c.work?.task?.job==='build'&&c.work.task.target===hallConstructionKey&&c.work.task.startedAt<=at&&c.work.task.endsAt>at);
 const names=active.map(i=>residentName(d,i,islandCottages[i].resident)).concat(helpers.map(c=>c.name));
 if(!site)return {phase:'complete',label:'Complete',detail:'New buildings unlocked.',working:0};
 if((raidShelter(d.raid,at)||!!dungeonBreakShelter(d.dungeon,at)))return {phase:'break',label:'Sheltering',detail:'Work resumes when the island is safe.',working:0};
 if(!names.length){
  if(crew.some(i=>d.residents[i].buildReason?.startsWith('Route blocked')))return {phase:'blocked',label:'Route blocked',detail:'Clear the route to the Town Hall.',working:0};
  return crew.length?{phase:'break',label:'Taking a break',detail:d.steward.enabled?'The Steward is arranging cover.':'The crew will resume after rest.',working:0}:{phase:'waiting',label:'Waiting for builders',detail:d.steward.enabled?'The Steward is finding an available builder.':'Turn on Steward help or assign a builder.',working:0};
 }
 const delivering=site.wood<site.needWood||site.stone<site.needStone;
 return {phase:delivering?'delivering':'building',label:delivering?'Delivering':'Building',detail:names.join(', ')+(crew.length>active.length?' · Covering a break':''),working:names.length};
}
