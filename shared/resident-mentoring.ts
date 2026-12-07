import {activeHomeMove} from './citizen-residence';
import {noteResidentEmotionalEncounter,residentPersonalAffinity} from './resident-emotions';
import type {IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {residentOnDuty} from './resident-schedules';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {residentPersonality} from './resident-personality';
import {residentWitness} from './resident-accounts';
import {residentName} from './resident-migration-model';
import {islandCottages} from './island-development';
import {residentJobNames} from './resident-job-skills';
export const mentoringInterval=300000;
function ready(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];return residentPresent(d,i)&&w.job!=='rest'&&w.job!=='guard'&&!activeHomeMove(d,w.citizen?.uid)&&!w.movePlan&&!foreignShoppingAway(w,at)&&(!w.migration||at-w.migrationAt>=60000)&&w.hunger>35&&w.rest>=20&&residentOnDuty(d,i,at)&&!(w.shopping&&w.shopping.endAt>at)&&!(w.furnishing?.trip&&w.furnishing.trip.endAt>at&&['pending','bought'].includes(w.furnishing.trip.outcome))&&!(w.mealAt>0&&at-w.mealAt>=0&&at-w.mealAt<30000);}
/** Called only for a successful work effort. A recent, nearby worker can teach one lesson per five minutes. */
export function residentMentoringBonus(d:IslandDevelopment,i:number,at:number,point:{x:number;z:number}){const w=d.residents[i];if(!ready(d,i,at))return 0;const social=w.social??={contacts:[],lessons:[],learnAt:0,teachAt:0};social.lastWork={at,job:w.job,x:point.x,z:point.z};if(social.learnAt&&at-social.learnAt<mentoringInterval)return 0;
 const candidates=d.residents.flatMap((other,j)=>{const work=other.social?.lastWork;if(i===j||!work||!ready(d,j,at)||other.job!==w.job||work.job!==w.job||work.at>at||at-work.at>90000||work.at<other.assignedAt||Math.hypot(work.x-point.x,work.z-point.z)>3.5||(other.jobXP[w.job]??0)<60||(other.jobXP[w.job]??0)-(w.jobXP[w.job]??0)<20||other.social!.teachAt&&at-other.social!.teachAt<mentoringInterval)return [];const bond=d.friendships.bonds.find(b=>b.a===w.id&&b.b===other.id||b.b===w.id&&b.a===other.id)?.score??0,p=residentPersonality(d,j),score=p.generosity*.3+p.diligence*.2+bond*.3+residentPersonalAffinity(d,j,i,at);return score>=25?[{j,score}]:[];}).sort((a,b)=>b.score-a.score||a.j-b.j),best=candidates[0];if(!best)return 0;
 const mentor=d.residents[best.j],m=mentor.social!,learnerId=residentWitness(d,i,at),mentorId=residentWitness(d,best.j,at);social.learnAt=m.teachAt=at;social.lessons=[...social.lessons,{at,person:mentorId,name:residentName(d,best.j,islandCottages[best.j].resident),job:w.job,role:'learner' as const,bonus:1}].slice(-4);m.lessons=[...m.lessons,{at,person:learnerId,name:residentName(d,i,islandCottages[i].resident),job:w.job,role:'mentor' as const,bonus:1}].slice(-4);noteResidentEmotionalEncounter(d,i,best.j,'help-received',at);noteResidentEmotionalEncounter(d,best.j,i,'help-given',at);return 1;
}
export function residentLearningView(d:IslandDevelopment,i:number){const s=d.residents[i].social;return [...(s?.lessons??[])].reverse().map(l=>(l.role==='learner'?'Learned '+residentJobNames[l.job]+' from '+l.name+' · +1 practice XP':'Helped '+l.name+' practise '+residentJobNames[l.job])+'.');}
