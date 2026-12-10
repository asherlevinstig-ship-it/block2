import {validCitizenHome} from './household-citizens-model';
import {citizenHomeSites,citizenHomeBuilt,citizenHomePlaces} from './citizen-housing';
import {reservedHomeSpaces,homeOccupants} from './citizen-residence';
import type {IslandDevelopment} from './island-development';
import {islandCottageSites,islandCottageDoor} from './island-development';
import {residentPresent,kingdomQuality,migrationPoint} from './kingdom';
import {hasIslandBuilding} from './island-planning';
import {visitorShopPoint} from './capital-visitors';
import {residentPath} from './resident-jobs';
export type HouseholdVisit={guests?:string[];home:string;startAt:number;decideAt:number;endAt:number;outcome:'visiting'|'accepted'|'declined'|'leaving';reason:string};
export function readHouseholdVisit(raw:unknown):HouseholdVisit|undefined{const r=raw as any;if(!r||(!validCitizenHome(r.home)||!r.home)||!['visiting','accepted','declined','leaving'].includes(r.outcome)||![r.startAt,r.decideAt,r.endAt].every(t=>Number.isSafeInteger(t)&&t>0)||r.decideAt<=r.startAt||r.endAt<=r.decideAt||r.endAt-r.startAt>600000)return;return {...(readHouseholdGuests(r.guests)?{guests:readHouseholdGuests(r.guests)}:{}),home:r.home,startAt:r.startAt,decideAt:r.decideAt,endAt:r.endAt,outcome:r.outcome,reason:typeof r.reason==='string'?r.reason.slice(0,160):''};}
export const settlerHome=(d:IslandDevelopment,index:number)=>{const homes=citizenHomeSites(d).filter(h=>citizenHomeBuilt(d,h.id)),used=d.population.citizens&&[...new Set(d.population.citizens.map(c=>c.home))];return used?index<used.length?homes.find(c=>c.id===used[index]):homes.find(c=>!reservedHomeSpaces(d,c.id)&&(!used.includes(c.id)||citizenHomePlaces(d,c.id)>3)&&citizenHomePlaces(d,c.id)-homeOccupants(d,c.id)>=2):homes.filter(c=>!reservedHomeSpaces(d,c.id)&&homeOccupants(d,c.id)<=1)[index];};
export function settlerStops(d:IslandDevelopment,v:HouseholdVisit){const home=citizenHomeSites(d).find(c=>c.id===v.home);return {dock:migrationPoint(d),home:home?islandCottageDoor(home):migrationPoint(d),shop:visitorShopPoint(d,'kitchen')??{x:-7,z:714}};}
function reachable(d:IslandDevelopment,a:{x:number;z:number},b:{x:number;z:number}){const route=residentPath(d,a,b);return route.length>1&&Math.hypot(route.at(-1)!.x-b.x,route.at(-1)!.z-b.z)<2;}
/** Re-evaluate actual conditions at the end of inspection, never at client request. */
export function settlerDecision(d:IslandDevelopment,home:string,at:number){const homes=citizenHomeSites(d).filter(h=>citizenHomeBuilt(d,h.id)),q=kingdomQuality(d),no=(reason:string)=>({ok:false,reason});if(!homes.some(c=>c.id===home)||d.population.households>=homes.length&&citizenHomePlaces(d,home)<=3)return no('No room is available in an occupied cottage.');if(reservedHomeSpaces(d,home)||citizenHomePlaces(d,home)-homeOccupants(d,home)<2||citizenHomePlaces(d,home)<=3&&d.population.citizens?.some(c=>c.home===home))return no('This cottage already houses a household.');if(!hasIslandBuilding(d,'kitchen')&&!hasIslandBuilding(d,'bakery'))return no('We need a working Kitchen before we can settle.');if(d.meals<homes.length+2)return no('The shared meal supply is too low for another household.');if(d.visitors.shelves.kitchen.price>7)return no('Food prices exceed our 7 gold meal budget.');if(q.appeal<60||d.kingdom.reputation<50||d.population.happiness<55)return no('The kingdom needs better living conditions and reputation.');const v={home,startAt:at,decideAt:at+1,endAt:at+2,outcome:'visiting' as const,reason:''},p=settlerStops(d,v);if(!reachable(d,p.dock,p.home)||!reachable(d,p.home,p.shop))return no('We could not safely reach the cottage and Kitchen.');return {ok:true,reason:d.visitors.shelves.kitchen.stock>0?'Affordable food, stocked shops and a comfortable home.':'Reliable shared meals and a comfortable home.'};}
/** Shared-time visual stages; no gold, population or work is awarded here. */
export function settlerStage(d:IslandDevelopment,v:HouseholdVisit,now:number){const p=settlerStops(d,v),age=now-v.startAt;if(now<v.startAt||now>=v.endAt)return;const route=(from:typeof p.dock,to:typeof p.dock,fraction:number,moving=true)=>({from,to,fraction:Math.max(0,Math.min(1,fraction)),moving,visible:true,bag:v.outcome!=='visiting'});
 if(v.outcome==='leaving'){if(age<60000)return route(p.home,p.dock,age/60000);return {...route(p.dock,p.dock,0,false),visible:false};}
 if(now<v.decideAt){if(age<20000)return {...route(p.dock,p.dock,0,false),visible:false};if(age<60000)return route(p.dock,p.home,(age-20000)/40000);if(age<70000)return route(p.home,p.home,0,false);if(age<100000)return route(p.home,p.shop,(age-70000)/30000);return route(p.shop,p.shop,0,false);}
 if(v.outcome==='accepted')return route(p.shop,p.home,(now-v.decideAt)/60000);
 if(now<v.decideAt+45000)return route(p.shop,p.dock,(now-v.decideAt)/45000);
 return {...route(p.dock,p.dock,0,false),visible:false};
}
export function settlerAirship(v:HouseholdVisit,now:number){if(now<v.startAt||now>=v.endAt)return;let progress=0;if(v.outcome==='leaving')progress=Math.max(0,(now-v.startAt-80000)/20000);else if(now<v.startAt+20000)progress=1-(now-v.startAt)/20000;else if(v.outcome==='accepted'&&now>=v.decideAt){if(now>=v.decideAt+20000)return;progress=(now-v.decideAt)/20000;}else if(v.outcome==='declined')progress=Math.max(0,(now-v.decideAt-65000)/20000);return {offset:progress*75,height:progress*24,departing:v.outcome==='leaving'||v.outcome==='accepted'&&now>=v.decideAt||v.outcome==='declined'&&now>=v.decideAt+65000};}

