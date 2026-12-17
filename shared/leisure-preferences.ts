import {seededNpcPersonality} from './npc-decisions';
import type {HouseholdCitizen} from './household-citizens-model';
import type {NpcPersonality} from './npc-decisions';
import type {IslandDevelopment} from './island-development';
import {publicBenchSeats} from './island-social';
const hash=(s:string)=>{let n=0;for(const c of s)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return n;};
export function quietLeisure(p:NpcPersonality){return p.sociability<45&&(p.curiosity>=55||p.caution>=65);}
/** Stable per-person preferences, not changing every frame or creating visits.
 * Named friends share the anchor identity when choosing a pair of seats. */
export function leisureSeatScore(d:IslandDevelopment,p:NpcPersonality,id:string,seat:ReturnType<typeof publicBenchSeats>[number]){
 const garden=d.decor.some(g=>g.kind==='garden'&&Math.hypot(g.x-seat.x,g.z-seat.z)<12),quiet=quietLeisure(p);
 return (quiet?(seat.square?-25:35)+(garden?20:0):seat.square?(p.sociability-40)*.5:0)+hash(id+':'+seat.decor)%11;
}
export function favouritePublicSeat(d:IslandDevelopment,p:NpcPersonality,id:string,at:number){return publicBenchSeats(d).filter(s=>s.placedAt<=at).sort((a,b)=>leisureSeatScore(d,p,id,b)-leisureSeatScore(d,p,id,a)||a.decor.localeCompare(b.decor)||a.x-b.x)[0];}

export function citizenLeisureTraits(c:HouseholdCitizen){const traits={...(c.personalityProfile??seededNpcPersonality(c.id))};if(!c.personalityProfile){const strong={sociable:'sociability',industrious:'diligence',quiet:'caution',curious:'curiosity'}[c.personality] as keyof typeof traits;traits[strong]=Math.max(85,traits[strong]);}return traits;}
