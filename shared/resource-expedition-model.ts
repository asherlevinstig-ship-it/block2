export const resourceExpeditionSite='stonevein';
export const resourceExpeditionStone=18;
export type ResourceExpedition={mode:'player'|'guild';acceptedAt:number;collectedAt:number;returnedAt:number;commissionedAt:number;completedAt:number;mission?:string};
export function readResourceExpedition(r:any):ResourceExpedition|undefined{
 if(!r||!['player','guild'].includes(r.mode)||!Number.isSafeInteger(r.acceptedAt)||r.acceptedAt<=0)return;
 const n=(v:any)=>Number.isSafeInteger(v)&&v>=r.acceptedAt?v:0,collectedAt=n(r.collectedAt),returnedAt=collectedAt?n(r.returnedAt):0,commissionedAt=returnedAt?n(r.commissionedAt):0;
 return {mode:r.mode,acceptedAt:r.acceptedAt,collectedAt,returnedAt,commissionedAt,completedAt:commissionedAt?n(r.completedAt):0,...(typeof r.mission==='string'?{mission:r.mission.slice(0,180)}:{})};
}
