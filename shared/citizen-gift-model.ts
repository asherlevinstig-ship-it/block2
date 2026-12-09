export type CitizenGiftGoal='mastery'|'service';
export type CitizenGift={goal:CitizenGiftGoal;home:string;startedAt:number;nextAt:number;seenUses:number;practiceAt:number;support:number;notes:{at:number;kind:'supported'|'blocked'|'stayed';reason:string}[]};
export function readCitizenGift(raw:unknown):CitizenGift|undefined{
 const r=raw as any,n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
 if(!r||!['mastery','service'].includes(r.goal)||typeof r.home!=='string'||!r.home||r.home.length>170||!n(r.startedAt))return;
 return {goal:r.goal,home:r.home,startedAt:n(r.startedAt),nextAt:n(r.nextAt),seenUses:n(r.seenUses,1000000),practiceAt:n(r.practiceAt),support:n(r.support,100),notes:Array.isArray(r.notes)?r.notes.slice(-3).flatMap((v:any)=>v&&['supported','blocked','stayed'].includes(v.kind)&&n(v.at)&&typeof v.reason==='string'?[{at:n(v.at),kind:v.kind,reason:v.reason.slice(0,160)}]:[]):[]};
}
