import type {IslandDevelopment} from './island-development';
export const quarryPurposes=[
 {id:'mining',name:'Mining Camp',icon:'\u26cf',description:'+1 stone each time a worker finishes mining.'},
 {id:'guarded',name:'Guarded Outpost',icon:'\u26e8',description:'Your equipped guards patrol the quarry during their shifts.'},
 {id:'trade',name:'Trade Depot',icon:'\u2696',description:'Offer spare stone to visitors and other kingdoms.'}
] as const;
export type QuarryPurpose=typeof quarryPurposes[number]['id'];
export type QuarryOutpost={purpose:QuarryPurpose;x:number;z:number;startedAt:number;wood:number;stone:number;work:number;builtAt:number;worker:string;extraStone:number;listed:number;sold:number;gold:number;listing?:number;nextAt:number};
export const quarryOutpostKey='quarry-outpost',quarryOutpostCost={wood:24,stone:8,work:4};
export function readQuarryOutpost(r:any):QuarryOutpost|undefined{const n=(v:any,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;if(!r||!quarryPurposes.some(p=>p.id===r.purpose)||!Number.isFinite(r.x)||Math.abs(r.x)>55||!Number.isFinite(r.z)||Math.abs(r.z-700)>43||!n(r.startedAt)||!r.startedAt||!n(r.wood,24)||!n(r.stone,8)||!n(r.work,4)||!n(r.builtAt)||r.builtAt&&r.builtAt<r.startedAt||r.builtAt&&(r.wood!==24||r.stone!==8||r.work!==4)||!['extraStone','listed','sold','gold','nextAt'].every(k=>n(r[k],k==='nextAt'?Number.MAX_SAFE_INTEGER:4294967295)))return;return {purpose:r.purpose,x:r.x,z:r.z,startedAt:r.startedAt,wood:r.wood,stone:r.stone,work:r.work,builtAt:r.builtAt,worker:typeof r.worker==='string'?r.worker.slice(0,40):'',extraStone:r.extraStone,listed:r.listed,sold:r.sold,gold:r.gold,nextAt:r.nextAt,...(n(r.listing,1e9)&&r.listing?{listing:r.listing}:{})};}
export function activeQuarryOutpost(d:IslandDevelopment,at:number){const q=d.adventurersGuild?.resourceQuest,o=q?.outpost;return q?.clearedAt&&at>=q.clearedAt&&o?.builtAt&&at>=o.builtAt?o:undefined;}
export function quarryMiningBonus(d:IslandDevelopment,at:number){return activeQuarryOutpost(d,at)?.purpose==='mining'?1:0;}
export function noteQuarryBonus(d:IslandDevelopment,amount:number,at:number){const o=activeQuarryOutpost(d,at);if(o?.purpose==='mining')o.extraStone=Math.min(4294967295,o.extraStone+Math.max(0,amount));}
/** Receipts count only sales from this depot's actual escrowed listing. */
export function noteQuarrySale(d:IslandDevelopment,listing:number,quantity:number,gold:number,at:number){const o=activeQuarryOutpost(d,at);if(o?.purpose!=='trade'||o.listing!==listing)return;o.sold=Math.min(4294967295,o.sold+quantity);o.gold=Math.min(4294967295,o.gold+gold);}
export function quarryGuardPoint(d:IslandDevelopment,at:number){const o=activeQuarryOutpost(d,at);return o?.purpose==='guarded'?{x:o.x,z:o.z+2.5}:undefined;}
