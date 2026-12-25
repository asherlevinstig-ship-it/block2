import {isSettlementAttraction,settlementAttractionReasons,type SettlementAttraction} from './settlement-attraction-model';
import {settlementAttractionOptions} from './settlement-attraction';
import {readSettlerProfiles} from './settler-personality-model';
import {settlerCharacterFit} from './settler-personality';
import type {NpcPersonality} from './npc-decisions';
import {isVisitorPreference,type VisitorPreference} from './visitor-preferences';
import {settlementQuality} from './settlement-quality';
import {startingCottageReserved,startingFerryDisembark,startingFerryMooring} from './starting-cottage';
import {demandHouseholdJob} from './demand-employment';
import {citizenJobs,type CitizenJob} from './citizen-workforce-model';
import {socialPointSafe} from './island-social';
import {settlementPriorities,settlementPriorityFit,type SettlementPriority} from './settlement-quality';
import {validCitizenHome} from './household-citizens-model';
import {citizenHomeSites,citizenHomeBuilt,citizenHomePlaces} from './citizen-housing';
import {reservedHomeSpaces,homeOccupants} from './citizen-residence';
import type {IslandDevelopment} from './island-development';
import {islandCottageSites,islandCottageDoor} from './island-development';
import {residentPresent,kingdomQuality,migrationPoint} from './kingdom';
import {hasIslandBuilding} from './island-planning';
import {visitorShopPoint} from './capital-visitors';
import {residentPath} from './resident-jobs';
export type HouseholdVisit={attraction?:SettlementAttraction;personalities?:NpcPersonality[];preference?:VisitorPreference;starter?:boolean;work?:CitizenJob;visitorName?:string;innGuest?:number;priority?:SettlementPriority;referredBy?:string;guests?:string[];home:string;startAt:number;decideAt:number;endAt:number;outcome:'visiting'|'accepted'|'declined'|'leaving';reason:string};
export function readHouseholdVisit(raw:unknown):HouseholdVisit|undefined{const r=raw as any;if(!r||(!validCitizenHome(r.home)||!r.home)||!['visiting','accepted','declined','leaving'].includes(r.outcome)||![r.startAt,r.decideAt,r.endAt].every(t=>Number.isSafeInteger(t)&&t>0)||r.decideAt<=r.startAt||r.endAt<=r.decideAt||r.endAt-r.startAt>600000)return;return {...(isSettlementAttraction(r.attraction)?{attraction:r.attraction}:{}),...(readSettlerProfiles(r.personalities)&&readSettlerProfiles(r.personalities)?.length===readHouseholdGuests(r.guests)?.length?{personalities:readSettlerProfiles(r.personalities)}:{}),...(isVisitorPreference(r.preference)?{preference:r.preference}:{}),...(r.starter===true?{starter:true}:{}),...(citizenJobs.includes(r.work)&&r.work!=='rest'?{work:r.work}:{}),...(typeof r.visitorName==='string'&&r.visitorName.trim()?{visitorName:r.visitorName.trim().slice(0,20)}:{}),...(Number.isInteger(r.innGuest)&&r.innGuest>0&&r.innGuest<=1e9?{innGuest:r.innGuest}:{}),...(settlementPriorities.includes(r.priority)?{priority:r.priority}:{}),...(typeof r.referredBy==='string'&&r.referredBy.trim()?{referredBy:r.referredBy.trim().slice(0,30)}:{}),...(readHouseholdGuests(r.guests)?{guests:readHouseholdGuests(r.guests)}:{}),home:r.home,startAt:r.startAt,decideAt:r.decideAt,endAt:r.endAt,outcome:r.outcome,reason:typeof r.reason==='string'?r.reason.slice(0,160):''};}
export const settlerHome=(d:IslandDevelopment,index:number)=>{const homes=citizenHomeSites(d).filter(h=>citizenHomeBuilt(d,h.id)),used=d.population.citizens&&[...new Set(d.population.citizens.map(c=>c.home))];return used?index<used.length?homes.find(c=>c.id===used[index]):homes.find(c=>!reservedHomeSpaces(d,c.id)&&(!used.includes(c.id)||citizenHomePlaces(d,c.id)>3)&&citizenHomePlaces(d,c.id)-homeOccupants(d,c.id)>=2):homes.filter(c=>!reservedHomeSpaces(d,c.id)&&homeOccupants(d,c.id)<=1)[index];};
export function settlerStops(d:IslandDevelopment,v:HouseholdVisit){const home=citizenHomeSites(d).find(c=>c.id===v.home);return {dock:v.starter?startingFerryMooring():migrationPoint(d),home:home?islandCottageDoor(home):migrationPoint(d),shop:visitorShopPoint(d,'kitchen')??visitorShopPoint(d,'bakery')??{x:-7,z:714},social:visitorShopPoint(d,'tavern')??visitorShopPoint(d,'tailor')??visitorShopPoint(d,'bakery')??visitorShopPoint(d,'kitchen')??{x:-7,z:714}};}
function reachable(d:IslandDevelopment,a:{x:number;z:number},b:{x:number;z:number}){const route=residentPath(d,a,b);return route.length>1&&Math.hypot(route.at(-1)!.x-b.x,route.at(-1)!.z-b.z)<2;}
export function starterHouseholdDecision(d:IslandDevelopment,home:string,at:number){
 const site=citizenHomeSites(d).find(p=>p.id===home),cottage=d.population.startingCottage;
 const no=(reason:string)=>({ok:false,reason});
 if(!site||cottage?.home!==home||cottage.arrivedAt||!citizenHomeBuilt(d,home))return no('Finish the cottage before the ferry can leave.');
 const reservedForThisTrip=startingCottageReserved(d,home);
 if(homeOccupants(d,home)>0||reservedHomeSpaces(d,home)>reservedForThisTrip)return no('Keep room for the arriving household.');
 if(!reachable(d,startingFerryMooring(),islandCottageDoor(site)))return no('Keep a clear path from the public mooring to the cottage.');
 return {ok:true,reason:'A new household moved in. They brought food for their first two meal breaks.'};
}

