import type {IslandDevelopment} from './island-development';
import {validCitizenHome} from './household-citizens-model';
import {readStartingMeal,type StartingMeal} from './starting-meal-model';
import {projectComplete} from './island-planning';

/** One bounded welcome scene. It never creates settlers or grants meals. */
export type KitchenWelcome={home:string;arrivedAt:number;kitchenBuiltAt:number;supported:boolean;meal?:StartingMeal};
export function readKitchenWelcome(raw:unknown):KitchenWelcome|undefined{
 const v=raw as KitchenWelcome|undefined;
 if(!v||!v.home||!validCitizenHome(v.home)||!Number.isSafeInteger(v.arrivedAt)||v.arrivedAt<=0||
  !Number.isSafeInteger(v.kitchenBuiltAt)||v.kitchenBuiltAt<=0||v.kitchenBuiltAt>v.arrivedAt)return;
 const meal=readStartingMeal(v.meal);
 return {home:v.home,arrivedAt:v.arrivedAt,kitchenBuiltAt:v.kitchenBuiltAt,supported:v.supported===true,
  ...(meal&&meal.at>=v.arrivedAt&&meal.kitchen.builtAt===v.kitchenBuiltAt?{meal}:{})};
}
export function recordKitchenWelcome(d:IslandDevelopment,home:string,at:number){
 const kitchen=d.projects.find(p=>p.id==='kitchen'&&projectComplete(p)),old=d.population.kitchenWelcome;
 if(!kitchen||old?.arrivedAt===at&&old.home===home||old?.meal&&!old.meal.served)return false;
 const people=d.population.citizens?.filter(c=>c.home===home&&c.joinedAt===at);
 if(people?.length!==2)return false;
 const fed=d.population.lastFedAt??0;
 d.population.kitchenWelcome={home,arrivedAt:at,kitchenBuiltAt:kitchen.builtAt,
  supported:d.mealCookedAt>=kitchen.builtAt&&d.mealCookedAt<=at&&fed>=kitchen.builtAt&&fed<=at&&at-fed<=600000};
 return true;
}
export function kitchenGrowthResult(d:IslandDevelopment){
 const w=d.population.kitchenWelcome;
 if(!w?.supported)return;
 return 'Your Kitchen helped two new neighbours settle.';
}
