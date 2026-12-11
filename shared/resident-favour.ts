import type {IslandDevelopment} from './island-development';
import {emotionalResidentId} from './resident-emotions';
import {emotionalRelationship,emotionHalfLife} from './resident-emotions-model';
import {residentName} from './resident-migration-model';
import {islandCottages} from './island-development';
/** A remembered received favour is a bounded preference, not a debt or command. */
export function rememberedFavour(d:IslandDevelopment,helper:number,recipient:number,at:number){
 if(helper===recipient||!d.residents[helper]||!d.residents[recipient])return;
 const state=d.residents[helper].emotions,subject=emotionalResidentId(d,recipient),memory=state?.memories.filter(m=>m.kind==='help-received'&&m.subject===subject&&m.at<=at).sort((a,b)=>b.at-a.at)[0];
 if(!memory)return;const relationship=emotionalRelationship(state,subject,at),age=Math.pow(.5,(at-memory.at)/(emotionHalfLife*24)),trust=Math.max(0,Math.min(1,(relationship?.trust??0)/10)),bonus=Math.min(18,(12+trust*6)*age);if(bonus<1)return;
 const name=residentName(d,recipient,islandCottages[recipient].resident);return {at:memory.at,name,bonus,reason:'Remembers '+name+'’s help and wants to help in return.'};
}
export function residentFavourSummary(d:IslandDevelopment,i:number,at:number){const job=d.cooperation?.job;if(job?.helper===d.residents[i]?.id&&job.reason&&at>=job.startedAt&&at<job.finishedAt)return job.reason;
 const name=d.residents.flatMap((w,j)=>w.present&&j!==i?rememberedFavour(d,i,j,at)??[]:[]).sort((a,b)=>b.bonus-a.bonus||b.at-a.at)[0]?.name;return name?'Remembers '+name+'’s earlier help.':undefined;
}
