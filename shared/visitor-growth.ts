import {isVisitorPreference,preferenceLabels,type VisitorPreference} from './visitor-preferences';
import {settlementQuality} from './settlement-quality';
import type {IslandDevelopment} from './island-development';
import type {CapitalVisit,VisitorStore} from './capital-visitors';
import {settlerHome,settlerDecision} from './household-settlement';
import {hasIslandBuilding} from './island-planning';
import {visitorAttractions,type VisitorPurpose,visitorPurposes} from './visitor-attractions';

export type VisitorMemory={preference?:VisitorPreference;store?:VisitorStore;shopSuccesses?:number;name:string;visit:number;lastAt:number;successes:number;happy:boolean;purpose:VisitorPurpose;settlement?:'touring'|'settled'|'declined';settlementAt?:number};
export const visitorMemoryDuration=3600000;
export function readVisitorGrowth(raw:unknown):VisitorMemory[]{
 const names=new Set<string>();return (Array.isArray(raw)?raw:[]).slice(-16).reverse().flatMap((r:any)=>{if(!r||typeof r.name!=='string'||!r.name.trim()||r.name.length>20||names.has(r.name)||!Number.isSafeInteger(r.visit)||r.visit<0||r.visit>1e9||!Number.isSafeInteger(r.lastAt)||r.lastAt<=0||!Number.isSafeInteger(r.successes)||r.successes<0||typeof r.happy!=='boolean'||!visitorPurposes.includes(r.purpose))return [];names.add(r.name);return [{...(['kitchen','bakery','tavern','blacksmith','tailor','potions'].includes(r.store)?{store:r.store,...(Number.isSafeInteger(r.shopSuccesses)&&r.shopSuccesses>=0&&r.shopSuccesses<=r.successes?{shopSuccesses:Math.min(100,r.shopSuccesses)}:{})}:{}),...(isVisitorPreference(r.preference)?{preference:r.preference}:{}),name:r.name,visit:r.visit,lastAt:r.lastAt,successes:Math.min(100,r.successes),happy:r.happy,purpose:r.purpose,...(['touring','settled','declined'].includes(r.settlement)&&Number.isSafeInteger(r.settlementAt)&&r.settlementAt>0?{settlement:r.settlement,settlementAt:r.settlementAt}:{})}];}).reverse();
}
/** Only authoritative completed, paid visits create positive memories. */
export function rememberVisitor(d:IslandDevelopment,v:CapitalVisit,at:number){
 const list=d.visitors.growth??=[],old=list.find(m=>m.name===v.name);if(old&&(old.visit===v.id||old.lastAt>=at))return;
 const happy=v.outcome==='bought'&&v.paid>0&&!d.inn?.reviews.some(r=>r.name===v.name&&r.at>=v.arrivalAt&&r.at<=at&&r.score<4);
 const retry=happy&&old?.settlement==='declined'&&at-(old.settlementAt??at)>=600000;
 const next:VisitorMemory={...(v.preference?{preference:v.preference}:{}),store:v.store,shopSuccesses:Math.min(100,(old?.store===v.store&&at-old.lastAt<=visitorMemoryDuration?old.shopSuccesses??0:0)+(happy?1:0)),name:v.name,visit:v.id,lastAt:at,successes:Math.min(100,(old?.successes??0)+(happy?1:0)),happy,purpose:v.purpose??'shopper',...(old?.settlement&&!retry?{settlement:old.settlement,settlementAt:old.settlementAt}:{})};
 d.visitors.growth=[...list.filter(m=>m.name!==v.name),next].slice(-16);
}
export function happyVisitorMemories(d:IslandDevelopment,at:number){return (d.visitors.growth??[]).filter(m=>m.happy&&m.lastAt<=at&&at-m.lastAt<=visitorMemoryDuration);}
function knownHere(d:IslandDevelopment,name:string,at:number){return !!d.population.citizens?.some(c=>c.name===name)||d.residents.some(r=>r.present&&r.citizen?.name===name)||d.visitors.active.some(v=>v.name===name&&v.endAt>at)||!!(d.population.visit&&d.population.visit.endAt>at&&d.population.visit.guests?.includes(name));}
export function visitorHomeInterest(d:IslandDevelopment,purpose:VisitorPurpose,at:number,preference?:VisitorPreference){
 if(preference&&settlementQuality(d,at).work<55)return;
 const home=settlerHome(d,d.population.households);const builtAt=home?(d.cottages.find(c=>c.id===home.id)?.builtAt??d.population.housing?.homes.find(h=>h.id===home.id)?.builtAt??0):0;if(!home||builtAt<=0||builtAt>at||!settlerDecision(d,home.id,at).ok)return;
 if(purpose==='adventurer'){if(!visitorAttractions(d,at).equipped||!hasIslandBuilding(d,'adventurers-guild')||!d.projects.some(p=>p.id==='adventurers-guild'&&p.builtAt<=at))return;return 'guild' as const;}
 return 'home' as const;
}
export function visitorSettlementProspect(d:IslandDevelopment,at:number){
 const interests=new Map<string,boolean>();return happyVisitorMemories(d,at).find(m=>{if(at-m.lastAt<60000||m.settlement||knownHere(d,m.name,at)||m.purpose==='shopper'&&m.successes<2)return false;const key=m.purpose+':'+(m.preference??'legacy');if(!interests.has(key))interests.set(key,!!visitorHomeInterest(d,m.purpose,at,m.preference));return interests.get(key);});
}
export function visitorThought(d:IslandDevelopment,v:CapitalVisit,at:number){
 if(at<v.arrivalAt||at>=v.endAt)return;
 if(at<v.buyAt||v.outcome==='pending')return v.preference?{emoji:preferenceLabels[v.preference].emoji,text:'I came for '+preferenceLabels[v.preference].reason+'.'}:undefined;
 if(v.outcome!=='bought'){const reactions={empty:'The shelves are empty. I’ll try another shop.',expensive:'Too expensive for me.',closed:'The shop is closed.',unreachable:'I can’t reach the shop.',crowded:'No room here today.'};const text=reactions[v.outcome as keyof typeof reactions];return text?{emoji:'😞',text}:undefined;}
 if(v.paid<=0)return;
 const interest=visitorHomeInterest(d,v.purpose??'shopper',at,v.preference);
 if(interest)return {emoji:interest==='guild'?'⚔️':'🏡',text:v.preference?'I enjoyed my visit. A home and paid work could make this my island!':interest==='guild'?'I could live here and seek Guild work.':'I’d like to live here.'};
 const m=d.visitors.growth?.find(m=>m.name===v.name);
 return m?.happy&&m.successes>=1?{emoji:'💬',text:'I’ll tell my friends about this place.'}:{emoji:'🛍️',text:'I’ll come back to shop here.'};
}
