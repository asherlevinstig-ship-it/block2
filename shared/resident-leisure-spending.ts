import type {IslandDevelopment} from './island-development';
import {residentLifePlan,residentLifeWalkTime} from './resident-life';
import {residentPresent} from './kingdom';
import {residentPersonality} from './resident-personality';
import {residentGoalSavings} from './resident-goals-model';
import {residentRoutine} from './resident-schedules';
import {residentPath} from './resident-navigation';
import {residentShoppingNow} from './resident-economy';
import {residentFurnishingNow} from './resident-furnishing';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {worldDayDurationMs} from './day-night';
import {kingdomPopulation} from './kingdom-population';
import {noteResidentSpend} from './resident-spending-model';
export const tavernOutingPrice=3;
/** One affordable paid outing per world day, only after the ordinary leisure plan reaches a real Tavern seat. */
export function advanceResidentLeisureSpending(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(!d.economy.startedAt||at<d.economy.startedAt||!residentPresent(d,i)||w.movePlan||w.migration||w.arrears||w.hunger<50||w.rest<30||residentPersonality(d,i).sociability<65||w.savings<tavernOutingPrice+Math.max(5,residentGoalSavings(w))||at-(w.spending?.lastOutingAt??0)<worldDayDurationMs||foreignShoppingAway(w,at)||residentShoppingNow(d,i,at)||residentFurnishingNow(d,i,at)||residentRoutine(d,i,at).phase!=='leisure'||d.meals<=kingdomPopulation(d).foodPerBreak*2||d.economy.treasury>4294967295-tavernOutingPrice)return false;
 const plan=residentLifePlan(d,i,at);if(plan?.activity!=='tavern'||at-plan.startedAt<residentLifeWalkTime)return false;const route=residentPath(d,plan.origin,plan.target);if(!route.length||Math.hypot(route.at(-1)!.x-plan.target.x,route.at(-1)!.z-plan.target.z)>2)return false;
 w.savings-=tavernOutingPrice;d.meals--;d.economy.treasury+=tavernOutingPrice;d.economy.localSales++;w.hunger=Math.min(100,w.hunger+10);w.rest=Math.min(100,w.rest+4);w.happiness=Math.min(100,w.happiness+2);noteResidentSpend(d,i,'leisure','Tavern supper',tavernOutingPrice,at);w.spending!.lastOutingAt=at;w.spending!.outings=Math.min(1000000,w.spending!.outings+1);d.economy.ledger.push({at,kind:'tavern-sale',amount:tavernOutingPrice,resident:w.id});d.economy.ledger=d.economy.ledger.slice(-96);return true;}
