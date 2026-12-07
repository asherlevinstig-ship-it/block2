import {residentEmotionalOutlook} from './resident-emotions';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {residentGoalJobBonus} from './resident-goals-model';
import type {IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {kitchenSite,residentMealBreak,mealInterval} from './island-food';
import {residentRoutine} from './resident-schedules';
import {chooseNpcAction,type NpcOpportunity} from './npc-decisions';
import {residentPersonality} from './resident-personality';
export const residentNapDuration=120000;
/** Run once per authoritative resident work tick, alongside food/rest; never from rendering. */
export function advanceResidentCare(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(foreignShoppingAway(w,at)||!residentPresent(d,i)||w.migration==='arriving'&&at-w.migrationAt<60000)return false;let changed=false;
 if(w.restBreak&&at>=w.restBreak.until){delete w.restBreak;w.restedAt=at;changed=true;}
 w.personality??=residentPersonality(d,i);w.mind??={failures:[]};
 if(residentMealBreak(d,i,at))return changed;
 if(w.restBreak&&at<w.restBreak.until){w.rest=Math.min(100,w.rest+4);return true;}
 const busy=w.shopping&&at<w.shopping.endAt||w.furnishing?.trip&&at<w.furnishing.trip.endAt;
 const actions:NpcOpportunity<'eat'|'rest'|'work'>[]=[{key:'work',value:'work',base:42+residentEmotionalOutlook(d,i,at).work+Math.min(4,residentGoalJobBonus(w,w.job)),skill:Math.min(6,Math.log2(1+(w.jobXP[w.job]??0))*.5),need:Math.max(0,5-w.savings),weights:{diligence:10,ambition:5,generosity:3},reason:'Keeping my assigned responsibilities',duration:30000},
 {key:'eat',value:'eat',base:0,need:(100-w.hunger)*.9,weights:{caution:8,diligence:-4},available:!!kitchenSite(d)&&w.hunger<=55&&d.meals>0&&w.fedUntil<=at&&!residentMealBreak(d,i,at)&&!busy,urgent:w.hunger<=20,reason:'Hungry / Taking an available meal',duration:30000},
 {key:'rest',value:'rest',base:0,need:(100-w.rest)*.9,weights:{caution:10,diligence:-8,ambition:-4},available:w.rest<40&&(!w.restedAt||at-w.restedAt>=300000)&&w.job!=='guard'&&w.job!=='courier'&&!busy&&residentRoutine(d,i,at).phase!=='sleep',urgent:w.rest<20,reason:'Tired / Recovering before more work',duration:residentNapDuration}];
 const selected=chooseNpcAction(w.personality,actions,at,w.mind.care);
 if(selected){w.mind.care=selected.decision;changed=true;}
 if(selected?.opportunity.value==='eat'){d.meals--;w.hunger=Math.min(100,w.hunger+60);w.foodAt=Math.max(w.foodAt,at);w.mealAt=at;w.fedUntil=at+mealInterval;return true;}
 if(selected?.opportunity.value==='rest'){w.restBreak={startedAt:at,until:at+residentNapDuration};w.rest=Math.min(100,w.rest+4);return true;}
 return changed;
}
