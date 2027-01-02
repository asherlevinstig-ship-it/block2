import {citizenAge} from './citizen-life-model';
import type {IslandDevelopment} from './island-development';
import type {NpcPersonality} from './npc-decisions';
import {seededNpcPersonality} from './npc-decisions';
import {residentPersonality} from './resident-personality';
import {citizenHomeBuilt} from './citizen-housing';
import {citizenWorldAway} from './citizen-world-mobility-model';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {deployedGuard} from './kingdom-reinforcements-model';
import {villagerSignal,type VillagerActivity} from './villager-readability';
import {belongingReaction,belongingReview,belongingWindow,belongingThoughtLife,belongingNewsLife,type BelongingEventKind,type ResidentBelonging} from './resident-belonging-model';
export type KingdomExperience={id:string;kind:BelongingEventKind;at:number;reason:string};
const country=(d:IslandDevelopment)=>'kingdom:'+(d.kingdom.publicId??d.worldSlot??'home');
const hash=(s:string)=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return (n>>>0).toString(36);};
/** Bounded public news from genuine saved outcomes, never reputation labels or prose-log guesses. */
export function kingdomExperiences(d:IslandDevelopment,at:number):KingdomExperience[]{const events:KingdomExperience[]=[],add=(id:string,kind:BelongingEventKind,when:number,reason:string)=>{if(Number.isSafeInteger(when)&&when>0&&when<=at&&at-when<=belongingNewsLife&&!events.some(e=>e.id===id))events.push({id,kind,at:when,reason});};
 const s=d.sieges.outgoing;if(s)add('invasion:'+s.id,'invasion',s.declaredAt,'Our kingdom declared an invasion of '+s.defenderName+'.');
 for(const e of d.alliances.support?.deeds??[])add('help:'+e.id,e.kind==='supplied'?'ally-supplied':'ally-defended',e.at,e.kind==='supplied'?'A supply delivery reached our ally.':'An allied outpost was successfully defended.');
 for(const e of d.population.events)if(e.kind==='arrival'&&e.people>0)add('welcome:'+e.at+':'+hash((e.guests??[]).join('|')),'welcome',e.at,e.people===1?'A new neighbour joined our kingdom.':'A new household joined our kingdom.');
 for(const e of d.school?.history??[])if(e.xp>0)add('lesson:'+e.at,'lesson',e.at,'Pupils completed a lesson at our school.');
 if(d.adventurersGuild?.trainedAt)add('training:'+d.adventurersGuild.trainedAt,'training',d.adventurersGuild.trainedAt,'A Guild member completed a training course.');
 for(const e of d.visitors.receipts)if(e.outcome==='bought'&&e.gold>0)add('sale:'+e.at+':'+e.store+':'+hash(e.name+':'+(e.trip??'')),'trade',e.at,'A customer paid for goods in our kingdom.');
 for(const e of d.market.receipts)if(e.side==='sale'&&e.gold>0&&e.quantity>0)add('export:'+e.at+':'+e.good+':'+hash(e.partner+':'+e.kingdom),'trade',e.at,'Our kingdom completed a paid trade.');
 return events.sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id)).slice(0,32);
}
/** Appraisal is personal. Text expresses an opinion, not an invented shortage or intention to leave. */
export function appraiseKingdomExperience(p:NpcPersonality,e:KingdomExperience){let strength=0;
 switch(e.kind){
 case 'invasion':strength=(p.ambition-p.caution)/30;if(strength>=.6&&p.ambition>=65){}else if(strength<=-.6){}else return;break;
 case 'ally-supplied':case 'ally-defended':if(p.generosity>=55||p.sociability>=65){strength=.7+p.generosity/100;}else if(p.ambition>=75&&p.generosity<=35){strength=-.7;}else return;break;
 case 'welcome':if(p.generosity<45&&p.sociability<55)return;strength=.5+(p.generosity+p.sociability)/180;break;
 case 'lesson':if(p.curiosity>=60||p.generosity>=65){strength=.5+p.curiosity/100;}else if(p.curiosity<=30&&p.diligence>=70){strength=-.6;}else return;break;
 case 'training':if(p.curiosity<60&&p.diligence<60&&p.caution<70)return;strength=.5+(p.curiosity+p.diligence)/200;break;
 case 'trade':if(p.ambition>=60||p.sociability>=65){strength=.5+p.ambition/110;}else if(p.sociability<=30&&p.ambition<50){strength=-.5;}else return;break;
 }
 const sentiment=strength>0?'support' as const:'concern' as const;return {change:Math.max(-1.5,Math.min(1.5,strength)),...belongingReaction(e.kind,sentiment)!,sentiment};
}
function review(holder:{belonging?:ResidentBelonging},person:string,p:NpcPersonality,home:string,events:KingdomExperience[],at:number){let s=holder.belonging;if(!s||s.country!==home||s.person!==person){holder.belonging={country:home,person,startedAt:at,reviewedAt:at,window:-1,value:0,experiences:0,memories:[]};return true;}at=s.startedAt+Math.floor((at-s.startedAt)/belongingReview)*belongingReview;if(at-s.reviewedAt<belongingReview)return false;const previous=s.reviewedAt;s.reviewedAt=at;const choices=events.filter(e=>e.at<=at&&e.at>=previous&&e.at>s!.startedAt&&!s!.memories.some(m=>m.id===e.id)).flatMap(e=>{const reaction=appraiseKingdomExperience(p,e);return reaction?[{e,reaction}]:[];}).sort((a,b)=>Math.abs(b.reaction.change)-Math.abs(a.reaction.change)||b.e.at-a.e.at||a.e.id.localeCompare(b.e.id));const chosen=choices[0];if(!chosen)return true;const {e,reaction}=chosen,window=Math.floor(at/belongingWindow);if(window>s.window){s.value=Math.max(-12,Math.min(12,s.value+reaction.change));s.window=window;}s.experiences=Math.min(1e6,s.experiences+1);s.memories=[...s.memories,{id:e.id,kind:e.kind,at:e.at,noticedAt:at,sentiment:reaction.sentiment}].slice(-2);return true;}
/** Coarse authoritative sampling; no all-pairs work or per-frame awards. No job/departure changes. */
export function advanceKingdomBelonging(d:IslandDevelopment,at:number){if(!Number.isSafeInteger(at)||at<=0)return false;const events=kingdomExperiences(d,at),home=country(d);let changed=false;
 for(const [i,w]of d.residents.entries())if(w.present&&(!w.citizen?.life||citizenAge(w.citizen.life,at)>=6)&&d.cottages[i].builtAt>0&&d.cottages[i].builtAt<=at&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<60000)&&!foreignShoppingAway(w,at)&&!deployedGuard(d,w.id,at)){const person=w.citizen?.uid??home+'/'+w.id+'/'+d.cottages[i].builtAt;changed=review(w,person,residentPersonality(d,i),home,events,at)||changed;}
 for(const c of d.population.citizens??[])if(c.joinedAt<=at&&(!c.life||citizenAge(c.life,at)>=6)&&c.home&&citizenHomeBuilt(d,c.home)&&!(citizenWorldAway(c,at)&&c.life?.adventurer?.duty!=='guild-member'))changed=review(c,c.id,c.personalityProfile??seededNpcPersonality(c.id),home,events,at)||changed;return changed;
}
/** The existing thought view owns distance, screen, overlap and modal limits. */
export function residentBelongingThought(d:IslandDevelopment,kind:'resident'|'citizen',id:string,v:VillagerActivity,at:number){if(v.incoming||v.moving||v.working||v.carrying||villagerSignal(v).urgent||(v.hunger??100)<40||(v.rest??100)<25||/meal|eating|sleep|resting|waiting|wage|unpaid|paid/i.test(v.task))return;const person=kind==='resident'?d.residents.find(w=>w.id===id&&w.present&&w.migration!=='departing'):d.population.citizens?.find(c=>c.id===id),s=person?.belonging;if(!s||s.country!==country(d))return;const m=s.memories.at(-1);if(!m||m.noticedAt>at||at-m.noticedAt>=belongingThoughtLife)return;const line=belongingReaction(m.kind,m.sentiment)!;return {sentiment:m.sentiment,emoji:line.emoji,text:line.text+' '+line.reason,event:m.id};}
