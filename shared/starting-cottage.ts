import {readStartingMeal,type StartingMeal} from './starting-meal-model';
import {citizenHouseComplete,citizenHouseId,citizenHouseStone,citizenHouseWood} from './citizen-housing-model';
import {constructionSupplyReserve} from './construction-supply';
import {islandDeparture} from './personal-island';
import type {IslandDevelopment} from './island-development';

export type StartingCottage={home:string;arrivedAt?:number;provisionsUntil?:number;meal?:StartingMeal};
export const startingFerryMooring=()=>({x:islandDeparture.x,z:islandDeparture.z});
export const startingFerryTravel=30000;
export const startingFerryDisembark=6000;

export function readStartingCottage(raw:unknown):StartingCottage|undefined{
 const v=raw as StartingCottage|undefined;
 if(!citizenHouseId(v?.home))return;
 const started:StartingCottage={home:v!.home};
 if(typeof v!.arrivedAt==='number'&&Number.isSafeInteger(v!.arrivedAt)&&v!.arrivedAt>0){
  started.arrivedAt=v!.arrivedAt;
  const meal=readStartingMeal(v!.meal);if(meal&&meal.at>=started.arrivedAt)started.meal=meal;
  if(typeof v!.provisionsUntil==='number'&&Number.isSafeInteger(v!.provisionsUntil)&&v!.provisionsUntil>=started.arrivedAt)started.provisionsUntil=v!.provisionsUntil;
 }
 return started;
}

export function startingCottageHome(d:IslandDevelopment){
 return d.population.housing?.homes.find(h=>h.id===d.population.startingCottage?.home);
}

export function canPlanStartingCottage(d:IslandDevelopment){
 return !!d.starterTrade?.last&&d.hall.tier<=2&&!d.population.startingCottage?.arrivedAt&&
  !d.population.housing?.homes.length;
}

export function startingCottageSupplies(h:{wood?:number},d:IslandDevelopment){
 const held=constructionSupplyReserve(d.steward.enabled?d:{...d,steward:{...d.steward,enabled:true}});
 const wood=Math.max(0,citizenHouseWood+held.wood-(h.wood??0)),stone=Math.max(0,citizenHouseStone+held.stone-d.stone);
 return {ready:wood===0&&stone===0,wood,stone};
}

export function startingCottageBuildSite(d:IslandDevelopment){
 const home=startingCottageHome(d);
 return home&&!citizenHouseComplete(home)?home.id:undefined;
}

export function startingCottageReserved(d:IslandDevelopment,home:string){
 const visit=d.population.visit;
 return visit?.starter&&visit.home===home&&visit.outcome==='visiting'?3:0;
}
