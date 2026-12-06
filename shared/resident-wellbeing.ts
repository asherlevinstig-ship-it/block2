import type {IslandDevelopment} from './island-development';import {residentPresent,residentNeeds} from './kingdom';import {kitchenSite,residentMealBreak} from './island-food';
export type ResidentNeed='hunger'|'fatigue'|'mood'|'okay';
export function residentWellbeing(d:IslandDevelopment,i:number,now=Date.now()){const w=d.residents[i];if(!w||!residentPresent(d,i)||w.migration==='arriving'&&now-w.migrationAt<60000)return;const eating=residentMealBreak(d,i,now)&&w.fedUntil>w.mealAt,napping=!!w.restBreak&&now<w.restBreak.until;
 const need:ResidentNeed=eating||w.hunger<=35?'hunger':napping||w.rest<20?'fatigue':w.happiness<40?'mood':'okay';
 const label=need==='hunger'?eating?'Eating':'Hungry':need==='fatigue'?napping?'Resting':'Tired':need==='mood'?'Low spirits':'Comfortable';
 const explanation=need==='hunger'?eating?'Taking a meal break. Their assigned job is kept.':!kitchenSite(d)?'A Kitchen provides shared meals.':d.meals?'Meals are available. They will take a break automatically.':'No meals are stocked. The Kitchen needs vegetables and a Cook.':need==='fatigue'?napping?'Taking a short nap at home. Their assigned job is kept.':'They seek rest at home; guard and courier duties keep their scheduled breaks.':need==='mood'?'Seeks company or a relaxing place during time off. '+(residentNeeds(d,i,now).reasons[0]??'Food, wages and comfort affect mood.'):'No urgent personal need.';
 return {need,label,explanation,urgent:need==='hunger'&&!eating&&w.hunger<=20||need==='fatigue'&&!napping||need==='mood'&&w.happiness<=35,hunger:w.hunger,rest:w.rest,happiness:w.happiness};
}
