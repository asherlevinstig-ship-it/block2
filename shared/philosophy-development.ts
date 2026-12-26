import {hallBuildingLock} from './hall-growth-model';
import {sustainedLeisureDemand} from './leisure-demand';
import {hallBuilt,type IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {kingdomPopulation} from './kingdom-population';
import {kingdomCashPosition} from './kingdom-finance';
import {builderSites} from './resident-building';
import {placementReason,projectComplete,islandBuildingTypes} from './island-planning';
import {requiredHallTier,townHallTier} from './island-hall-upgrades';
import {mealCapacity} from './island-food';
import {essentialInfrastructurePending} from './steward-essentials';
import {queueConstructionRoad} from './construction-roads';
import {fundInitiativeBuilding} from './resident-initiatives-model';
import {philosophyBuildingIds,philosophyBuildingWeights,philosophyProjectLabel,type PhilosophyProject} from './philosophy-development-model';

export const philosophyDevelopmentInterval=15*60000;
/** Only eligible unlocked buildings are ranked. Mixed cards add preferences;
 * the strongest actual contributor explains the chosen building. */
export function philosophyDevelopmentChoices(d:IslandDevelopment,at=Date.now()){
 const cards=[...new Set(d.steward.cards?.filter(c=>c!=null)??[])];
 return philosophyBuildingIds.flatMap(id=>{if(hallBuildingLock(d,id)||d.steward.directionProject?.target===id&&!d.steward.directionProject.completedAt||d.projects.some(p=>p.id===id)||requiredHallTier(id)>townHallTier(d)||d.steward.philosophyDevelopment?.declined.includes(id)||d.steward.philosophyDevelopment?.plans.some(p=>p.id===id))return [];const support=cards.map(card=>({card,score:philosophyBuildingWeights[card]?.[id]??0})).filter(c=>c.score>0).sort((a,b)=>b.score-a.score||a.card.localeCompare(b.card));return support.length?[{id,card:support[0].card,score:support.reduce((n,c)=>n+c.score,0)+(id==='tavern'&&sustainedLeisureDemand(d,at).company?40:0)}]:[];}).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
}
export function activePhilosophyProject(d:IslandDevelopment){return d.steward.philosophyDevelopment?.plans.slice().reverse().find(p=>d.projects.some(b=>b.id===p.id&&!projectComplete(b)));}
export function philosophyDevelopmentLine(d:IslandDevelopment){const p=activePhilosophyProject(d);return p?'Next: '+philosophyProjectLabel(p):'';}
export function planPhilosophyDevelopment(d:IslandDevelopment,at:number){
 const s=d.steward,workers=d.residents.filter((w,i)=>residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration));
 if(!s.enabled||!s.initializedAt||at<s.initializedAt||!s.enterprise?.startedAt||at<s.enterprise.startedAt||!d.kingdom.startedAt||!d.economy.startedAt||!hallBuilt(d)||essentialInfrastructurePending(d)||d.kingdom.founding?.opening&&!d.kingdom.founding.opening.ack||workers.length<3||builderSites(d).length||at<(s.philosophyDevelopment?.nextAt??0)||!workers.some(w=>!s.locks.includes(w.id)&&w.job!=='guard'))return;
 const cash=kingdomCashPosition(d),demand=kingdomPopulation(d).foodPerBreak;
 // Six current paydays plus a startup margin protect the operating economy.
 if(cash.low||cash.arrears||cash.available<Math.max(120,cash.payroll*6+36)||d.meals+d.bread*2<Math.max(demand+1,Math.min(mealCapacity(d),demand*2))||workers.some(w=>w.hunger<60||w.rest<25))return;
 const choices=philosophyDevelopmentChoices(d,at);if(!choices.length)return;
 const state=s.philosophyDevelopment??={nextAt:0,declined:[],plans:[]};state.nextAt=at+philosophyDevelopmentInterval;
 const points:{x:number;z:number}[]=[];for(let x=-34;x<=38;x+=6)for(let z=670;z<=730;z+=6)points.push({x,z});points.sort((a,b)=>Math.hypot(a.x-8,a.z-700)-Math.hypot(b.x-8,b.z-700));
 for(const choice of choices)for(const point of points)for(const rotation of [0,1])if(!d.decor.some(v=>Math.abs(v.x-point.x)<8&&Math.abs(v.z-point.z)<8)&&!placementReason(d,choice.id,point.x,point.z,rotation)){
  const p:PhilosophyProject={id:choice.id,card:choice.card,at};d.projects.push({id:p.id,...point,rotation,wood:0,stone:0,builtAt:0,placedAt:at});state.plans.push(p);fundInitiativeBuilding(d,at);queueConstructionRoad(d,p.id,at);return {...p,name:islandBuildingTypes.find(t=>t.id===p.id)!.name};
 }
}
