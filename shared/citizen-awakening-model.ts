export const citizenClasses={artificer:{name:'Artificer',ability:'Arcane Focus',event:'craft',proofs:12,cooldown:300000,description:'Matching craft work is one-third faster during a one-minute focus. Supplies and wages still apply.'},druid:{name:'Druid',ability:'Verdant Focus',event:'nature',proofs:12,cooldown:300000,description:'Growing work is one-third faster during a one-minute focus. Harvest caps and normal work requirements still apply.'},warrior:{name:'Warrior',ability:'Resolute Guard',event:'defence',proofs:3,cooldown:30000,description:'Absorb 8 damage from a valid incoming siege hit, at most once every 30 seconds.'}} as const;
export type CitizenClass=keyof typeof citizenClasses;
export type AwakeningEvent='craft'|'nature'|'defence';
export type CitizenAwakening={version:1;proofs:Record<AwakeningEvent,number>;lastWindow:number;class?:CitizenClass;awakenedAt:number;lastUsedAt:number;activeUntil:number;uses:number};
export const awakeningProofInterval=300000;
/** One stable eligibility roll per lifelong identity, independent of job, name and kingdom. */
export function awakeningCandidate(id:string){let h=2166136261;for(const c of 'citizen-awakening:'+id)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)%20===0;}
export function readCitizenAwakening(raw:unknown):CitizenAwakening|undefined{
 const r=raw as any,n=(v:unknown,max=1e9)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
 if(r?.version!==1||!Number.isSafeInteger(r.lastWindow)||r.lastWindow<0)return;
 const cls=Object.hasOwn(citizenClasses,r.class)?r.class as CitizenClass:undefined,awakenedAt=n(r.awakenedAt,Number.MAX_SAFE_INTEGER),lastUsedAt=n(r.lastUsedAt,Number.MAX_SAFE_INTEGER);
 if(r.class!==undefined&&(!cls||!awakenedAt||n(r.proofs?.[citizenClasses[cls].event])<citizenClasses[cls].proofs))return;
 return {version:1,proofs:{craft:n(r.proofs?.craft,12),nature:n(r.proofs?.nature,12),defence:n(r.proofs?.defence,3)},lastWindow:r.lastWindow,...(cls?{class:cls}:{}),awakenedAt:cls?awakenedAt:0,lastUsedAt:cls&&lastUsedAt>=awakenedAt?lastUsedAt:0,activeUntil:cls&&cls!=='warrior'&&lastUsedAt>=awakenedAt?Math.min(n(r.activeUntil,Number.MAX_SAFE_INTEGER),lastUsedAt+60000):0,uses:cls?n(r.uses,1000000):0};
}
export function awakeningEvent(job:string):AwakeningEvent|undefined{return ['smith','tailor','carpenter','alchemist','cook','build'].includes(job)?'craft':['farmer','gardener'].includes(job)?'nature':job==='guard'?'defence':undefined;}