export function readHouseholdGuests(raw:unknown):string[]|undefined{return Array.isArray(raw)&&raw.length>=1&&raw.length<=2&&raw.every(n=>typeof n==='string'&&n.trim().length>0)?raw.map(n=>n.trim().slice(0,30)):undefined;}
export function newHouseholdGuests(home:string,at:number){const pairs=[['Mira','Ellis'],['Sera','Wren'],['Hollis','Pip'],['Tessa','Rowan'],['Ivo','Cora'],['Bryn','Kit'],['Alba','Finn'],['Rhea','Sol']];let seed=Math.floor(at/300000);for(const c of home)seed+=c.charCodeAt(0);return [...pairs[Math.abs(seed)%pairs.length]];}
export function householdGuestNames(v:HouseholdVisit){return v.guests??['Prospective household'];}

export function householdVisitStatus(v:HouseholdVisit,now:number){
 if(v.outcome==='leaving')return 'Returning to the airship';
 const age=now-v.startAt;
 if(now<v.decideAt)return age<20000?'Arriving by airship':age<60000?'Walking to the cottage':age<70000?'Inspecting the cottage':age<100000?'Walking to the Kitchen':'Checking Kitchen food prices';
 return v.outcome==='accepted'?'Moving into their home':'Returning to the airship';
}
