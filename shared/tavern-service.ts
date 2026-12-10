import {residentLifePlan,residentLifeWalkTime} from './resident-life';
import type {IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {residentPresent} from './kingdom';
import {residentRoutine} from './resident-schedules';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {kingdomPopulation} from './kingdom-population';
export function tavernStaff(d:IslandDevelopment,at:number){return d.residents.findIndex((w,i)=>residentPresent(d,i)&&w.job==='shopkeeper'&&w.shopStore==='tavern'&&!w.migration&&!w.movePlan&&!foreignShoppingAway(w,at)&&w.rest>=20&&w.hunger>20&&residentRoutine(d,i,at).phase==='work'&&at-w.assignedAt>=18000&&!(w.shopping&&at>=w.shopping.startAt&&at<w.shopping.endAt));}
export function tavernOpen(d:IslandDevelopment,at:number){return hasIslandBuilding(d,'tavern')&&tavernStaff(d,at)>=0;}
export function tavernStockBlock(d:IslandDevelopment,quantity=1){const reserve=kingdomPopulation(d).foodPerBreak*2;if(d.meals-quantity<reserve)return 'Keep '+reserve+' meals for resident food breaks.';if(d.herbs-quantity<d.trade.reserves.herbs)return 'Keep '+d.trade.reserves.herbs+' herbs in reserve. Grow more for herbal tea.';return '';}
export function tavernStatus(d:IslandDevelopment,at:number){if(!hasIslandBuilding(d,'tavern'))return 'Build a Kingdom Tavern from Construction.';if(!tavernOpen(d,at))return 'Closed · A rested Shopkeeper must be on duty. An automatic night shift covers after-work visits.';const s=d.visitors.shelves.tavern;if(tavernCrowded(d,at))return 'Open · Terrace full · Guests can try again after seats clear.';return !s.stock?'Open · Waiting for supper and herbal tea. '+tavernStockBlock(d):'Open · '+s.stock+' suppers with herbal tea · '+s.price+' gold each';}

/** A seat remains occupied during the actual gathering or the visitor's paid stop. */
export function tavernOccupancy(d:IslandDevelopment,at:number,excludeResident=-1){const residents=d.residents.filter((w,i)=>{if(i===excludeResident||!residentPresent(d,i))return false;const p=residentLifePlan(d,i,at);return p?.activity==='tavern'&&at-p.startedAt>=residentLifeWalkTime;}).length,visitors=d.visitors.active.filter(v=>v.store==='tavern'&&v.outcome==='bought'&&v.buyAt<=at&&at<v.endAt).length;return residents+visitors;}
export const tavernCrowded=(d:IslandDevelopment,at:number,excludeResident=-1)=>tavernOccupancy(d,at,excludeResident)>=8;
