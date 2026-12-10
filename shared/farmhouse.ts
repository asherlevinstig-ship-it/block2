import type {IslandDevelopment} from './island-development';
import {hasIslandBuilding,islandProjectEntrance} from './island-planning';
import {kingdomPopulation} from './kingdom-population';
import {resourceHarvest} from './island-resources';
export const farmhouseReady=(d:IslandDevelopment)=>hasIslandBuilding(d,'farmhouse');
export const farmhouseCapacity=(d:IslandDevelopment)=>hasIslandBuilding(d,'granary')?192:96;
export const farmhouseReserve=(d:IslandDevelopment)=>farmhouseReady(d)?Math.min(48,Math.max(12,kingdomPopulation(d).foodPerBreak*4)):0;
export function kitchenIngredient(d:IslandDevelopment){return d.vegetables>=2?'vegetables':d.survey.grain>=2?'grain':undefined;}
export function consumeKitchenIngredients(d:IslandDevelopment){const source=kitchenIngredient(d);if(source==='vegetables')d.vegetables-=2;else if(source==='grain')d.survey.grain-=2;return !!source;}
export function farmhousePreferred(d:IslandDevelopment){return farmhouseReady(d)&&d.survey.grain<farmhouseCapacity(d)&&(d.survey.grain<farmhouseReserve(d)||!hasIslandBuilding(d,'vegetable-patch'));}
export function farmhousePoint(d:IslandDevelopment){const p=d.projects.find(p=>p.id==='farmhouse'&&farmhouseReady(d));return p?{...islandProjectEntrance(p),id:p.id}:undefined;}
/** A funded farmer's actual completed work cycle advances the field. No elapsed-time grants. */
export function advanceWheatWork(d:IslandDevelopment,at:number){
 if(!farmhouseReady(d)||d.survey.grain>=farmhouseCapacity(d))return false;
 const f=d.farmhouse??={work:0,lastWorkAt:0,harvestAt:0,harvestAmount:0,harvests:0};f.lastWorkAt=at;
 if(f.work<3){f.work++;return true;}
 const amount=Math.min(farmhouseCapacity(d)-d.survey.grain,Math.min(24,resourceHarvest(d.resources,'fertility',6)));d.survey.grain+=amount;f.work=0;f.harvestAt=at;f.harvestAmount=amount;f.harvests=Math.min(1000000000,f.harvests+1);return true;
}
export function wheatFieldView(d:IslandDevelopment){const f=d.farmhouse;return {stage:!f||f.work===0?'Planting':f.work===1?'Seedlings':f.work===2?'Growing':'Ripe · Harvest next',work:f?.work??0,grain:d.survey.grain,capacity:farmhouseCapacity(d),reserve:farmhouseReserve(d),harvestAt:f?.harvestAt??0,harvestAmount:f?.harvestAmount??0};}
