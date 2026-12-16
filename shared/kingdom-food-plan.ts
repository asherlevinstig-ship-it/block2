import {farmhouseReady} from './farmhouse';
import type {IslandDevelopment} from './island-development';
import {kingdomPopulation} from './kingdom-population';
import {mealCapacity,vegetableCapacity} from './island-food';
import {hasIslandBuilding} from './island-planning';
import {discoveredDeposit} from './island-deposits';
import {residentPresent} from './kingdom';
/** Planning uses the full meal demand, not just the named workforce or a fixed Granary limit. */
export function kingdomFoodPlan(d:IslandDevelopment){const demand=kingdomPopulation(d).foodPerBreak,capacity=mealCapacity(d),scheduled=!!d.schedulesStartedAt,kitchen=hasIslandBuilding(d,'kitchen')||hasIslandBuilding(d,'bakery'),farm=farmhouseReady(d)||hasIslandBuilding(d,'vegetable-patch')||!!discoveredDeposit(d,'farmer'),overnightDemand=demand*4,needsNight=scheduled&&kitchen&&farm&&demand>0&&overnightDemand>=capacity,meals=Math.min(capacity,Math.max(3,demand*(scheduled&&!needsNight?4:2))),vegetables=Math.min(vegetableCapacity(d),Math.max(6,demand*2)),nightCooks=needsNight?Math.min(3,Math.max(1,Math.ceil((overnightDemand-meals)/48))):0,nightFarmers=nightCooks?Math.max(1,Math.ceil(nightCooks/2)):0;const staffed=(job:string)=>d.residents.filter((w,i)=>residentPresent(d,i)&&w.job===job&&w.shift==='night'&&w.migration!=='departing').length;return {demand,capacity,meals,vegetables,overnightDemand,nightCooks,nightFarmers,assignedCooks:staffed('cook'),assignedFarmers:staffed('farmer')};}
