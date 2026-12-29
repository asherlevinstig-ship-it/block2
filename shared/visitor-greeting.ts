import type {IslandDevelopment} from './island-development';
import {visitorRecognition} from './visitor-help';
import {residentPersonality} from './resident-personality';
import {seededNpcPersonality} from './npc-decisions';
import {villagerSignal,type VillagerActivity} from './villager-readability';

/** An idle, nearby resident can recognise a proven helper. Urgent needs and work keep precedence. */
export function visitorGreeting(d:IslandDevelopment,visitor:string|undefined,kind:'resident'|'citizen',id:string,v:VillagerActivity,at:number){
 if(!visitor||visitor===d.kingdom.publicId||v.working||v.moving||v.carrying||v.incoming||villagerSignal(v).urgent||(v.hunger??100)<40||(v.rest??100)<25||/eating|sleep|meal|waiting|wages|unpaid/i.test(v.task))return;
 const recognition=visitorRecognition(d,visitor,at);if(!recognition)return;
 const i=kind==='resident'?d.residents.findIndex(w=>w.id===id):-1,c=kind==='citizen'?d.population.citizens?.find(c=>c.id===id):undefined;
 if(i<0&&!c||i>=0&&(!d.residents[i].present||d.residents[i].migration==='departing'))return;
 const p=i>=0?residentPersonality(d,i):c!.personalityProfile??seededNpcPersonality(c!.id),name=recognition.name;
 const helpedQuarry=d.visitorCommissions?.history?.some(r=>r.visitor===visitor&&r.kind==='quarry'&&r.at<=at);
 const text=p.sociability>=65?'Good to see you again, '+name+'!':p.generosity>=65?'Thank you for helping our neighbours, '+name+'.':p.caution>=60&&helpedQuarry?'The quarry feels safer since you helped.':p.sociability<35?'Thanks for helping.':'Welcome back, '+name+'.';
 return {emoji:'👋',sentiment:'support' as const,text};
}
