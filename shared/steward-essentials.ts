import {automaticStewardPlacement} from './steward-siting-model';
import {stewardPlacementReason} from './steward-siting';
import {policyGuardOreTarget} from './defence-readiness';
import {localSpecialistJob} from './kingdom-specialities';
import {hallPreparationCost} from './hall-preparation';
import {upgradeQuarryOrder} from './town-upgrades';
import {hallBuilt,type IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {kingdomCashPosition} from './kingdom-finance';
import {builderSites} from './resident-building';
import {hasIslandBuilding,placementReason,islandBuildingTypes} from './island-planning';
import {queueConstructionRoad} from './construction-roads';
import {farmhouseReady} from './farmhouse';
import {islandDeposits,recordExtraction} from './island-deposits';
import {fundInitiativeBuilding} from './resident-initiatives-model';

export const essentialBuildings=['vegetable-patch','airship-dock','kitchen'] as const;
export function essentialInfrastructurePending(d:IslandDevelopment){return essentialBuildings.some(id=>!hasIslandBuilding(d,id)&&!(id==='vegetable-patch'&&farmhouseReady(d)));}
export function essentialStoneSurveyNeeded(d:IslandDevelopment){return !!d.resources&&!d.survey.found.includes('quarry')&&(policyGuardOreTarget(d)>d.survey.iron&&localSpecialistJob(d.resources,'ironOre')==='stone'||(hallPreparationCost(d)?.stone??0)>d.stone||!!upgradeQuarryOrder(d)||builderSites(d).some(site=>site.key!=='hall-upgrade'&&site.stone<site.needStone&&d.stone<site.needStone-site.stone));}
/** A paid stone worker spends one normal effort inspecting the actual outcrop.
 * Discovery yields no materials. Placed construction can request it. */
export function inspectEssentialQuarry(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(!d.steward.enabled||d.steward.locks.includes(w.id)||w.job!=='stone'||!essentialStoneSurveyNeeded(d))return false;const site=islandDeposits(d.resources).find(p=>p.id==='quarry');if(!site)return false;d.survey.found.push('quarry');recordExtraction(d,'quarry',w.id,at,'Stone outcrop inspected for essential construction');return true;}

/** Founding is still the player's first Hall, home and delivery. Thereafter the
 * Steward prepares one safe blueprint; ordinary workers pay every material cost. */
export function planStewardEssentials(d:IslandDevelopment,at:number){
 const s=d.steward,settled=d.residents.filter((w,i)=>residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration));
 if(!s.enabled||!automaticStewardPlacement(d)||!s.initializedAt||at<s.initializedAt||!hallBuilt(d)||!d.kingdom.startedAt||!d.economy.startedAt||!s.enterprise?.startedAt||at<s.enterprise.startedAt||!settled.length||d.kingdom.founding?.opening&&!d.kingdom.founding.opening.ack||builderSites(d).length||!settled.some(w=>!s.locks.includes(w.id)&&w.job!=='guard'))return;
 const cash=kingdomCashPosition(d);if(cash.arrears||cash.available<Math.max(24,cash.payroll*2+12))return;
 const id=essentialBuildings.find(id=>!hasIslandBuilding(d,id)&&!(id==='vegetable-patch'&&farmhouseReady(d)));if(!id||s.directionProject?.direction===s.direction&&s.directionProject?.target===id&&!s.directionProject.completedAt||d.projects.some(p=>p.id===id)||s.essentialPlans?.includes(id))return;
 // A second household shares growing and cooking before hunger becomes active.
 if(id==='kitchen'&&settled.length<2)return;
 const base=id==='airship-dock'?{x:-28,z:701}:id==='vegetable-patch'?{x:-34,z:710}:{x:-24,z:684},points=[base];
 for(let x=-34;x<=38;x+=6)for(let z=670;z<=730;z+=6)points.push({x,z});points.sort((a,b)=>Math.hypot(a.x-base.x,a.z-base.z)-Math.hypot(b.x-base.x,b.z-base.z));
 for(const p of points)for(const rotation of [0,1])if(!d.decor.some(v=>Math.abs(v.x-p.x)<8&&Math.abs(v.z-p.z)<8)&&!stewardPlacementReason(d,id,p.x,p.z,rotation)){
  d.projects.push({id,...p,rotation,wood:0,stone:0,builtAt:0,placedAt:at});(s.essentialPlans??=[]).push(id);fundInitiativeBuilding(d,at);queueConstructionRoad(d,id,at);return {id,name:islandBuildingTypes.find(t=>t.id===id)!.name,...p,rotation};
 }
}
