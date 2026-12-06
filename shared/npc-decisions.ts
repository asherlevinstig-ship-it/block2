/** Shared utility engine: actions provide facts, not character-specific scripts. No game state mutations. */
export const npcTraits=['sociability','ambition','curiosity','generosity','caution','diligence'] as const;
export type NpcTrait=typeof npcTraits[number];
export type NpcPersonality=Record<NpcTrait,number>;
export type NpcDecision={key:string;since:number;until:number;reason:string};
export type NpcFailure={key:string;until:number};
export type NpcMind={care?:NpcDecision;leisure?:NpcDecision;failures:NpcFailure[]};
export type NpcOpportunity<T=unknown>={key:string;value:T;base:number;reason:string;weights?:Partial<Record<NpcTrait,number>>;need?:number;skill?:number;relationship?:number;distance?:number;available?:boolean;urgent?:boolean;duration?:number};
const finite=(n:unknown)=>typeof n==='number'&&Number.isFinite(n);
function hash(seed:string){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
export function seededNpcPersonality(seed:string):NpcPersonality{return Object.fromEntries(npcTraits.map(t=>[t,15+hash(seed+':'+t)%71])) as NpcPersonality;}
export function readNpcPersonality(raw:unknown):NpcPersonality|undefined{if(!raw||typeof raw!=='object')return;const r=raw as Record<string,unknown>;if(!npcTraits.every(t=>finite(r[t])))return;return Object.fromEntries(npcTraits.map(t=>[t,Math.max(0,Math.min(100,Math.round(r[t] as number)))])) as NpcPersonality;}
export function readNpcMind(raw:unknown):NpcMind|undefined{if(!raw||typeof raw!=='object')return;const r=raw as any,validTime=(v:unknown)=>finite(v)&&Number.isSafeInteger(v)&&Number(v)>0,key=(v:unknown)=>typeof v==='string'&&v.length>0&&v.length<=160;
 const decision=(v:any):NpcDecision|undefined=>v&&key(v.key)&&validTime(v.since)&&validTime(v.until)&&v.until>=v.since&&v.until-v.since<=300000&&typeof v.reason==='string'?{key:v.key,since:v.since,until:v.until,reason:v.reason.slice(0,180)}:undefined;
 const care=decision(r.care),leisure=decision(r.leisure);return {...(care?{care}:{}),...(leisure?{leisure}:{}),failures:Array.isArray(r.failures)?r.failures.slice(-8).flatMap((v:any)=>v&&key(v.key)&&validTime(v.until)?[{key:v.key,until:v.until}]:[]):[]};
}
export function npcUtility<T>(traits:NpcPersonality,a:NpcOpportunity<T>){let score=a.base+(a.need??0)+(a.skill??0)+(a.relationship??0)-Math.min(20,Math.max(0,a.distance??0)*.15);for(const t of npcTraits)score+=(traits[t]-50)/50*(a.weights?.[t]??0);return score;}
/** Commit to useful work; unavailable choices and emergencies override commitment immediately. Stable ties. */
export function chooseNpcAction<T>(traits:NpcPersonality,opportunities:NpcOpportunity<T>[],at:number,previous?:NpcDecision,failures:NpcFailure[]=[]){const choices=opportunities.filter(a=>a.available!==false&&!failures.some(f=>f.key===a.key&&f.until>at));if(!choices.length)return;
 const urgent=choices.filter(a=>a.urgent),pool=urgent.length?urgent:choices;let choice=!urgent.length&&previous&&at>=previous.since&&at<previous.until?pool.find(a=>a.key===previous.key):undefined;
 choice??=pool.slice().sort((a,b)=>(npcUtility(traits,b)-(previous?.key===b.key&&at>=previous.until?12:0))-(npcUtility(traits,a)-(previous?.key===a.key&&at>=previous.until?12:0))||a.key.localeCompare(b.key))[0];
 const continuing=previous?.key===choice.key&&at>=previous.since&&at<previous.until;return {opportunity:choice,score:npcUtility(traits,choice),decision:{key:choice.key,since:continuing?previous.since:at,until:continuing?previous.until:at+Math.min(300000,Math.max(0,choice.duration??120000)),reason:choice.reason}};
}
export function rememberNpcFailure(mind:NpcMind,key:string,at:number){mind.failures=[...mind.failures.filter(f=>f.until>at&&f.key!==key),{key,until:at+300000}].slice(-8);if(mind.leisure?.key===key)delete mind.leisure;}
