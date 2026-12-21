import {kitchenIngredient} from './farmhouse';
import type {IslandDevelopment} from './island-development';
import {islandCottages} from './island-development';
import {kitchenSite,mealCapacity,vegetableCapacity,residentMealBreak} from './island-food';
import {residentPresent,migrationDuration} from './kingdom';
import {residentRoutine} from './resident-schedules';
import {residentShoppingNow} from './resident-economy';
export function kitchenCookingPoint(d:IslandDevelopment){const p=kitchenSite(d);if(!p)return;const r=p.rotation*Math.PI/2;return {x:p.x+Math.cos(r)*2-Math.sin(r)*5.5,z:p.z+Math.sin(r)*2+Math.cos(r)*5.5};}
export function islandKitchenView(d:IslandDevelopment,now:number){const site=kitchenSite(d);if(!site||site.id!=='kitchen')return;const i=d.residents.findIndex((w,j)=>w.job==='cook'&&residentPresent(d,j)),cook=i>=0?d.residents[i]:undefined,routine=i>=0?residentRoutine(d,i,now):undefined,resting=!!cook&&(routine?.phase!=='work'||residentMealBreak(d,i,now)||residentShoppingNow(d,i,now)),arriving=!!cook&&(cook.migration==='arriving'&&now-cook.migrationAt<migrationDuration||now-cook.assignedAt<8000||now-(routine?.since??now)<20000),full=d.meals>=mealCapacity(d),ready=!!kitchenIngredient(d)&&!full,cooking=!!cook&&!resting&&!arriving&&ready,recent=d.mealCookedAt>0&&now>=d.mealCookedAt&&now-d.mealCookedAt<5000;
 const diners=d.residents.map((w,j)=>({id:w.id,name:islandCottages[j].resident,present:residentPresent(d,j),seated:residentPresent(d,j)&&residentMealBreak(d,j,now)&&now-w.mealAt>=8000&&now-w.mealAt<22000,fed:w.fedUntil>w.mealAt}));
 return {site,cook:cook?islandCottages[i].resident:undefined,cookId:cook?.id,cooking,ready,resting,arriving,full,recent,progress:d.cookWork,meals:d.meals,vegetables:d.vegetables,capacity:mealCapacity(d),vegetableCapacity:vegetableCapacity(d),amount:d.mealCookedAmount,at:d.mealCookedAt,diners,status:recent?'Meals ready / +'+d.mealCookedAmount+' meals':!cook?'Kitchen idle / Assign a Cook':resting?'Cook resting / Stove paused':arriving?'Cook heading to the stove':full?'Meal store full / '+d.meals+'/'+mealCapacity(d):!ready?'Needs 2 vegetables or grain / Stove idle':d.cookWork?'Simmering / Next productive cycle serves meals':'Preparing vegetables / Cooking'};
}
