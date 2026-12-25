import type {IslandDevelopment} from './island-development';

export type RaidRecovery={startedAt:number;needWood:number;needStone:number;wood:number;stone:number;guards:string[];treated:string[];suppliesAt:number;healedAt:number;resumedAt:number;completedAt:number;site?:{key:string;id:string;name:string}};
export function readRaidRecovery(raw:any):RaidRecovery|undefined{
 if(!raw||!Number.isSafeInteger(raw.startedAt)||raw.startedAt<=0)return;
 const count=(v:any,max=20)=>Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
 const time=(v:any)=>Number.isSafeInteger(v)&&v>=raw.startedAt?v:0;
 const ids=(v:any)=>Array.isArray(v)?[...new Set<string>(v.filter((id:any)=>typeof id==='string'&&/^[a-z-]{1,30}$/.test(id)))].slice(0,2):[];
 const needWood=count(raw.needWood),needStone=count(raw.needStone),site=raw.site;
 return {startedAt:raw.startedAt,needWood,needStone,wood:count(raw.wood,needWood),stone:count(raw.stone,needStone),guards:ids(raw.guards),treated:ids(raw.treated),suppliesAt:time(raw.suppliesAt),healedAt:time(raw.healedAt),resumedAt:time(raw.resumedAt),completedAt:time(raw.completedAt),...(site&&['key','id','name'].every(k=>typeof site[k]==='string'&&site[k].length>0&&site[k].length<=80)?{site:{key:site.key,id:site.id,name:site.name}}:{})};
}
/** Called only after real extraction. Spending that material on construction does not erase credit. */
export function recordRaidReplacement(d:Pick<IslandDevelopment,'raid'>,good:'wood'|'stone',amount:number,at:number){
 const r=d.raid?.recovery;if(d.raid?.phase!=='finished'||!r||r.completedAt||at<r.startedAt||!Number.isSafeInteger(amount)||amount<=0)return;
 r[good]=Math.min(good==='wood'?r.needWood:r.needStone,r[good]+amount);
 if(!r.suppliesAt&&r.wood>=r.needWood&&r.stone>=r.needStone)r.suppliesAt=at;
}
/** Job assignment alone is not proof that construction resumed. */
export function recordRaidBuildingWork(d:Pick<IslandDevelopment,'raid'>,job:string,target:string,at:number){
 const r=d.raid?.recovery;if(d.raid?.phase==='finished'&&r?.site&&!r.resumedAt&&at>=r.startedAt&&job==='build'&&(target===r.site.key||target===r.site.id))r.resumedAt=at;
}
