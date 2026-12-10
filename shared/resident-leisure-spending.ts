import {tavernOpen,tavernStatus,tavernCrowded} from './tavern-service';
import {availableShelfStock,noteRetailDemand} from './retail-stock-model';
import {islandCottages,type IslandDevelopment} from './island-development';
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
export function advanceResidentLeisureSpending(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(!d.economy.startedAt||at<d.economy.startedAt||!residentPresent(d,i)||w.movePlan||w.migration||w.arrears||w.hunger<50||w.rest<30||residentPersonality(d,i).sociability<65||w.savings<tavernOutingPrice+Math.max(5,residentGoalSavings(w))||at-Math.max(w.spending?.lastOutingAt??0,w.spending?.tavernVisit?.at??0)<worldDayDurationMs||foreignShoppingAway(w,at)||residentShoppingNow(d,i,at)||residentFurnishingNow(d,i,at)||residentRoutine(d,i,at).phase!=='leisure'||d.meals<=kingdomPopulation(d).foodPerBreak*2||d.economy.treasury>4294967295-tavernOutingPrice)return false;
 const plan=residentLifePlan(d,i,at);if(plan?.activity!=='tavern'||at-plan.startedAt<residentLifeWalkTime)return false;const route=residentPath(d,plan.origin,plan.target);if(!route.length||Math.hypot(route.at(-1)!.x-plan.target.x,route.at(-1)!.z-plan.target.z)>2)return false;
 const shelf=d.visitors.shelves.tavern,price=shelf.price;if(!tavernOpen(d,at)||tavernCrowded(d,at,i)||!availableShelfStock(d,'tavern',at)||price>w.savings-Math.max(5,residentGoalSavings(w))||price>tavernOutingPrice*2){const outcome=!tavernOpen(d,at)?'closed':tavernCrowded(d,at,i)?'crowded':!availableShelfStock(d,'tavern',at)?'empty':'expensive';w.spending??={lastOutingAt:0,outings:0,history:[]};w.spending.tavernVisit={at,outcome,reason:outcome==='crowded'?'The terrace was full; I will try another evening.':outcome==='expensive'?'The supper price was too high.':tavernStatus(d,at)};w.happiness=Math.max(0,w.happiness-1);if(outcome==='empty')noteRetailDemand(d,'tavern',at,'missed');return true;}
 if(d.economy.treasury>4294967295-price)return false;w.savings-=price;shelf.stock--;d.economy.treasury+=price;noteRetailDemand(d,'tavern',at,'sale');d.economy.localSales++;w.hunger=Math.min(100,w.hunger+10);w.rest=Math.min(100,w.rest+4);w.happiness=Math.min(100,w.happiness+2);noteResidentSpend(d,i,'leisure','Tavern supper & herbal tea',price,at);w.spending!.lastOutingAt=at;w.spending!.tavernVisit={at,outcome:'served',reason:'A warm supper, herbal tea and good company.'};d.visitors.receipts.push({at,name:(w.citizen?.name??islandCottages[i].resident).slice(0,20),store:'tavern',outcome:'bought',gold:price,source:'resident',note:'After-work supper'});d.visitors.receipts=d.visitors.receipts.slice(-12);w.spending!.outings=Math.min(1000000,w.spending!.outings+1);d.economy.ledger.push({at,kind:'tavern-sale',amount:price,resident:w.id});d.economy.ledger=d.economy.ledger.slice(-96);return true;}
