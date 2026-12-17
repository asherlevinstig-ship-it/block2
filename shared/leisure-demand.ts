import type {IslandDevelopment} from './island-development';
import {publicLifeAvailable,publicLeisureSeats} from './resident-public-life';
import {citizenSocialAvailable,citizenPublicSeats} from './citizen-social-preferences';
import {residentPersonality} from './resident-personality';
import {quietLeisure,citizenLeisureTraits} from './leisure-preferences';
import {residentTavernSeat,tavernSeat} from './island-social';
import {routinePhase} from './resident-schedules';
import {projectComplete} from './island-planning';
export type LeisureDemand={at:number;quiet:number;company:number;quietSamples:number;companySamples:number};
export function readLeisureDemand(r:any):LeisureDemand|undefined{const n=(v:any,max:number)=>Number.isSafeInteger(v)&&v>=0&&v<=max;if(!r||!n(r.at,Number.MAX_SAFE_INTEGER)||!['quiet','company'].every(k=>n(r[k],100000))||!['quietSamples','companySamples'].every(k=>n(r[k],6)))return;return {at:r.at,quiet:r.quiet,company:r.company,quietSamples:r.quietSamples,companySamples:r.companySamples};}
/** Count unfulfilled seat preferences only for people currently free to go out.
 * Saved samples are at least two minutes apart; a passing crowd cannot trigger a build. */
export function observeLeisureDemand(d:IslandDevelopment,at:number){
 const state=d.steward.publicWorks;if(!state)return;const previous=state.demand;if(previous&&at<previous.at+120000)return;let quiet=0,company=0;const named=publicLeisureSeats(d,at),citizens=citizenPublicSeats(d,at),tavern=d.projects.some(p=>p.id==='tavern'&&projectComplete(p)&&p.builtAt<=at);let terrace=tavern?Array.from({length:8},(_,i)=>tavernSeat(d,i)).filter(Boolean).length:0;
 for(const [i,w]of d.residents.entries()){if(!publicLifeAvailable(d,i,at))continue;const traits=residentPersonality(d,i),seat=named.get(i);if(residentTavernSeat(d,i))terrace=Math.max(0,terrace-1);if(quietLeisure(traits)&&(!seat||seat.square))quiet++;if(traits.sociability>=65&&!seat&&!residentTavernSeat(d,i))company++;}
 if(routinePhase('day',at).phase==='leisure')for(const c of d.population.citizens??[]){if(!citizenSocialAvailable(d,c,at))continue;const traits=citizenLeisureTraits(c),seat=citizens.get(c.id);if(quietLeisure(traits)&&(!seat||seat.square))quiet++;if(traits.sociability>=65&&!seat){if(terrace>0)terrace--;else company++;}}
 const continuous=!!previous&&at-previous.at<=600000;state.demand={at,quiet,company,quietSamples:quiet?Math.min(6,(continuous?previous.quietSamples:0)+1):0,companySamples:company?Math.min(6,(continuous?previous.companySamples:0)+1):0};
}
export function sustainedLeisureDemand(d:IslandDevelopment,at:number){const s=d.steward.publicWorks?.demand;return {quiet:!!s&&s.at<=at&&at-s.at<=600000&&s.quietSamples>=2&&s.quiet>0,company:!!s&&s.at<=at&&at-s.at<=600000&&s.companySamples>=2&&s.company>0};}