/** Re-evaluate actual conditions at the end of inspection, never at client request. */
export function settlerDecision(d:IslandDevelopment,home:string,at:number,visit?:HouseholdVisit){const homes=citizenHomeSites(d).filter(h=>citizenHomeBuilt(d,h.id)),q=kingdomQuality(d,at),no=(reason:string)=>({ok:false,reason});if(!homes.some(c=>c.id===home)||d.population.households>=homes.length&&citizenHomePlaces(d,home)<=3)return no('No room is available in an occupied cottage.');if(reservedHomeSpaces(d,home)||citizenHomePlaces(d,home)-homeOccupants(d,home)<2||citizenHomePlaces(d,home)<=3&&d.population.citizens?.some(c=>c.home===home))return no('This cottage already houses a household.');if(!hasIslandBuilding(d,'kitchen')&&!hasIslandBuilding(d,'bakery'))return no('We need a working Kitchen before we can settle.');if(d.meals+d.bread*2<homes.length+2)return no('The shared meal supply is too low for another household.');if((hasIslandBuilding(d,'kitchen')?d.visitors.shelves.kitchen.price:d.visitors.shelves.bakery.price)>7)return no('Food prices exceed our 7 gold meal budget.');if(q.appeal<60||d.kingdom.reputation<50||d.population.happiness<55)return no('The kingdom needs better living conditions and reputation.');const v={home,startAt:at,decideAt:at+1,endAt:at+2,outcome:'visiting' as const,reason:''},p=settlerStops(d,v);if(!reachable(d,p.dock,p.home)||!reachable(d,p.home,p.shop)||visit?.priority&&(!reachable(d,p.shop,p.social)&&Math.hypot(p.shop.x-p.social.x,p.shop.z-p.social.z)>.1))return no('We could not safely reach the cottage and Kitchen.');if(visit?.preference&&settlementQuality(d,at).work<55)return no('We need a real job with funded wages before moving here.');if(visit?.work&&demandHouseholdJob(d,at)!==visit.work)return no('The funded job changed. We will wait for another suitable opportunity.');const fit=visit?.priority?settlementPriorityFit(d,visit.priority,at):undefined;if(fit&&fit.score<55)return no('We prioritise '+visit!.priority+'. '+fit.reason+' Improve this before we settle.');if(visit?.attraction&&!settlementAttractionOptions(d,at).includes(visit.attraction))return no('The services that brought us here are not ready. We will try again later.');const character=visit?.personalities?.[0]&&settlerCharacterFit(d,visit.personalities[0],at);return {ok:true,reason:(visit?.attraction?settlementAttractionReasons[visit.attraction]+' ':character?.reason?character.reason+' ':'')+(d.visitors.shelves.kitchen.stock>0?'Affordable food, stocked shops and a comfortable home.':'Reliable shared meals and a comfortable home.')+(fit?' '+fit.reason:'')+(visit?.referredBy?' Recommended by '+visit.referredBy+'.':'')};}
/** Shared-time visual stages; no gold, population or work is awarded here. */
export function settlerStage(d:IslandDevelopment,v:HouseholdVisit,now:number){const p=settlerStops(d,v),age=now-v.startAt;if(now<v.startAt||now>=v.endAt)return;const route=(from:typeof p.dock,to:typeof p.dock,fraction:number,moving=true)=>({from,to,fraction:Math.max(0,Math.min(1,fraction)),moving,visible:true,bag:v.outcome!=='visiting'});
 if(v.starter){
  if(v.outcome!=='accepted')return {...route(p.dock,p.dock,0,false),visible:false};
  const walk=now-v.decideAt-startingFerryDisembark, duration=v.endAt-v.decideAt-startingFerryDisembark-10000;
  return route(p.dock,p.home,walk/Math.max(1,duration),walk>0&&now<v.endAt-10000);
 }
 if(v.outcome==='leaving'){if(age<60000)return route(p.home,p.dock,age/60000);return {...route(p.dock,p.dock,0,false),visible:false};}
 if(v.priority){const last=p.social;if(now<v.decideAt){if(age<20000)return {...route(p.dock,p.dock,0,false),visible:false};if(age<50000)return route(p.dock,p.home,(age-20000)/30000);if(age<60000)return route(p.home,p.home,0,false);if(age<80000)return route(p.home,p.shop,(age-60000)/20000);if(age<88000)return route(p.shop,p.shop,0,false);if(age<110000)return route(p.shop,last,(age-88000)/22000);return route(last,last,0,false);}if(v.outcome==='accepted')return route(last,p.home,householdHomeProgress(v,now),now<v.endAt-10000);if(now<v.decideAt+45000)return route(last,p.dock,(now-v.decideAt)/45000);return {...route(p.dock,p.dock,0,false),visible:false};}
 if(now<v.decideAt){if(age<20000)return {...route(p.dock,p.dock,0,false),visible:false};if(age<60000)return route(p.dock,p.home,(age-20000)/40000);if(age<70000)return route(p.home,p.home,0,false);if(age<100000)return route(p.home,p.shop,(age-70000)/30000);return route(p.shop,p.shop,0,false);}
 if(v.outcome==='accepted')return route(p.shop,p.home,householdHomeProgress(v,now),now<v.endAt-10000);
 if(now<v.decideAt+45000)return route(p.shop,p.dock,(now-v.decideAt)/45000);
 return {...route(p.dock,p.dock,0,false),visible:false};
}
export function settlerAirship(v:HouseholdVisit,now:number){if(now<v.startAt||now>=v.endAt)return;let progress=0;if(v.outcome==='leaving')progress=Math.max(0,(now-v.startAt-80000)/20000);else if(v.starter&&now<v.decideAt)progress=1-(now-v.startAt)/(v.decideAt-v.startAt);else if(now<v.startAt+20000)progress=1-(now-v.startAt)/20000;else if(v.outcome==='accepted'&&now>=v.decideAt){const departure=v.decideAt+(v.starter?startingFerryDisembark:0);if(now>=departure+20000)return;progress=Math.max(0,(now-departure)/20000);}else if(v.outcome==='declined')progress=Math.max(0,(now-v.decideAt-65000)/20000);return {offset:progress*75,height:progress*24,departing:v.outcome==='leaving'||v.outcome==='accepted'&&now>=v.decideAt+(v.starter?startingFerryDisembark:0)||v.outcome==='declined'&&now>=v.decideAt+65000};}

