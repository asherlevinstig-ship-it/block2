import {readStrongholdHolding,type StrongholdHolding} from './stronghold-holding-model';
import {frontierFoes,frontierSites} from './frontier-model';
export const raiderStrongholdSite=frontierSites.find(s=>s.id==='crownroot')!;
export const strongholdReward={gold:75,iron:9};
export const strongholdSuppressionMs=6*60*60000;
export type RaiderStronghold={stolenWood?:number;stolenStone?:number;plunderRaidAt?:number;nextDispatchAt?:number;dispatchStatus?:string;dispatchPaused?:true;holding?:StrongholdHolding;raid:string;discoveredAt:number;mode?:'player'|'guild';acceptedAt:number;collectedAt:number;returnedAt:number;suppressedUntil:number;mission?:string;commissionedAt:number;completedAt:number};
export function readRaiderStronghold(r:any):RaiderStronghold|undefined{
 if(!r||typeof r.raid!=='string'||!r.raid.length||r.raid.length>80||!Number.isSafeInteger(r.discoveredAt)||r.discoveredAt<=0)return;
 const time=(v:any,min:number)=>Number.isSafeInteger(v)&&v>=min?v:0,mode=['player','guild'].includes(r.mode)?r.mode:undefined,acceptedAt=mode?time(r.acceptedAt,r.discoveredAt):0,collectedAt=acceptedAt?time(r.collectedAt,acceptedAt):0,returnedAt=collectedAt?time(r.returnedAt,collectedAt):0,commissionedAt=returnedAt?time(r.commissionedAt,returnedAt):0;
 return {...(r.dispatchPaused===true?{dispatchPaused:true as const}:{}),stolenWood:Number.isSafeInteger(r.stolenWood)&&r.stolenWood>=0&&r.stolenWood<=4294967295?r.stolenWood:0,stolenStone:Number.isSafeInteger(r.stolenStone)&&r.stolenStone>=0&&r.stolenStone<=4294967295?r.stolenStone:0,plunderRaidAt:time(r.plunderRaidAt,0),nextDispatchAt:time(r.nextDispatchAt,0),...(typeof r.dispatchStatus==='string'?{dispatchStatus:r.dispatchStatus.slice(0,180)}:{}),...(returnedAt&&readStrongholdHolding(r.holding)?{holding:readStrongholdHolding(r.holding)}:{}),raid:r.raid,discoveredAt:r.discoveredAt,...(mode?{mode}:{}),acceptedAt,collectedAt,returnedAt,suppressedUntil:collectedAt?collectedAt+strongholdSuppressionMs:0,...(acceptedAt&&!returnedAt&&typeof r.mission==='string'&&r.mission.length<=180?{mission:r.mission}:{}),commissionedAt,completedAt:commissionedAt?time(r.completedAt,commissionedAt):0};
}
/** Stable identities survive pursuit and respawn, so kiting living sentries cannot unlock the chest. */
export function strongholdFoeTrail(home:{x:number;z:number}){const i=frontierFoes.findIndex(f=>f.x===home.x&&f.z===home.z);return i<6?'[]':(i===6?'raider-captain:':'raider-sentry:')+i;}
export const strongholdFoeIds=['raider-captain:6','raider-sentry:7','raider-sentry:8'];
