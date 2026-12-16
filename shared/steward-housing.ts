import {islandCottages,islandCottageSites,cottageBuilt,cottagePlaced,cottageUnlocked,hallBuilt,type IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {kingdomPopulation} from './kingdom-population';
import {kingdomCashPosition} from './kingdom-finance';
import {builderSites} from './resident-building';
import {placementReason} from './island-planning';
import {queueConstructionRoad} from './construction-roads';

/** Prepare one real housing blueprint. Existing workers must gather and contribute every material. */
export function planStewardHousing(d:IslandDevelopment,at:number){
 const s=d.steward,settled=d.residents.map((w,i)=>({w,i})).filter(({w,i})=>residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration));
 if(!s.enabled||!s.initializedAt||at<s.initializedAt||!hallBuilt(d)||!d.economy.startedAt||settled.length<2||d.kingdom.founding?.opening&&!d.kingdom.founding.opening.ack||builderSites(d).length)return;
 const cash=kingdomCashPosition(d),food=kingdomPopulation(d).foodPerBreak;
 if(cash.low||cash.arrears||cash.available<cash.payroll*2+20||d.meals+d.bread*2<Math.max(2,food*2)||settled.some(({w})=>w.hunger<=35||w.rest<20)||!settled.some(({w})=>!s.locks.includes(w.id)&&w.job!=='guard'))return;
 if(d.cottages.some((c,i)=>cottageBuilt(c)&&!d.residents[i].present)||d.residents.some(w=>!!w.incoming))return;
 const index=d.cottages.findIndex((c,i)=>cottageUnlocked(d,i)&&!c.cancelled&&!cottageBuilt(c)&&!cottagePlaced(d,i));if(index<0)return;
 const c=islandCottageSites(d)[index],id='cottage:'+c.id,base=c.z>600?{x:c.x,z:c.z}:{x:8+(index%2?24:-24),z:726};
 const candidates=[base,{x:base.x-8,z:base.z},{x:base.x+8,z:base.z},{x:base.x,z:base.z-10},{x:base.x,z:base.z+10},{x:-16,z:732},{x:32,z:726},{x:-22,z:678}];
 for(const p of candidates)for(const rotation of [0,1])if(!placementReason(d,id,p.x,p.z,rotation)){
  d.cottages[index].layout={...p,rotation};queueConstructionRoad(d,id,at);return {id,name:islandCottages[index].name,...p,rotation};
 }
}
