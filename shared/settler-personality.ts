import {settlementAttractionOptions,settlementAttractionFit} from './settlement-attraction';
import type {SettlementAttraction} from './settlement-attraction-model';
import type {IslandDevelopment} from './island-development';
import {kingdomPersonality} from './kingdom-personality';
import {seededNpcPersonality,type NpcPersonality} from './npc-decisions';
import {settlerReasons,type SettlerArrival} from './settler-personality-model';
const hash=(s:string)=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
/** Public, earned actions add a soft preference, never a replacement for housing or meals. */
export function settlerCharacterFit(d:IslandDevelopment,p:NpcPersonality,at:number){
 const contributions=kingdomPersonality(d,at).filter(t=>t.score>=8).map(t=>({trait:t.id,value:t.score*(t.id==='kind'?p.generosity*.001:t.id==='mercantile'?(p.ambition*.0007+p.sociability*.0002):t.id==='scholarly'?p.curiosity*.001:(p.ambition-p.caution)*.0016)}));
 const score=Math.max(-12,Math.min(12,contributions.reduce((n,c)=>n+c.value,0))),best=contributions.filter(c=>c.value>=1).sort((a,b)=>b.value-a.value)[0];
 return {score,...(best&&score>=1?{trait:best.trait,reason:settlerReasons[best.trait]}:{})};
}
/** Four deterministic prospects, all remain possible. Identities and traits precede kingdom appraisal. */
export function chooseNewcomerHousehold(d:IslandDevelopment,home:string,at:number,names:(offset:number)=>string[]){
 const opportunities=settlementAttractionOptions(d,at);
 const candidates=Array.from({length:4},(_,i)=>{const guests=names(i),personalities=guests.map(name=>seededNpcPersonality('settler:'+Math.floor(at/300000)+':'+i+':'+name)),score=personalities.reduce((n,p)=>{return n+settlerCharacterFit(d,p,at).score+Math.max(0,...opportunities.map(kind=>settlementAttractionFit(kind,p)*6));},0)/personalities.length;return {guests,personalities,weight:Math.exp(score/6)};});
 let draw=hash('household:'+home+':'+at)/4294967296*candidates.reduce((n,c)=>n+c.weight,0);for(const c of candidates){draw-=c.weight;if(draw<0)return {guests:c.guests,personalities:c.personalities};}const c=candidates.at(-1)!;return {guests:c.guests,personalities:c.personalities};
}
export function newcomerArrival(d:IslandDevelopment,p:NpcPersonality,at:number,evidence?:SettlementAttraction):SettlerArrival|undefined{if(evidence&&settlementAttractionOptions(d,at).includes(evidence))return {evidence,at,kingdom:(d.kingdom.publicName||d.visitorAccess.name||'this kingdom').slice(0,80)};const fit=settlerCharacterFit(d,p,at);return fit.trait?{trait:fit.trait,at,kingdom:(d.kingdom.publicName||d.visitorAccess.name||'this kingdom').slice(0,80)}:undefined;}
