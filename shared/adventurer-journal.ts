import {seededNpcPersonality,type NpcPersonality} from './npc-decisions';
export type AdventurerMemory={id:string;at:number;kind:'training'|'survey'|'clear'|'injury'|'turned-back'|'hunt'|'loot';destination:string;text:string;gold:number;scrap:number;xp:number};
export type AdventurerRecord={hunts?:number;finds?:number;training:number;surveys:number;clears:number;injuries:number;gold:number;memories:AdventurerMemory[]};
const n=(v:any,max=1000000)=>Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
export function readAdventurerRecord(r:any):AdventurerRecord|undefined{
 if(!r||typeof r!=='object')return;const seen=new Set<string>();
 const memories:AdventurerMemory[]=(Array.isArray(r.memories)?r.memories:[]).slice(-6).flatMap((m:any)=>{if(!m||typeof m.id!=='string'||!m.id||m.id.length>180||seen.has(m.id)||!n(m.at,Number.MAX_SAFE_INTEGER)||!['training','survey','clear','injury','turned-back','hunt','loot'].includes(m.kind)||typeof m.text!=='string')return [];seen.add(m.id);return [{id:m.id,at:n(m.at,Number.MAX_SAFE_INTEGER),kind:m.kind,destination:typeof m.destination==='string'?m.destination.slice(0,60):'',text:m.text.slice(0,260),gold:n(m.gold,10000),scrap:n(m.scrap,1000),xp:n(m.xp,100)}];});
 return {hunts:n(r.hunts),finds:n(r.finds),training:n(r.training),surveys:n(r.surveys),clears:n(r.clears),injuries:n(r.injuries),gold:n(r.gold,4294967295),memories};
}
export function rememberAdventurer(progress:{record?:AdventurerRecord},m:AdventurerMemory){
 const r=progress.record??={training:0,surveys:0,clears:0,injuries:0,gold:0,memories:[]};if(r.memories.some(v=>v.id===m.id))return false;
 if(m.kind==='hunt')r.hunts=Math.min(1000000,(r.hunts??0)+1);if(m.kind==='loot')r.finds=Math.min(1000000,(r.finds??0)+1);if(m.kind==='training')r.training=Math.min(1000000,r.training+1);if(m.kind==='survey')r.surveys=Math.min(1000000,r.surveys+1);if(m.kind==='clear')r.clears=Math.min(1000000,r.clears+1);if(m.kind==='injury')r.injuries=Math.min(1000000,r.injuries+1);
 r.gold=Math.min(4294967295,r.gold+m.gold);r.memories=[...r.memories,m].slice(-6);return true;
}
/** Work preferences, not a newly granted magical class or fabricated combat skill. */
export function adventurerIdentity(id:string,profile?:NpcPersonality){
 const p=profile??seededNpcPersonality(id);
 if(p.caution>=75)return {role:'Cautious delver',preference:'Prefers Controlled dungeons and careful preparation.'};
 if(p.curiosity>=p.ambition&&p.curiosity>=p.caution)return {role:'Curious scout',preference:'Prefers new islands and discoveries.'};
 if(p.caution<=35)return {role:'Bold adventurer',preference:'Favours greater challenges within your risk ceiling.'};
 if(p.ambition>p.curiosity)return {role:'Ambitious delver',preference:'Favours rewarding dungeon work.'};
 return {role:'Steady explorer',preference:'Balances discovery, training and safer returns.'};
}
