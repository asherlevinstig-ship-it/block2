import type {IslandDevelopment} from './island-development';
import {builderSites} from './resident-building';
import {islandBuildingTypes,projectComplete,hasIslandBuilding} from './island-planning';
import {cottageBuilt,islandCottageSites} from './island-development';
import {citizenHouseComplete} from './citizen-housing-model';
import {kingdomFoodPlan} from './kingdom-food-plan';

function project(d:IslandDevelopment,id:string){
 const building=d.projects.find(p=>p.id===id);
 if(building){const type=islandBuildingTypes.find(t=>t.id===id)!;return {name:type.name,progress:building.wood+building.stone,done:projectComplete(building)};}
 const i=d.cottages.findIndex(c=>'cottage:'+c.id===id);
 if(i>=0){const home=d.cottages[i];if(!home.layout&&!home.wood&&!home.builtAt)return;return {name:islandCottageSites(d)[i].name,progress:home.wood,done:cottageBuilt(home)};}
 const home=d.population.housing?.homes.find(p=>p.id===id);
 if(home)return {name:'Neighbourhood Cottage',progress:home.wood+home.stone,done:citizenHouseComplete(home)};
}

/** Observe real food and construction outcomes on the existing Steward clock. */
export function observeFoodRecovery(d:IslandDevelopment,at:number){
 if(!d.steward.enabled)return;
 const food=kingdomFoodPlan(d),portions=d.meals+d.bread*2,shortage=portions<Math.max(2,food.demand);
 let recovery=d.steward.foodRecovery;
 if(recovery?.resumedAt&&at<recovery.resumedAt+300000)return;
 if(!recovery||recovery.resumedAt){
  if(!shortage||food.demand===0||!hasIslandBuilding(d,'kitchen')&&!hasIslandBuilding(d,'bakery'))return;
  const site=builderSites(d).find(s=>project(d,s.key));
  if(!site)return;
  recovery=d.steward.foodRecovery={site:site.key,name:site.name,startedAt:at,progress:site.wood+site.stone};
 }
 const site=project(d,recovery.site);
 if(!site){delete d.steward.foodRecovery;return;}
 if(recovery.restoredAt&&shortage){delete recovery.restoredAt;recovery.progress=site.progress;}
 if(!recovery.restoredAt){
  const target=Math.min(food.capacity,Math.max(2,food.demand*2));
  if(portions<target)return;
  recovery.restoredAt=at;recovery.progress=site.progress;
 }
 if(site.done){recovery.resumedAt=at;recovery.finished=true;}
 else if(site.progress>recovery.progress)recovery.resumedAt=at;
}

export function foodRecoveryLine(d:IslandDevelopment,at:number){
 const recovery=d.steward.foodRecovery;
 if(!recovery||at<recovery.startedAt)return '';
 if(!d.steward.enabled&&!recovery.resumedAt)return 'Steward paused. Turn on help to manage the shortage.';
 if(!recovery.resumedAt&&!hasIslandBuilding(d,'kitchen')&&!hasIslandBuilding(d,'bakery'))return 'We need a Kitchen or Bakery to restore meals.';
 if(recovery.resumedAt&&d.meals+d.bread*2<Math.max(2,kingdomFoodPlan(d).demand))return 'Food is running low again. I’m prioritising meals.';
 if(recovery.resumedAt)return at<recovery.resumedAt+300000?
  recovery.finished?'Food restored. '+recovery.name+' is ready.':'Food restored. Builders are back at work.':'';
 return recovery.restoredAt?'Meals are ready. Waiting for building work to resume.':'Food is running low. I’m prioritising meals before construction.';
}

export function foodRecoveryNotice(d:IslandDevelopment,at:number){
 const recovery=d.steward.foodRecovery;
 if(!recovery?.resumedAt||at<recovery.resumedAt||at>=recovery.resumedAt+8000)return;
 if(d.meals+d.bread*2<Math.max(2,kingdomFoodPlan(d).demand))return;
 return {id:'food-recovery:'+recovery.startedAt,text:foodRecoveryLine(d,at)};
}
