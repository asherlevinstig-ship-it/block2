import type {NpcPersonality} from './npc-decisions';
export const emotionKinds=['anger','worry','gratitude','pride','contentment'] as const;
export type EmotionKind=typeof emotionKinds[number];
export type EmotionalEventKind='missed-wages'|'paid-wages'|'meal'|'achievement'|'shared-meal'|'conversation'|'help-received'|'help-given';
export type EmotionalMemory={id:string;at:number;kind:EmotionalEventKind;subject:string;name:string;text:string;intensity:number};
export type EmotionalRelationship={id:string;name:string;trust:number;affection:number;respect:number;resentment:number;lastAt:number;mealAt:number;helpAt:number};
export type ResidentEmotions={startedAt:number;lastAt:number;country:string;paidAt:number;missed:number;mealAt:number;achievementAt:number;feelings:Record<EmotionKind,number>;relationships:EmotionalRelationship[];memories:EmotionalMemory[]};
export const emotionHalfLife=600000;
const bound=(v:unknown,min=0,max=100)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):0;
const time=(v:unknown)=>Math.floor(bound(v,0,Number.MAX_SAFE_INTEGER));
const text=(v:unknown,max=160)=>typeof v==='string'?v.slice(0,max):'';
const eventKinds:EmotionalEventKind[]=['missed-wages','paid-wages','meal','achievement','shared-meal','conversation','help-received','help-given'];
export const neutralFeelings=():Record<EmotionKind,number>=>({anger:0,worry:0,gratitude:0,pride:0,contentment:0});
export function readResidentEmotions(raw:unknown):ResidentEmotions|undefined{
 const r=raw as any;if(!r||!time(r.startedAt)||time(r.lastAt)<time(r.startedAt)||!text(r.country))return;
 const seen=new Set<string>(),ids=new Set<string>();
 return {startedAt:time(r.startedAt),lastAt:time(r.lastAt),country:text(r.country),paidAt:time(r.paidAt),missed:time(r.missed),mealAt:time(r.mealAt),achievementAt:time(r.achievementAt),feelings:Object.fromEntries(emotionKinds.map(k=>[k,bound(r.feelings?.[k])])) as Record<EmotionKind,number>,relationships:Array.isArray(r.relationships)?r.relationships.slice(-8).flatMap((v:any)=>{const id=text(v?.id);if(!id||ids.has(id)||!time(v.lastAt)||time(v.lastAt)>time(r.lastAt))return [];ids.add(id);return [{id,name:text(v.name,60),trust:bound(v.trust,-100),affection:bound(v.affection),respect:bound(v.respect),resentment:bound(v.resentment),lastAt:time(v.lastAt),mealAt:time(v.mealAt),helpAt:time(v.helpAt)}];}):[],memories:Array.isArray(r.memories)?r.memories.slice(-12).flatMap((m:any)=>{const id=text(m?.id),at=time(m?.at);if(!id||seen.has(id)||!eventKinds.includes(m?.kind)||at<time(r.startedAt)||at>time(r.lastAt))return [];seen.add(id);return [{id,at,kind:m.kind,subject:text(m.subject),name:text(m.name,60),text:text(m.text,220),intensity:bound(m.intensity)}];}):[]};
}
/** Read-only decay: no frame ticks, network messages or offline replay are required. */
export function emotionalFeelings(s:ResidentEmotions|undefined,at:number){const factor=s?Math.pow(.5,Math.max(0,at-s.lastAt)/emotionHalfLife):0;return Object.fromEntries(emotionKinds.map(k=>[k,(s?.feelings[k]??0)*factor])) as Record<EmotionKind,number>;}
export function emotionalRelationship(s:ResidentEmotions|undefined,id:string,at:number){const r=s?.relationships.find(r=>r.id===id);if(!r)return;const factor=Math.pow(.5,Math.max(0,at-r.lastAt)/(emotionHalfLife*24));return {...r,trust:r.trust*factor,affection:r.affection*factor,respect:r.respect*factor,resentment:r.resentment*factor};}
export type EmotionalEvent={id:string;at:number;kind:EmotionalEventKind;subject:string;name:string;severity?:number};
/** Same event, different appraisal. Only genuine event producers call this function. */
export function appraiseEmotion(s:ResidentEmotions,p:NpcPersonality,e:EmotionalEvent){
 const eventId=e.id.slice(0,160);if(!Number.isSafeInteger(e.at)||!e.id||!e.subject||e.at<s.lastAt||e.at<s.startedAt||s.memories.some(m=>m.id===eventId))return false;
 const old=emotionalRelationship(s,e.subject,e.at),f=emotionalFeelings(s,e.at),r=old??{id:e.subject,name:e.name,trust:0,affection:0,respect:0,resentment:0,lastAt:e.at,mealAt:0,helpAt:0};
 if(e.kind==='shared-meal'&&e.at<=r.mealAt||e.kind==='help-received'&&e.at<=r.helpAt)return false;
 const severity=Math.max(1,Math.min(3,e.severity??1));let line='',intensity=0;
 switch(e.kind){
 case 'missed-wages':{const anger=(5+p.ambition*.13+(100-p.generosity)*.07)*severity,worry=(4+p.caution*.12)*severity;f.anger+=anger;f.worry+=worry;r.trust-=4+p.ambition*.06;r.resentment+=anger*.65;intensity=anger;line=p.ambition>p.generosity?'Overdue pay makes me question my future in this kingdom.':'I can be patient, but I need to know my neighbours and I will be paid.';break;}
 case 'paid-wages':f.contentment+=8+p.caution*.05;f.worry*=.6;r.trust+=4;r.resentment*=.85;intensity=10;line='My wages arrived. That is reassuring, though past delays still matter.';break;
 case 'meal':f.contentment+=5+p.caution*.04;f.worry*=.85;intensity=5;line='A proper meal helped me feel settled.';break;
 case 'achievement':intensity=8+p.ambition*.12+p.diligence*.05;f.pride+=intensity;f.contentment+=6;line='I achieved a personal goal through my own effort.';break;
 case 'conversation':intensity=2+p.sociability*.05;f.contentment+=intensity;r.affection+=1+p.sociability*.02;r.trust+=.5;line='A good conversation with '+e.name+' made me feel welcome.';break;
 case 'shared-meal':intensity=3+p.sociability*.08;f.contentment+=intensity;r.affection+=2+p.sociability*.035;r.trust+=1;r.mealAt=e.at;line='Sharing a meal with '+e.name+' made their company feel more familiar.';break;
 case 'help-received':intensity=8+p.generosity*.1;f.gratitude+=intensity;r.trust+=5+p.generosity*.04;r.affection+=3+p.sociability*.04;r.respect+=4;r.helpAt=e.at;line=e.name+' helped me. I appreciate their kindness and want to spend time with them.';break;
 case 'help-given':intensity=4+p.generosity*.1;f.pride+=intensity;f.contentment+=4;r.affection+=2+p.generosity*.03;line='Helping '+e.name+' felt worthwhile.';break;
 }
 for(const k of emotionKinds)f[k]=bound(f[k]);r.name=e.name;r.lastAt=e.at;r.trust=bound(r.trust,-100);for(const k of ['affection','respect','resentment'] as const)r[k]=bound(r[k]);
 s.feelings=f;s.lastAt=e.at;s.relationships=[...s.relationships.filter(v=>v.id!==r.id),r].slice(-8);
 const memory={id:e.id.slice(0,160),at:e.at,kind:e.kind,subject:e.subject,name:e.name,text:line,intensity:Math.min(100,intensity)};
 // Keep a small selection of recent and significant experiences, rather than an unbounded event log.
 s.memories=[...s.memories,memory].sort((a,b)=>(b.intensity*Math.pow(.5,(e.at-b.at)/(emotionHalfLife*24)))-(a.intensity*Math.pow(.5,(e.at-a.at)/(emotionHalfLife*24)))||b.at-a.at||a.id.localeCompare(b.id)).slice(0,12).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id));return true;
}
