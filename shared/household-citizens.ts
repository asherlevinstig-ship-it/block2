import {citizenWorldAway} from './citizen-world-mobility-model';
import type {CitizenJob} from './citizen-workforce-model';
import {citizenHomeSites,citizenHomeBuilt} from './citizen-housing';
import {activeChildCare,dependentChildren} from './citizen-families-model';
import {activeHomeMove,homeHasSpace,reservedHomeSpaces,residentHomeId} from './citizen-residence';
import {newAdultLife} from './citizen-life-model';
import {residentPath,pointOnResidentPath} from './resident-navigation';
import {islandCottageSites,islandCottageDoor,type IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {householdTraits,citizenHash,citizenRosterLimit,type HouseholdCitizen} from './household-citizens-model';
import {worldDayProgress,worldDayDurationMs} from './day-night';
import {residentLifeTargetSafe} from './resident-life';
import {publicBenchSeats} from './island-social';
import {islandProjectEntrance,projectComplete} from './island-planning';
import {visitorShopPoint} from './capital-visitors';
type Point={x:number;z:number};
const firstNames=['Mira','Ellis','Sera','Wren','Hollis','Pip','Tessa','Rowan','Ivo','Cora','Bryn','Kit','Alba','Finn','Rhea','Sol','Nessa','Arlo','Mae','Ember','Alden','Faye','Orin','Lina'];
/** Migrate legacy household counts once; afterwards identities, not job slots, own membership. */
export function syncHouseholdCitizens(d:IslandDevelopment,arrival?:{home:string;names?:string[];at:number}){const p=d.population,old=JSON.stringify([p.citizens,p.nextCitizen,p.households,p.rosterVersion]),homes=citizenHomeSites(d).filter(h=>citizenHomeBuilt(d,h.id));
 let serial=Math.max(p.nextCitizen??0,...(p.citizens??[]).map(c=>Number(c.id.split(':').at(-1))||0));
 const add=(home:string,names:string[]|undefined,at:number,size:number)=>{for(let member=0;member<size&&(p.citizens?.length??0)<citizenRosterLimit;member++){const id='hh:'+String(d.worldSlot??'local')+':'+(p.startedAt||d.kingdom.startedAt||d.hall.builtAt||1)+':'+(++serial),seed=citizenHash(id),name=names?.[member]||firstNames[seed%firstNames.length];p.citizens!.push({id,...(arrival?{life:newAdultLife(id,at)}:{}),name,home,appearance:citizenHash(name)%256,personality:householdTraits[seed%householdTraits.length],joinedAt:at});}};
 if(!p.citizens){p.citizens=[];for(const home of homes.filter(home=>{const i=d.cottages.findIndex(c=>c.id===home.id);return i>=0&&residentPresent(d,i);}).slice(0,p.households))add(home.id,undefined,p.startedAt||d.kingdom.startedAt||d.hall.builtAt||1,2);}
 // Existing individuals are never removed, refilled or assigned another identity to match a counter.
 if(arrival&&homes.some(h=>h.id===arrival.home)&&!p.citizens.some(c=>c.home===arrival.home)){
  const occupied=d.residents.filter((w,i)=>residentPresent(d,i)&&residentHomeId(d,i)===arrival.home).length+(d.population.families?.children.filter(c=>!c.adultAt&&c.home===arrival.home).length??0),room=Math.max(0,3-occupied-reservedHomeSpaces(d,arrival.home));
  add(arrival.home,arrival.names,arrival.at,Math.min(2,arrival.names?.length??2,room));
 }
 p.households=new Set(p.citizens.filter(c=>c.mobility?.move?.phase!=='journey').map(c=>c.home||'unhoused:'+c.id)).size;p.nextCitizen=serial;p.rosterVersion=1;
 return old!==JSON.stringify([p.citizens,p.nextCitizen,p.households,p.rosterVersion]);
}
/** Explicit departure is the only way a household leaves the active roster. */
export function departHouseholdCitizens(d:IslandDevelopment,home:string,at:number){const people=(d.population.citizens??[]).filter(c=>c.home===home);if(!people.length||people.some(c=>dependentChildren(d,c.id,at).length||citizenWorldAway(c,at)||c.mobility?.move))return false;const ids=new Set(people.map(c=>c.id));d.population.citizens=d.population.citizens!.filter(c=>!ids.has(c.id));d.population.departedCitizens=[...(d.population.departedCitizens??[]).filter(c=>!ids.has(c.id)),...people].slice(-64);d.population.households=new Set(d.population.citizens.map(c=>c.home||'unhoused:'+c.id)).size;return true;}
export function citizenRoster(d:IslandDevelopment){return d.population.citizens??[];}
function destination(d:IslandDevelopment,c:HouseholdCitizen,slot:number,index:number){const choices={sociable:['square','market','tavern','bench'],industrious:['workshop','market','garden','square'],quiet:['garden','bench','home','market'],curious:['market','workshop','square','garden']}[c.personality],kind=choices[(slot+c.appearance)%choices.length],site=citizenHomeSites(d).find(h=>h.id===c.home)!,home=islandCottageDoor(site),seats=publicBenchSeats(d),seat=kind==='bench'?seats[d.residents.filter((_,i)=>residentPresent(d,i)).length+index]:undefined;
 if(kind==='home')return {point:home,activity:'Resting at home',inside:true,seated:false,heading:180};
 if(seat)return {point:seat,activity:'Taking a break',inside:false,seated:true,heading:seat.heading};
 const shop=kind==='market'?visitorShopPoint(d,c.appearance%2?'tailor':'kitchen'):undefined,p=d.projects.find(p=>projectComplete(p)&&(kind==='workshop'?['lumberyard','blacksmith','stoneworks','tailor'].includes(p.id):kind==='tavern'?p.id==='tavern':kind==='garden'?['herb-garden','vegetable-patch'].includes(p.id):false)),base=shop??(p?islandProjectEntrance(p):undefined)??{x:-12+(index%4)*4,z:710+Math.floor(index/4)*3},point=[{x:base.x+(index%3-1)*1.5,z:base.z+1.8},{x:base.x+2,z:base.z+2},{x:base.x-2,z:base.z+2},{x:-12+(index%4)*4,z:714+Math.floor(index/4)*2},home].find(v=>residentLifeTargetSafe(d,v))??home;
 return {point,activity:shop?'Browsing the market':p?kind==='workshop'?'Visiting the workshop':kind==='garden'?'Enjoying the garden':'Visiting the tavern':kind==='square'?'Meeting neighbours':'Walking through town',inside:false,seated:false,heading:180};
}
/** Shared-time intentions are independent of camera position, rendering budgets and client frame rate. */
export type HouseholdPlan={key:string;from:{x:number;z:number};to:{x:number;z:number};startedAt:number;moveUntil:number;activity:string;inside:boolean;seated:boolean;heading:number;bag:boolean;workJob?:CitizenJob;working?:boolean};
export function householdCitizenPlan(d:IslandDevelopment,c:HouseholdCitizen,index:number,now:number,ignoreTrip=false):HouseholdPlan|undefined{if(citizenWorldAway(c,now))return;const site=citizenHomeSites(d).find(h=>h.id===c.home);if(!site||!citizenHomeBuilt(d,c.home)){const point={x:0,z:710};return {key:'housing-needed:'+c.id,from:point,to:point,startedAt:c.joinedAt,moveUntil:c.joinedAt,activity:'Waiting for housing',inside:false,seated:false,heading:180,bag:false};}const move=activeHomeMove(d,c.id);if(move)return {key:'home-move:'+c.id+':'+move.startedAt,from:move.from,to:move.to,startedAt:move.startedAt,moveUntil:move.arrivesAt,activity:'Moving in with my partner',inside:false,seated:false,heading:180,bag:true};const child=activeChildCare(d,c.id,now),care=child?.careTask;if(care)return {key:'child-care:'+child!.id+':'+care.startedAt,from:care.from,to:care.to,startedAt:care.startedAt,moveUntil:care.pickupAt,activity:'Caring for '+child!.name,inside:false,seated:false,heading:-site.rotation*90,bag:false};const home=islandCottageDoor(site),trip=d.population.shopping.trip,leader=citizenRoster(d).find(v=>v.home===c.home)?.id===c.id;if(!ignoreTrip&&leader&&trip?.home===c.home&&now>=trip.startAt&&now<trip.endAt){const shop=visitorShopPoint(d,trip.store);if(shop){const returning=now>=trip.buyAt;return {key:'shopping:'+trip.id+':'+returning,from:returning?shop:trip.origin??home,to:returning?home:shop,startedAt:returning?trip.buyAt:trip.startAt,moveUntil:returning?trip.endAt:trip.buyAt-5000,activity:returning?'Bringing shopping home':'Shopping for the household',inside:false,seated:false,heading:180,bag:returning&&trip.outcome==='bought'};}}const phase=worldDayProgress(now),dayStart=now-phase*worldDayDurationMs,wake=Math.max(dayStart+worldDayDurationMs*.07+(c.appearance%6)*1800,c.joinedAt+60000,c.life?.movedAt??0,leader&&trip?.home===c.home&&now>=trip.endAt?trip.endAt:0),curfew=dayStart+worldDayDurationMs*.72,session=180000;
 if(now<wake||phase>=.78||wake>=curfew)return {key:'sleep:'+dayStart,from:home,to:home,startedAt:dayStart,moveUntil:dayStart,activity:'Sleeping at home',inside:true,seated:false,heading:180,bag:false};
 if(now>=curfew){const last=Math.floor((curfew-wake-1)/session),from=destination(d,c,last,index).point;return {key:'return:'+dayStart,from,to:home,startedAt:curfew,moveUntil:curfew+45000,activity:'Returning home',inside:true,seated:false,heading:180,bag:false};}
 const task=c.work?.task;if(task&&now>=task.startedAt&&now<task.endsAt&&d.population.workforce?.enabled){const elapsed=now-task.startedAt,returning=elapsed>=95000,working=elapsed>=25000&&!returning;return {key:'citizen-work:'+c.id+':'+task.startedAt+':'+returning,from:returning?task.to:task.from,to:returning?task.from:task.to,startedAt:returning?task.endsAt-25000:task.startedAt,moveUntil:returning?task.endsAt:task.startedAt+25000,activity:returning?'Returning from '+task.job+' work':working?'Working · '+task.job:'Walking to '+task.job+' work',inside:false,seated:false,heading:task.job==='wood'||task.job==='stone'?-135:180,bag:returning,workJob:task.job,working};}
 const slot=Math.max(0,Math.floor((now-wake)/session)),startedAt=wake+slot*session,previous=slot?destination(d,c,slot-1,index).point:home,target=destination(d,c,slot,index);
 return {key:dayStart+':'+slot+':'+c.id,from:previous,to:target.point,startedAt,moveUntil:startedAt+(Math.hypot(previous.x-target.point.x,previous.z-target.point.z)<.1?0:45000),activity:target.activity,inside:target.inside,seated:target.seated,heading:target.heading,bag:false};
}

export function householdCitizenPosition(d:IslandDevelopment,c:HouseholdCitizen,i:number,at:number){const p=householdCitizenPlan(d,c,i,at,true);if(!p)return;const route=residentPath(d,p.from,p.to);if(route.length<2)return p.from;const pose=pointOnResidentPath([...route,p.to],Math.max(0,Math.min(1,(at-p.startedAt)/Math.max(1,p.moveUntil-p.startedAt))));return {x:pose.x,z:pose.z};}

/** Changes an address, never a family tie, job, identity or population count. Existing capacity still applies. */
export function relocateHouseholdCitizen(d:IslandDevelopment,id:string,home:string,at=Date.now()){if(dependentChildren(d,id,at).length)return false;const c=d.population.citizens?.find(c=>c.id===id),i=d.residents.findIndex(w=>w.id===home);if(!c||!citizenHomeBuilt(d,home)||c.home===home||!homeHasSpace(d,home,id)||(d.population.citizens??[]).filter(v=>v.home===home).length>=2)return false;c.home=home;d.population.households=new Set(d.population.citizens!.map(c=>c.home)).size;return true;}
