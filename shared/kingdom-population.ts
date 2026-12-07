import {readHouseholdCitizens,type HouseholdCitizen} from './household-citizens-model';
import {syncHouseholdCitizens} from './household-citizens';
import {householdSocialSeat} from './island-social';
import {readHouseholdVisit,readHouseholdGuests,newHouseholdGuests,settlerDecision,settlerHome,type HouseholdVisit} from './household-settlement';
import {readHouseholdShopping,startHouseholdShopping,capHouseholdShopping,type HouseholdShopping} from './household-shopping';
import {islandDevelopment,islandCottageSites,cottageBuilt,hallBuilt,type IslandDevelopment} from './island-development';
import {residentPresent,kingdomQuality} from './kingdom';
import {hasIslandBuilding} from './island-planning';
import {readCombatLoot} from './combat-loot';
export const householdInterval=300000;
export type HouseholdPopulation={citizens?:HouseholdCitizen[];nextCitizen?:number;visit?:HouseholdVisit;leaving?:HouseholdVisit;shopping:HouseholdShopping;startedAt:number;lastAt:number;households:number;happiness:number;unhappyTicks:number;events:{at:number;kind:'arrival'|'departure'|'warning'|'visit'|'declined';reason:string;people:number;guests?:string[]}[]};
export function readHouseholds(raw:unknown):HouseholdPopulation{const r=raw as any,n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;return {...(Array.isArray(r?.citizens)?{citizens:readHouseholdCitizens(r.citizens),nextCitizen:n(r.nextCitizen)}:{}),...(readHouseholdVisit(r?.visit)?{visit:readHouseholdVisit(r.visit)}:{}),...(readHouseholdVisit(r?.leaving)?{leaving:readHouseholdVisit(r.leaving)}:{}),shopping:readHouseholdShopping(r?.shopping),startedAt:n(r?.startedAt),lastAt:Math.max(n(r?.lastAt),n(r?.startedAt)),households:n(r?.households,1000000),happiness:typeof r?.happiness==='number'?n(r.happiness,100):65,unhappyTicks:n(r?.unhappyTicks,3),events:Array.isArray(r?.events)?r.events.slice(-6).flatMap((e:any)=>e&&['arrival','departure','warning','visit','declined'].includes(e.kind)&&n(e.at)&&typeof e.reason==='string'?[{...(readHouseholdGuests(e.guests)?{guests:readHouseholdGuests(e.guests)}:{}),at:n(e.at),kind:e.kind,reason:e.reason.slice(0,160),people:typeof e.people==='number'?n(e.people,2000000):2}]:[]):[]};}
export function kingdomPopulation(d:IslandDevelopment){const specialists=d.residents.filter((_,i)=>residentPresent(d,i)).length,householdCapacity=specialists,households=Math.min(d.population.households,householdCapacity),general=households*2;return {specialists,households,general,total:specialists+general,capacity:d.cottages.filter(cottageBuilt).length*3,householdCapacity,foodPerBreak:specialists+households};}
/** Start only at activation/login. Legacy populations gain no historical settlers or food debt. */
export function startHouseholdPopulation(h:{combatLoot?:string},now=Date.now()){const d=islandDevelopment(h);if(!d.kingdom.startedAt)return false;let changed=false;if(!d.population.startedAt){d.population.startedAt=d.population.lastAt=now;changed=true;}if(startHouseholdShopping(d,now))changed=true;if(syncHouseholdCitizens(d))changed=true;if(!changed)return false;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return true;}
export function capHouseholdCatchup(d:IslandDevelopment,now:number){const p=d.population;if(!p.startedAt)return false;const floor=Math.max(d.hall.builtAt,now-(hasIslandBuilding(d,'warehouse')?24:8)*3600000);let shopChanged=capHouseholdShopping(d,floor);if(p.visit&&p.visit.startAt<floor){delete p.visit;shopChanged=true;}if(p.leaving&&p.leaving.endAt<floor){delete p.leaving;shopChanged=true;}if(p.lastAt>=floor)return shopChanged;p.lastAt=floor;return true;}
function record(d:IslandDevelopment,at:number,kind:'arrival'|'departure'|'warning'|'visit'|'declined',reason:string,people=2,guests?:string[]){d.population.events.push({at,kind,reason,people,...(guests?{guests:[...guests]}:{})});d.population.events=d.population.events.slice(-6);}
/** Meal breaks and saved settler decisions share the chronological server clock. */
export function advanceHouseholds(d:IslandDevelopment,now:number){
 const p=d.population;if(!p.startedAt||!hallBuilt(d))return false;let changed=syncHouseholdCitizens(d);
 for(let guard=0;guard<600;guard++){
  const decision=p.visit?.outcome==='visiting'?p.visit.decideAt:Infinity,at=Math.min(p.lastAt+householdInterval,decision);if(at>now)break;changed=true;
  if(at===decision&&p.visit){const v=p.visit,result=settlerDecision(d,v.home,at);v.reason=result.reason;v.outcome=result.ok?'accepted':'declined';v.endAt=at+(result.ok?60000:85000);if(result.ok){p.households++;syncHouseholdCitizens(d,{home:v.home,names:v.guests,at});record(d,at,'arrival',result.reason,2,v.guests);}else record(d,at,'declined',result.reason,0,v.guests);continue;}
  p.lastAt=at;const q=kingdomQuality(d),summary=kingdomPopulation(d);
  if(p.households>summary.householdCapacity){const leaving=(p.households-summary.householdCapacity)*2;p.households=summary.householdCapacity;record(d,at,'departure','Household members moved with their named residents.',leaving);}
  const kitchen=hasIslandBuilding(d,'kitchen'),available=kitchen?Math.max(0,d.meals-summary.specialists):0,need=p.households,communal=Math.min(need,available),packed=Math.min(Math.max(0,need-communal),p.shopping.packedMeals),fed=kitchen&&communal+packed>=need;
  d.meals-=communal;p.shopping.packedMeals-=packed;const clothing=p.shopping.clothingUntil>at?Math.min(p.households,p.shopping.clothing):0,comfort=p.households?Math.round(clothing/p.households*5)-p.shopping.unmet+(householdSocialSeat(d,0)&&d.meals>0&&d.visitors.shelves.kitchen.price<=7?2:0):0,target=fed?Math.round((q.appeal+q.happiness)/2)+comfort:25;
  p.happiness=Math.max(0,Math.min(100,p.happiness+Math.max(-10,Math.min(10,target-p.happiness))));p.unhappyTicks=p.households&&(!fed||p.happiness<40)?p.unhappyTicks+1:0;
  if(p.unhappyTicks>=3&&p.households){const lastHome=p.citizens?.at(-1)?.home,home=lastHome?islandCottageSites(d).find(c=>c.id===lastHome):settlerHome(d,p.households-1),names=p.citizens?.filter(c=>c.home===home?.id).map(c=>c.name);p.households--;p.unhappyTicks=0;const reason='Food shortages or sustained unhappiness made a household leave.';if(home)p.leaving={...(names?.length===2?{guests:names}:{}),home:home.id,startAt:at,decideAt:at+60000,endAt:at+100000,outcome:'leaving',reason};record(d,at,'departure',reason);}
  else if(p.unhappyTicks){record(d,at,'warning',(!fed?'Not enough shared meals.':'Household happiness is too low.')+' A household may leave after '+(3-p.unhappyTicks)+' more poor break(s).',0);}
  else if(p.households<summary.householdCapacity&&(!p.visit||p.visit.endAt<=at)&&(!p.leaving||p.leaving.endAt<=at)){
   const home=settlerHome(d,p.households);if(home){p.visit={guests:newHouseholdGuests(home.id,at),home:home.id,startAt:at,decideAt:at+120000,endAt:at+205000,outcome:'visiting',reason:'Two prospective settlers are inspecting a cottage and the food supply.'};record(d,at,'visit',p.visit.reason,0,p.visit.guests);}
  }
 }
 if(syncHouseholdCitizens(d))changed=true;return changed;
}
