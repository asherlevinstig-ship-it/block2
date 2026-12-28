import {quarryDefenceNotice} from './quarry-defence-model';
import {marketDayNotice} from './market-day';
import {neighbourBuildingNotice} from './neighbour-building';
import {currentFirstMeal} from './starting-meal';
import {kitchenGrowthResult} from './kitchen-welcome';
import {foodRecoveryNotice} from './food-recovery';
import {buildingUpgradeNotice,stewardUpgradeStartNotice} from './steward-building-upgrades';
import {newcomerWorkNotice} from './newcomer-work-notice';
import {kingdomGrowthNotice} from './kingdom-growth-notice';
import {hasIslandBuilding} from './island-planning';
import type {IslandDevelopment} from './island-development';
import {namedHouseholdArrival} from './household-arrival-cue';
import {kingdomPopulation} from './kingdom-population';
import {householdGuestNames} from './household-settlement';
export const householdNoticeDuration=8000;
/** Result banners are brief events. Saved inspection/departure animation may continue independently. */
export function householdNotice(d:IslandDevelopment,now:number,ownIsland=false){
 const defence=quarryDefenceNotice(d,now);if(defence)return defence;
 const recovery=ownIsland?foodRecoveryNotice(d,now):undefined;
 if(recovery)return recovery;
 const arrival=ownIsland?namedHouseholdArrival(d,now,householdNoticeDuration):undefined;
 if(arrival){
  const names=arrival.names.join(' & ');
  const growth=d.population.kitchenWelcome?.arrivedAt===arrival.joinedAt?kitchenGrowthResult(d):undefined;
  return {id:arrival.id,text:names+(arrival.names.length===1?' has arrived':' have arrived')+' | Population '+kingdomPopulation(d).total+(growth?' · '+growth:'')};
 }
 const meal=currentFirstMeal(d);
 if(ownIsland&&meal){
  const served=meal.served;
  if(served&&now>=served.at&&now<served.at+householdNoticeDuration){
   const count=served.diners.length;
   return {id:'first-meal-served:'+served.at,text:'First meal served · '+count+(count===1?' neighbour ate':' neighbours ate')};
  }
  if(!served&&now>=meal.at&&now<meal.at+householdNoticeDuration)
   return {id:'first-meal-started:'+meal.at,text:'First meal · The neighbours are heading to the Kitchen.'};
 }
 const fair=ownIsland?marketDayNotice(d,now):undefined;if(fair)return fair;
 const contribution=ownIsland?neighbourBuildingNotice(d,now):undefined;if(contribution)return contribution;
 const upgrade=(ownIsland?stewardUpgradeStartNotice(d,now):undefined)??buildingUpgradeNotice(d,now);if(upgrade)return upgrade;const visit=d.population.visit;const growth=kingdomGrowthNotice(d,now,householdNoticeDuration,ownIsland&&visit?.starter&&visit.outcome==='accepted'?visit.decideAt:undefined);if(growth)return growth;const job=newcomerWorkNotice(d,now);if(job)return job;const p=d.population,v=[p.leaving,p.visit].find(v=>v&&now>=v.startAt&&now<v.endAt);if(v){const at=v.outcome==='leaving'||v.outcome==='visiting'?v.startAt:v.decideAt;if(now>=at&&now<at+householdNoticeDuration){if((ownIsland&&v.starter&&v.outcome!=='declined')||((ownIsland||d.steward.enabled)&&v.outcome==='accepted'))return;if(v.outcome==='declined'&&(v.reason==='We need a working Kitchen before we can settle.'&&hasIslandBuilding(d,'kitchen')||v.reason==='Food prices exceed our 7 gold meal budget.'&&d.visitors.shelves.kitchen.price<=7))return;return {id:v.outcome+':'+v.startAt,text:v.outcome==='accepted'?(v.starter?householdGuestNames(v).join(' & ')+' have arrived at the public mooring.':'New residents · '+v.reason):v.outcome==='declined'?'Settlers declined · '+v.reason:v.outcome==='leaving'?'A household is leaving · '+v.reason:householdGuestNames(v).join(' & ')+(v.starter?' · Ferry arriving at the public mooring':v.priority?' · Touring homes, food shops and neighbours · Values '+v.priority:' · Inspecting a cottage and the Kitchen')};}}if(p.unhappyTicks&&now>=p.lastAt&&now<p.lastAt+householdNoticeDuration)return {id:'warning:'+p.lastAt,text:'Household warning · Review food and happiness in Kingdom needs.'};}