export function readHouseholdGuests(raw:unknown):string[]|undefined{return Array.isArray(raw)&&raw.length>=1&&raw.length<=2&&raw.every(n=>typeof n==='string'&&n.trim().length>0)?raw.map(n=>n.trim().slice(0,30)):undefined;}
export function newHouseholdGuests(home:string,at:number){const pairs=[['Mira','Ellis'],['Sera','Wren'],['Hollis','Pip'],['Tessa','Rowan'],['Ivo','Cora'],['Bryn','Kit'],['Alba','Finn'],['Rhea','Sol']];let seed=Math.floor(at/300000);for(const c of home)seed+=c.charCodeAt(0);return [...pairs[Math.abs(seed)%pairs.length]];}
export function householdGuestNames(v:HouseholdVisit){return v.guests??['Prospective household'];}

export function householdVisitStatus(v:HouseholdVisit,now:number){
 if(v.outcome==='leaving')return 'Returning to the airship';
 const age=now-v.startAt;
 if(v.starter&&now<v.decideAt)return 'Arriving by ferry';
 if(now<v.decideAt&&v.priority)return age<20000?'Arriving by airship':age<50000?'Walking to the cottage':age<60000?'Inspecting the cottage':age<80000?'Walking to food shops':age<88000?'Checking food and prices':age<110000?'Touring the social quarter':'Meeting neighbours and comparing living conditions';
 if(now<v.decideAt)return age<20000?'Arriving by airship':age<60000?'Walking to the cottage':age<70000?'Inspecting the cottage':age<100000?'Walking to the Kitchen':'Checking Kitchen food prices';
 return v.outcome==='accepted'?(now>=v.endAt-10000?'Unpacking at home':'Moving into their home'):'Returning to the airship';
}

