import {readDefenceLocalSupport,type DefenceLocalSupport} from './defence-support-model';
import {readDefencePreparation,type DefencePreparation} from './defence-preparation-model';
export const defenceReward=24,defenceRequestLife=30*60000;
export type DefenceRaidResult={lostWood:number;lostStone:number;recoveredWood:number;recoveredStone:number;sheltered:number};
export type DefenceGuardResult={resident:string;name:string;health:number};
export type InnDefenceContract={localSupport?:DefenceLocalSupport;preparation?:DefencePreparation;guards?:DefenceGuardResult[];raidResult?:DefenceRaidResult;id:string;host:string;hostName:string;postedAt:number;expiresAt:number;state:'posted'|'accepted'|'deployed'|'complete'|'cancelled'|'payment-pending';escrow:number;donor?:string;donorName?:string;acceptedAt?:number;mission?:string;raid?:string;strikes:number;paid:number;settledAt:number;result:string};
export type InnDefence={sequence:number;contract?:InnDefenceContract};
const id=(v:any)=>typeof v==='string'&&/^[a-f0-9]{24}$/.test(v),n=(v:any)=>Number.isSafeInteger(v)&&v>=0;
export function readInnDefence(raw:unknown):InnDefence|undefined{
 const r=raw as any;if(!r||!n(r.sequence)||r.sequence>1e9)return;
 const c=r.contract,base={sequence:r.sequence};if(!c)return base;
 if(!id(c.host)||typeof c.id!=='string'||!new RegExp('^'+c.host+':d[1-9][0-9]{0,9}$').test(c.id)||!n(c.postedAt)||!c.postedAt||!n(c.expiresAt)||c.expiresAt!==c.postedAt+defenceRequestLife||!['posted','accepted','deployed','complete','cancelled','payment-pending'].includes(c.state)||!n(c.strikes)||c.strikes>1000000||!n(c.paid)||![0,defenceReward].includes(c.paid)||!n(c.settledAt))return base;
 const done=['complete','cancelled'].includes(c.state);if(done&&(c.settledAt<c.postedAt||c.paid!==(c.state==='complete'?defenceReward:0)))return base;if(c.escrow!==(done?0:defenceReward)||c.donor!==undefined&&(!id(c.donor)||c.donor===c.host)||['accepted','deployed','payment-pending'].includes(c.state)&&(!c.donor||!n(c.acceptedAt)||c.acceptedAt<c.postedAt))return base;
 if(c.mission!==undefined&&(typeof c.mission!=='string'||!new RegExp('^'+c.host+':r[1-9][0-9]{0,9}$').test(c.mission)))return base;
 if(c.raid!==undefined&&(typeof c.raid!=='string'||!c.raid.length||c.raid.length>80))return base;
 const guards=Array.isArray(c.guards)?c.guards.slice(0,2).flatMap((g:any)=>g&&typeof g.resident==='string'&&typeof g.name==='string'&&n(g.health)&&g.health<=120?[{resident:g.resident.slice(0,16),name:g.name.slice(0,40),health:g.health}]:[]):[];
 const raid=c.raidResult,raidResult=raid&&['lostWood','lostStone','recoveredWood','recoveredStone','sheltered'].every(k=>n(raid[k])&&raid[k]<=100000)?{lostWood:raid.lostWood,lostStone:raid.lostStone,recoveredWood:raid.recoveredWood,recoveredStone:raid.recoveredStone,sheltered:raid.sheltered}:undefined;
 return {...base,contract:{...(readDefenceLocalSupport(c.localSupport)?{localSupport:readDefenceLocalSupport(c.localSupport)}:{}),...(readDefencePreparation(c.preparation)?{preparation:readDefencePreparation(c.preparation)}:{}),...(guards.length?{guards}:{}),...(raidResult?{raidResult}:{}),id:c.id,host:c.host,hostName:typeof c.hostName==='string'?c.hostName.slice(0,40):'Ally',postedAt:c.postedAt,expiresAt:c.expiresAt,state:c.state,escrow:c.escrow,...(c.donor?{donor:c.donor,donorName:typeof c.donorName==='string'?c.donorName.slice(0,40):'Defender',acceptedAt:c.acceptedAt}:{}),...(c.mission?{mission:c.mission}:{}),...(c.raid?{raid:c.raid}:{}),strikes:c.strikes,paid:c.paid,settledAt:c.settledAt,result:typeof c.result==='string'?c.result.slice(0,180):''}};
}
