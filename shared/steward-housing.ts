import {automaticStewardPlacement} from './steward-siting-model';
import {stewardPlacementReason} from './steward-siting';
import {canPlanStartingCottage} from './starting-cottage';
import {islandRoadKeys} from './island-paths';
import {demandHouseholdJob} from './demand-employment';
import {settlerHome} from './household-settlement';
import {islandCottages,islandCottageSites,cottageBuilt,cottagePlaced,cottageUnlocked,hallBuilt,type IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {kingdomPopulation} from './kingdom-population';
import {kingdomCashPosition} from './kingdom-finance';
import {builderSites} from './resident-building';
import {placementReason,hasIslandBuilding} from './island-planning';
import {queueConstructionRoad} from './construction-roads';
import {mealCapacity} from './island-food';

/** Prepare one real housing blueprint. Existing workers must gather and contribute every material. */
export function planStewardHousing(d:IslandDevelopment,at:number){
 const roads=[...islandRoadKeys(d)].map(key=>{const [x,z]=key.split(',').map(Number);return {x,z};}),roadDistance=(p:{x:number;z:number})=>Math.min(...roads.map(r=>Math.hypot(p.x-r.x,p.z-r.z)));
 const s=d.steward,settled=d.residents.map((w,i)=>({w,i})).filter(({w,i})=>residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration));
 const firstNeighbour=settled.length===1&&!!d.kingdom.founding?.opening?.ack&&!hasIslandBuilding(d,'kitchen')&&!hasIslandBuilding(d,'bakery');
 if(!s.enabled||!automaticStewardPlacement(d)||!s.initializedAt||at<s.initializedAt||!hallBuilt(d)||!d.economy.startedAt||(settled.length<2&&!firstNeighbour)||d.kingdom.founding?.opening&&!d.kingdom.founding.opening.ack||builderSites(d).length)return;
 const cash=kingdomCashPosition(d),food=kingdomPopulation(d).foodPerBreak;
 // Prefer two meal breaks in reserve, but do not demand more than a full
 // pantry can hold. Still require a whole current break plus the newcomer.
 const foodBuffer=Math.max(2,food+1,Math.min(food*2,mealCapacity(d)));
 if(cash.low||cash.arrears||cash.available<cash.payroll*2+20||(!firstNeighbour&&d.meals+d.bread*2<foodBuffer)||settled.some(({w})=>w.hunger<=35||w.rest<20)||!settled.some(({w})=>!s.locks.includes(w.id)&&w.job!=='guard'))return;
 if(d.cottages.some((c,i)=>cottageBuilt(c)&&!d.residents[i].present)||d.residents.some(w=>!!w.incoming))return;
 const index=d.cottages.findIndex((c,i)=>cottageUnlocked(d,i)&&!c.cancelled&&!cottageBuilt(c)&&!cottagePlaced(d,i));if(index<0){
  if(canPlanStartingCottage(d)||s.recruitment?.housingPaused||!demandHouseholdJob(d,at)||d.hall.tier<2||at<(s.recruitment?.nextHomeAt??0)||settlerHome(d,d.population.households)||cash.available<Math.max(120,cash.payroll*6+60)||d.population.visit&&d.population.visit.endAt>at)return;
  const points=[];for(let x=-34;x<=38;x+=6)for(let z=670;z<=730;z+=6)points.push({x,z});points.sort((a,b)=>roadDistance(a)-roadDistance(b)||Math.hypot(a.x-8,a.z-700)-Math.hypot(b.x-8,b.z-700));
  for(const p of points)for(const rotation of [0,1])if(!d.decor.some(v=>Math.abs(v.x-p.x)<8&&Math.abs(v.z-p.z)<8)&&!stewardPlacementReason(d,'home:new',p.x,p.z,rotation)){const housing=d.population.housing??={sequence:0,homes:[]},id='home:'+(++housing.sequence);housing.homes.push({id,...p,rotation,wood:0,stone:0,builtAt:0,placedAt:at});d.population.workforce??={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};const r=s.recruitment??={nextHomeAt:0,homes:[],hires:[]};r.nextHomeAt=at+1800000;r.homes=[...r.homes,{id,at}].slice(-16);queueConstructionRoad(d,id,at);return {id,name:'Worker cottage',...p,rotation};}return;
 }
 const c=islandCottageSites(d)[index],id='cottage:'+c.id,base=c.z>600?{x:c.x,z:c.z}:{x:8+(index%2?24:-24),z:726};
 const candidates=[base,{x:base.x-8,z:base.z},{x:base.x+8,z:base.z},{x:base.x,z:base.z-10},{x:base.x,z:base.z+10},{x:-16,z:732},{x:32,z:726},{x:-22,z:678}];
 // Later plots have no fixed island position. Search a bounded inland grid when
 // their preferred sites are blocked, rather than abandoning every later home.
 const fallback=[];for(let x=-34;x<=38;x+=6)for(let z=670;z<=730;z+=6)fallback.push({x,z});fallback.sort((a,b)=>Math.hypot(a.x-base.x,a.z-base.z)-Math.hypot(b.x-base.x,b.z-base.z));
 for(const p of [...candidates,...fallback].sort((a,b)=>roadDistance(a)-roadDistance(b)||Math.hypot(a.x-base.x,a.z-base.z)-Math.hypot(b.x-base.x,b.z-base.z)))for(const rotation of [0,1])if(!d.decor.some(v=>Math.abs(v.x-p.x)<(rotation?3.5:4)+3&&Math.abs(v.z-p.z)<(rotation?4:3.5)+3)&&!stewardPlacementReason(d,id,p.x,p.z,rotation)){
  d.cottages[index].layout={...p,rotation};queueConstructionRoad(d,id,at);return {id,name:islandCottages[index].name,...p,rotation};
 }
}
