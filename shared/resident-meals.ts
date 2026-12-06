import {islandDevelopment,islandCottages,type IslandDevelopment} from './island-development';
import {kitchenSite,mealInterval,residentMealBreak} from './island-food';
import {islandProjectEntrance} from './island-planning';
import {residentPresent,migrationDuration,departureGrace} from './kingdom';
import {personalIslandRegion} from './personal-island';
import {readCombatLoot} from './combat-loot';
export function residentsReadyToEat(d:IslandDevelopment,now:number){return d.residents.map((w,i)=>({w,i})).filter(({w,i})=>residentPresent(d,i)&&!(w.migration==='arriving'&&now-w.migrationAt<migrationDuration)&&w.fedUntil<=now&&!residentMealBreak(d,i,now)).sort((a,b)=>a.w.hunger-b.w.hunger||a.w.id.localeCompare(b.w.id));}
export function residentFoodView(d:IslandDevelopment,i:number,now=Date.now()){
 const w=d.residents[i],kitchen=kitchenSite(d),fed=w.fedUntil>now,hungry=!!kitchen&&w.hunger<=20;
 const title=!kitchen?'Food needs not started':fed?'Well fed':hungry?'Hungry':'Ready for a meal';
 const cause=!kitchen?'Complete a Kitchen to begin shared meals.':fed?'A shared meal has restored their fullness.':!d.meals?'No meals available. Grow vegetables and assign a Cook.':'Meals are stocked. Call a meal break at the Kitchen, or wait for the scheduled break.';
 const effect=!kitchen?'No hunger penalty before your Kitchen is complete.':fed?'+10% food work bonus until the next meal is due.':hungry?'Food penalty: work runs at 75% of its normal rate.':'No food work penalty.';
 const risk=hungry&&w.unhappySince?'May leave in '+Math.max(0,Math.ceil((w.unhappySince+departureGrace-now)/60000))+' min if poor living conditions continue.':hungry?'Prolonged poor living conditions can cause unhappiness and departure.':fed?'Happiness recovers gradually when their other needs are also met.':'';
 return {enabled:!!kitchen,fullness:w.hunger,title,cause,effect,risk};
}
export function serveResidentMeals(h:{x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree:string;combatLoot?:string},now=Date.now()){
 const fail=(message:string)=>({ok:false as const,message});const d=islandDevelopment(h),kitchen=kitchenSite(d);
 if(!kitchen)return fail('Complete your Kitchen before calling a meal break.');const door=islandProjectEntrance(kitchen);
 if(!personalIslandRegion(h.x,h.z)||Math.hypot(h.x-door.x,h.z-door.z)>4||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Approach your Kitchen entrance on foot and finish your current activity.');
 if(!d.meals)return fail('No meals stocked. Assign a Cook and supply 2 vegetables per batch.');
 const eligible=residentsReadyToEat(d,now);if(!eligible.length)return fail('Everyone is already fed or taking a meal break.');
 const served=eligible.slice(0,d.meals);for(const {w}of served){d.meals--;w.hunger=Math.min(100,w.hunger+60);w.foodAt=Math.max(w.foodAt,now);w.mealAt=now;w.fedUntil=now+mealInterval;}
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 return {ok:true as const,message:'Meal break: '+served.map(({i})=>islandCottages[i].resident).join(', ')+'. Used '+served.length+' meal'+(served.length===1?'':'s')+'; '+d.meals+' left. Happiness recovers over time.'};
}

export class ResidentMealTracker{
 private seen=new Map<number,number>();
 update(d:IslandDevelopment,i:number,now:number){const w=d.residents[i],previous=this.seen.get(i);this.seen.set(i,w.mealAt);return previous!==undefined&&previous!==w.mealAt&&w.mealAt<=now&&now-w.mealAt<10000&&w.fedUntil>now;}
}