/** Stable small-party spacing keeps both identities visible without increasing crowd budgets. */
export function settlerPartyStage(d:IslandDevelopment,v:HouseholdVisit,now:number,index:number){const stage=settlerStage(d,v,now);if(!stage||index%2===0)return stage;const offset=(p:{x:number;z:number})=>[{x:p.x+1.25,z:p.z},{x:p.x-1.25,z:p.z},{x:p.x,z:p.z+1.25},{x:p.x,z:p.z-1.25}].find(q=>socialPointSafe(d,q))??p;return {...stage,from:offset(stage.from),to:offset(stage.to)};}

/** Preserve the first half of the walk, then reach home with ten seconds to unpack. */
function householdHomeProgress(v:HouseholdVisit,now:number){const age=now-v.decideAt,walk=Math.max(1,v.endAt-v.decideAt-10000);return age<30000?age/60000:.5+(age-30000)/Math.max(1,(walk-30000)*2);}
export function householdUnpackPose(v:HouseholdVisit,now:number){const age=now-(v.endAt-10000);if(v.outcome!=='accepted'||age<0||now>=v.endAt)return;return age<3000?{motion:'PutDown' as const,elapsed:age/1000}:age<8000?{motion:'Interact' as const,elapsed:(age-3000)/1000}:{motion:'Cheer' as const,elapsed:(age-8000)/1000};}
