import type {IslandDevelopment} from './island-development';
import {islandCottageDoor} from './island-development';
import {citizenHomeBuilt,citizenHomeSites} from './citizen-housing';
import {citizenWorldAway} from './citizen-world-mobility-model';
import {activeHomeMove} from './citizen-residence';
import {residentPath} from './resident-navigation';
import {projectComplete} from './island-planning';
import {kitchenIngredient} from './farmhouse';
import {firstMealDining,firstMealPoint,firstMealSeat,firstMealWalk,type StartingMeal} from './starting-meal-model';

const unpackTime=60000,mealCoverMs=300000;
export const firstMealKitchen=(d:IslandDevelopment)=>d.projects.find(p=>p.id==='kitchen'&&projectComplete(p));

export function firstMealHome(d:IslandDevelopment){
 const first=d.population.startingCottage,welcome=d.population.kitchenWelcome;
 const pending=first&&!first.meal?.served&&(first.meal||!welcome||(d.population.citizens??[]).filter(c=>c.home===first.home&&c.joinedAt===first.arrivedAt).length===2);
 return pending?first:welcome??first;
}
export const currentFirstMeal=(d:IslandDevelopment)=>firstMealHome(d)?.meal;
function firstMealHousehold(d:IslandDevelopment,at:number){
 const home=firstMealHome(d),arrived=home?.arrivedAt;
 if(!home||!arrived||at<arrived+unpackTime||!citizenHomeBuilt(d,home.home))return [];
 return (d.population.citizens??[]).filter(c=>c.home===home.home&&c.joinedAt===arrived&&
  !citizenWorldAway(c,at)&&!activeHomeMove(d,c.id)).slice(0,2);
}

export function firstMealEligible(d:IslandDevelopment,at:number){
 return firstMealHousehold(d,at).length===2;
}

function mealWalkTime(d:IslandDevelopment,site:StartingMeal['kitchen']){
 const home=citizenHomeSites(d).find(p=>p.id===firstMealHome(d)?.home);
 if(!home)return;
 const from=islandCottageDoor(home);
 let distance=0;
 for(const i of [0,1]){
  const seat=firstMealSeat(site,i),path=residentPath(d,from,seat),end=path.at(-1);
  if(!end||Math.hypot(end.x-seat.x,end.z-seat.z)>=2)return;
  const length=path.slice(1).reduce((sum,p,j)=>sum+Math.hypot(p.x-path[j].x,p.z-path[j].z),0);
  distance=Math.max(distance,length+Math.hypot(end.x-seat.x,end.z-seat.z));
 }
 return Math.min(180000,Math.max(firstMealWalk,Math.ceil(distance/1.75)*1000));
}

export function firstMealNeedsCook(d:IslandDevelopment,at:number){
 return !currentFirstMeal(d)&&!!firstMealKitchen(d)&&firstMealEligible(d,at)&&
  (d.meals>=2||!!kitchenIngredient(d));
}

/** Two prepared portions leave the pantry when the cook sets them aside for this table. */
export function prepareFirstMeal(d:IslandDevelopment,cook:string,at:number,source:StartingMeal['source']){
 const home=firstMealHome(d),site=firstMealKitchen(d);
 if(!home||home.meal||!site||d.meals<2)return false;
 const family=firstMealHousehold(d,at);
 if(family.length!==2)return false;
 const walk=mealWalkTime(d,site);
 if(!walk)return false;
 const {x,z,rotation,builtAt}=site;
 home.meal={at,serveAt:at+walk,cook,source,kitchen:{x,z,rotation,builtAt},diners:family.map(c=>({id:c.id,name:c.name}))};
 d.meals-=family.length;
 return true;
}

function sameKitchen(d:IslandDevelopment,meal:StartingMeal){
 const site=firstMealKitchen(d),k=meal.kitchen;
 return !!site&&site.builtAt===k.builtAt&&site.x===k.x&&site.z===k.z&&site.rotation===k.rotation;
}

export function advanceFirstMeal(d:IslandDevelopment,now:number,capacity:number){
 const home=firstMealHome(d),meal=home?.meal;
 if(!home||!meal||meal.served||now<meal.serveAt)return false;
 const at=meal.serveAt;
 const diners=sameKitchen(d,meal)&&mealWalkTime(d,meal.kitchen)
  ?firstMealHousehold(d,at).filter(c=>meal.diners.some(p=>p.id===c.id)):[];
 d.meals+=Math.min(Math.max(0,capacity-d.meals),meal.diners.length-diners.length);
 if(!diners.length){delete home.meal;return true;}
 for(const diner of diners){
  diner.mobility??={goods:{blacksmith:0,tailor:0,potions:0},fedUntil:0};
  diner.mobility.fedUntil=Math.max(diner.mobility.fedUntil,at+mealCoverMs);
 }
 meal.served={at,diners:diners.map(c=>c.id)};
 return true;
}

export function firstMealDinerPlan(d:IslandDevelopment,id:string,from:{x:number;z:number},now:number){
 const m=currentFirstMeal(d),seatIndex=m?.diners.findIndex(c=>c.id===id)??-1;
 if(!m||seatIndex<0||now<m.at||now>=m.serveAt+firstMealDining||!sameKitchen(d,m))return;
 if(m.served&&!m.served.diners.includes(id))return;
 const to=firstMealSeat(m.kitchen,seatIndex),seated=!!m.served&&now>=m.served.at;
 return {key:'first-meal:'+m.at+':'+id,from,to,startedAt:m.at,moveUntil:m.serveAt,
  activity:seated?'Eating my first meal with the village':'Walking to the first meal',
  seated,inside:false,heading:to.heading,bag:false,eating:seated};
}

export function firstMealCookScene(d:IslandDevelopment,id:string,now:number){
 const m=currentFirstMeal(d);
 if(!m||m.cook!==id||now<m.serveAt-8500||now>=m.serveAt+2500||!sameKitchen(d,m))return;
 const age=now-(m.serveAt-8500),start=firstMealPoint(m.kitchen,2,5.5),end=firstMealPoint(m.kitchen,2.6,7.6);
 const t=Math.min(1,age/8500);
 return {from:start,to:end,startedAt:m.serveAt-8500,moveUntil:m.serveAt,x:start.x+(end.x-start.x)*t,z:start.z+(end.z-start.z)*t,
  heading:t<1?Math.atan2(end.x-start.x,end.z-start.z)*180/Math.PI:-m.kitchen.rotation*90,
  elapsed:age/1000,moving:t<1,motion:t<1?'Carry_Walk' as const:'PutDown' as const};
}
