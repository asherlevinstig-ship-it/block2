import type {IslandDevelopment} from './island-development';
import {awakeningCandidate,awakeningProofInterval,awakeningEvent,citizenClasses,type AwakeningEvent,type CitizenClass} from './citizen-awakening-model';
import {citizenAge,type CitizenLife} from './citizen-life-model';

/** Called only after new successful work or a landed defence hit. No historical XP backfill. */
export function recordCitizenMilestone(life:CitizenLife|undefined,event:AwakeningEvent|undefined,at:number){
 if(!life||!event||!Number.isSafeInteger(at)||at<life.startedAt||citizenAge(life,at)<18||!awakeningCandidate(life.id))return false;
 const window=Math.floor(at/awakeningProofInterval),a=life.awakening??{version:1 as const,proofs:{craft:0,nature:0,defence:0},lastWindow:-1,awakenedAt:0,lastUsedAt:0,activeUntil:0,uses:0};
 if(a.class||window<=a.lastWindow)return false;a.lastWindow=window;a.proofs[event]=Math.min(event==='defence'?3:12,a.proofs[event]+1);life.awakening=a;
 const cls=(Object.keys(citizenClasses) as CitizenClass[]).find(id=>citizenClasses[id].event===event&&a.proofs[event]>=citizenClasses[id].proofs);
 if(cls){a.class=cls;a.awakenedAt=at;}return true;
}
/** An autonomous use, never a player-controlled ability slot or an ingredient grant. */
export function useCitizenAbility(life:CitizenLife|undefined,event:AwakeningEvent|undefined,at:number){
 const a=life?.awakening;if(!Number.isSafeInteger(at)||!life||!a?.class||!event||citizenAge(life,at)<18||at<a.awakenedAt||citizenClasses[a.class].event!==event||a.lastUsedAt&&at<a.lastUsedAt+citizenClasses[a.class].cooldown)return false;
 a.lastUsedAt=at;a.activeUntil=a.class==='warrior'?0:at+60000;a.uses=Math.min(1000000,a.uses+1);return true;
}
export function citizenWorkMagic(life:CitizenLife|undefined,job:string,at:number){const a=life?.awakening;return a?.class&&a.class!=='warrior'&&a.lastUsedAt<=at&&a.activeUntil>at&&citizenClasses[a.class].event===awakeningEvent(job)?4/3:1;}
export function citizenAwakeningView(life:CitizenLife|undefined,at:number){const a=life?.awakening,cls=a?.class;if(!cls)return {awakened:false,label:'Ordinary citizen',ability:'No abilities',detail:'Job skills, equipment, personality and ambitions still develop normally.',status:''};const power=citizenClasses[cls],readyAt=a.lastUsedAt?a.lastUsedAt+power.cooldown:at;return {awakened:true,label:'Awakened · '+power.name,ability:power.ability,detail:power.description,status:a.activeUntil>at?'Focus active':readyAt>at?'Ready in '+Math.ceil((readyAt-at)/1000)+'s':'Ready · Uses automatically when relevant',class:cls,uses:a.uses};}

/** One bounded colony-news item, committed with the same work or combat save. */
export function noteCitizenAwakening(d:IslandDevelopment,life:CitizenLife|undefined,name:string,at:number){const a=life?.awakening;if(!life||!a?.class||a.awakenedAt!==at)return;const id='citizen:'+life.id;if(d.kingdom.events.some(e=>e.kind==='awakening'&&e.id===id&&e.at===at))return;d.kingdom.events=[...d.kingdom.events,{id,at,kind:'awakening' as const,reason:(name+' awakened as '+(a.class==='artificer'?'an ':'a ')+citizenClasses[a.class].name+' and discovered '+citizenClasses[a.class].ability+'. Their job and personal goals remain their own.').slice(0,160)}].slice(-12);}
