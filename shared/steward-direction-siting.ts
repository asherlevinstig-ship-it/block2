import {essentialInfrastructurePending,essentialBuildings} from './steward-essentials';
import {hallBuilt,type IslandDevelopment} from './island-development';
import {islandBuildingTypes} from './island-planning';
import {builderSites} from './resident-building';
import {kingdomCashPosition} from './kingdom-finance';
import {kingdomPopulation} from './kingdom-population';
import {residentPresent,migrationDuration} from './kingdom';
import {directionProjectReady} from './direction-project';
import {automaticStewardPlacement} from './steward-siting-model';
import {findStewardSite,noteStewardSite,stewardSitingState} from './steward-siting';
import {commissionPhilosophyProject} from './philosophy-development';

/** Existing direction goals use the same validated, material-funded sites as manual placement. */
export function planStewardDirectionSite(h:{wood:number},d:IslandDevelopment,at:number){
 const s=d.steward,p=s.directionProject;
 if(!automaticStewardPlacement(d)||!s.enabled||!s.initializedAt||at<s.initializedAt||!s.enterprise?.startedAt||at<s.enterprise.startedAt||!d.kingdom.startedAt||!d.economy.startedAt||!hallBuilt(d)||!p||p.completedAt||builderSites(d).length||d.kingdom.founding?.opening&&!d.kingdom.founding.opening.ack)return;
 const workers=d.residents.filter((w,i)=>residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration));
 const cash=kingdomCashPosition(d),food=kingdomPopulation(d).foodPerBreak;
 if(workers.length<2||!workers.some(w=>!s.locks.includes(w.id)&&w.job!=='guard')||workers.some(w=>w.hunger<60||w.rest<25)||cash.low||cash.arrears||cash.available<Math.max(60,cash.payroll*4+24)||d.meals+d.bread*2<food+1)return;
 let id=p.target;
 if(directionProjectReady(d,id)){
  if(p.direction!=='military'||d.projects.some(b=>b.id==='blacksmith'))return;id='blacksmith';
 }
 if(essentialInfrastructurePending(d)&&!essentialBuildings.some(v=>v===id))return;
 if(s.siting?.blocked?.id===id&&at-s.siting.blocked.at<60000)return;
 if(d.projects.some(b=>b.id===id)||id.startsWith('home:')&&id!=='home:new'||s.philosophyDevelopment?.declined.some(v=>v===id)||id.startsWith('cottage:')&&d.cottages.find(c=>'cottage:'+c.id===id)?.cancelled)return;
 const site=findStewardSite(d,id);if(!site){stewardSitingState(d).blocked={id,at};return;}
 if(id.startsWith('cottage:')){
  const cottage=d.cottages.find(c=>'cottage:'+c.id===id);if(!cottage)return;cottage.layout=site;delete cottage.cancelled;
 }else if(id==='home:new'){
  const housing=d.population.housing??={sequence:0,homes:[]};id='home:'+(++housing.sequence);housing.homes.push({id,...site,wood:0,stone:0,builtAt:0,placedAt:at});p.target=id;
  d.population.workforce??={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};
 }else{
  const type=islandBuildingTypes.find(t=>t.id===id);if(!type)return;d.projects.push({id:type.id,...site,wood:0,stone:0,builtAt:0,placedAt:at});commissionPhilosophyProject(d,id,at);
 }
 noteStewardSite(d,id,site,at,'direction');return {id,...site};
}
