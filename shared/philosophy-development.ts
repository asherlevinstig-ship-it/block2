import {automaticStewardPlacement} from './steward-siting-model';
import {findStewardSite,noteStewardSite,stewardSitingState} from './steward-siting';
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
 return philosophyBuildingIds.flatMap(id=>{if(hallBuildingLock(d,id)||d.projects.some(p=>p.id===id)||requiredHallTier(id)>townHallTier(d)||d.steward.philosophyDevelopment?.declined.includes(id)||d.steward.philosophyDevelopment?.plans.some(p=>p.id===id))return [];const support=cards.map(card=>({card,score:philosophyBuildingWeights[card]?.[id]??0})).filter(c=>c.score>0).sort((a,b)=>b.score-a.score||a.card.localeCompare(b.card));return support.length?[{id,card:support[0].card,score:support.reduce((n,c)=>n+c.score,0)+(id==='tavern'&&sustainedLeisureDemand(d,at).company?40:0)}]:[];}).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
}
export function activePhilosophyProject(d:IslandDevelopment){return d.steward.philosophyDevelopment?.plans.slice().reverse().find(p=>!p.outcomeAt&&d.projects.some(b=>b.id===p.id));}
export function philosophyDevelopmentLine(d:IslandDevelopment){const p=activePhilosophyProject(d)??d.steward.philosophyDevelopment?.proposal;return p?'Next: '+philosophyProjectLabel(p):'';}
export function philosophyMetric(d:IslandDevelopment,id:string){return id==='school'?(d.school?.taught??0):id==='inn'?(d.inn?.stays??0):id==='guard-post'?d.residents.filter((w,i)=>residentPresent(d,i)&&w.job==='guard'&&w.guard&&(w.guard.health??0)>0).length:0;}
export function observePhilosophyProjects(d:IslandDevelopment,at:number){for(const p of d.steward.philosophyDevelopment?.plans??[]){if(p.outcomeAt)continue;const built=d.projects.find(b=>b.id===p.id&&projectComplete(b));if(!built||at<p.at||built.builtAt>at)continue;if(p.baseline===undefined){p.baseline=philosophyMetric(d,p.id);p.baselineGold=p.id==='inn'?d.inn?.income??0:0;}p.amount=Math.max(p.amount??0,Math.max(0,philosophyMetric(d,p.id)-p.baseline));p.gold=Math.max(p.gold??0,p.id==='inn'?Math.max(0,(d.inn?.income??0)-(p.baselineGold??0)):0);if(!['school','inn','guard-post'].includes(p.id)||p.amount>0){p.outcomeAt=at;d.steward.philosophyDevelopment!.nextAt=Math.max(d.steward.philosophyDevelopment!.nextAt,at+philosophyDevelopmentInterval);}}}
/** Successful validated placement, by owner or Steward, commissions the same project. */
export function commissionPhilosophyProject(d:IslandDevelopment,id:string,at:number){const state=d.steward.philosophyDevelopment,p=state?.proposal;if(!state||!p||p.id!==id||!d.projects.some(b=>b.id===id))return false;state.plans.push({...p,at,baseline:philosophyMetric(d,id),baselineGold:id==='inn'?d.inn?.income??0:0,amount:0,gold:0});state.plans=state.plans.slice(-64);delete state.proposal;d.steward.nextAt=at;return true;}
export function planPhilosophyDevelopment(d:IslandDevelopment,at:number){
 observePhilosophyProjects(d,at);const s=d.steward;const current=activePhilosophyProject(d);if(current)return;
 let old=s.philosophyDevelopment?.proposal;
 if(old&&(!s.cards?.includes(old.card)||s.philosophyDevelopment?.declined.includes(old.id)||d.projects.some(p=>p.id===old!.id)||hallBuildingLock(d,old.id))){if(s.siting?.blocked?.id===old.id)delete s.siting.blocked;delete s.philosophyDevelopment!.proposal;s.philosophyDevelopment!.nextAt=at;old=undefined;}
 if(old&&!automaticStewardPlacement(d))return {...old,name:islandBuildingTypes.find(t=>t.id===old!.id)!.name};
 const workers=d.residents.filter((w,i)=>residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration));
 if(!s.enabled||!s.initializedAt||at<s.initializedAt||!s.enterprise?.startedAt||at<s.enterprise.startedAt||!d.kingdom.startedAt||!d.economy.startedAt||!hallBuilt(d)||essentialInfrastructurePending(d)||d.kingdom.founding?.opening&&!d.kingdom.founding.opening.ack||workers.length<3||builderSites(d).length||(!old||s.siting?.blocked?.id===old.id)&&at<(s.philosophyDevelopment?.nextAt??0)||!workers.some(w=>!s.locks.includes(w.id)&&w.job!=='guard'))return;
 const cash=kingdomCashPosition(d),demand=kingdomPopulation(d).foodPerBreak;
 // Six current paydays plus a startup margin protect the operating economy.
 if(cash.low||cash.arrears||cash.available<Math.max(120,cash.payroll*6+36)||d.meals+d.bread*2<Math.max(demand+1,Math.min(mealCapacity(d),demand*2))||workers.some(w=>w.hunger<60||w.rest<25))return;
 const choices=old?[old]:philosophyDevelopmentChoices(d,at);if(!choices.length)return;
 const state=s.philosophyDevelopment??={nextAt:0,declined:[],plans:[]};state.nextAt=at+philosophyDevelopmentInterval;
 const choice=choices[0],p:PhilosophyProject=old??{id:choice.id,card:choice.card,at};state.proposal=p;
 if(automaticStewardPlacement(d)){
  const site=findStewardSite(d,p.id);
  if(!site){stewardSitingState(d).blocked={id:p.id,at};state.nextAt=at+60000;return {...p,name:islandBuildingTypes.find(t=>t.id===p.id)!.name};}
  d.projects.push({id:p.id,...site,wood:0,stone:0,builtAt:0,placedAt:at});
  fundInitiativeBuilding(d,at);noteStewardSite(d,p.id,site,at);commissionPhilosophyProject(d,p.id,at);
 }
 return {...p,name:islandBuildingTypes.find(t=>t.id===p.id)!.name};
}
