import type {IslandDevelopment} from './island-development';
import type {NpcPersonality} from './npc-decisions';
export const kingdomTraitIds=['kind','aggressive','mercantile','scholarly'] as const;
export type KingdomTraitId=typeof kingdomTraitIds[number];
export type KingdomTrait={id:KingdomTraitId;name:string;emoji:string;score:number;reason:string};
export const kingdomTraitInfo={kind:{name:'Kind',emoji:'🤝'},aggressive:{name:'Aggressive',emoji:'⚔️'},mercantile:{name:'Mercantile',emoji:'🪙'},scholarly:{name:'Scholarly',emoji:'📚'}} as const;
const count=(n:number|undefined)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>0?n:0,cap=(n:number)=>Math.max(0,Math.min(100,Math.round(n))),plural=(n:number,one:string,many=one+'s')=>n+' '+(n===1?one:many);
/** Read-only evidence. Intent cards and unused buildings cannot create these traits. */
export function kingdomPersonality(d:IslandDevelopment,at=Date.now()):KingdomTrait[]{
 const households=count(d.population.households),support=d.alliances.support,deliveries=count(support?.supplied),defences=count(support?.defended),invasions=count(d.sieges.sequence),trades=d.prosperityTrade?.days.filter(day=>day.day<=Math.floor(at/86400000)&&day.day>Math.floor(at/86400000)-8)??[],sales=Math.max(count(d.visitors.sales),trades.reduce((n,t)=>n+count(t.sales),0)),tracks=Object.values(d.tradeReputation?.tracks??{}),proofs=tracks.reduce((n,t)=>n+count(t.proofs),0),tradeDeliveries=tracks.reduce((n,t)=>n+count(t.deliveries),0),lessons=Math.max(count(d.school?.taught),(d.school?.history??[]).filter(h=>h.at<=at&&h.xp>0).length),training=count(d.adventurersGuild?.trained),discoveries=new Set((d.adventurersGuild?.discoveries??[]).filter(p=>p.at<=at).map(p=>p.id)).size;
 const kindness=[households?'Home to '+plural(households,'settled household'):'',deliveries?'Completed '+plural(deliveries,'allied supply delivery','allied supply deliveries'):'',defences?'Defended '+plural(defences,'allied outpost'):''].filter(Boolean).slice(0,2).join(' · '),scholarship=[lessons?'Taught '+plural(lessons,'pupil lesson'):'',training?'Completed '+plural(training,'Guild training course'):'',discoveries?'Recorded '+plural(discoveries,'discovery','discoveries'):''].filter(Boolean).slice(0,2).join(' · ');
 return [
  {id:'kind',...kingdomTraitInfo.kind,score:cap(Math.min(40,households*8)+Math.min(40,deliveries*10)+Math.min(30,defences*12)),reason:kindness||'Welcome households or complete help for an ally.'},
  {id:'aggressive',...kingdomTraitInfo.aggressive,score:cap(invasions*12),reason:invasions?'Declared '+plural(invasions,'invasion')+'. Defending your own island does not count.':'No invasions declared. Guards and peaceful land claims do not count.'},
  {id:'mercantile',...kingdomTraitInfo.mercantile,score:cap(Math.min(30,sales*2)+Math.min(45,proofs*3)+Math.min(25,tradeDeliveries*5)),reason:sales||proofs||tradeDeliveries?(sales?'Completed '+plural(sales,'paid sale'):proofs?'Traded in '+plural(proofs,'verified trade window'):'Completed trade deliveries')+(tradeDeliveries?' · '+plural(tradeDeliveries,'trade delivery','trade deliveries'):'')+'.':'Complete paid sales and reliable deliveries.'},
  {id:'scholarly',...kingdomTraitInfo.scholarly,score:cap(Math.min(50,lessons*4)+Math.min(30,training*8)+Math.min(30,discoveries*12)),reason:scholarship||'Finish lessons, Guild training or discoveries.'}
 ];
}
/** At most two earned labels. New kingdoms remain unlabelled until there is evidence. */
export function publicKingdomPersonality(d:IslandDevelopment,at=Date.now()){return kingdomPersonality(d,at).filter(t=>t.score>=8).sort((a,b)=>b.score-a.score||kingdomTraitIds.indexOf(a.id)-kingdomTraitIds.indexOf(b.id)).slice(0,2);}
/** Different individuals react differently; this never changes a resident's own traits. */
export function kingdomCharacterFit(d:IslandDevelopment,p:NpcPersonality,at:number){const t=Object.fromEntries(kingdomPersonality(d,at).map(t=>[t.id,t.score]));return Math.max(-12,Math.min(12,t.kind*p.generosity/100*.04+t.mercantile*p.sociability/100*.03+t.scholarly*p.curiosity/100*.05+t.aggressive*(p.ambition-p.caution)/100*.12));}
