import {readRaidRecovery,type RaidRecovery} from './raid-recovery-model';
export type RaidPoint={x:number;z:number};
export type RaidMember={dead:boolean;escaped:boolean;looted:boolean;wood:number;stone:number};
export type RaidReport={landedAt:number;sheltered:number;guardStrikes:number;stolenWood:number;stolenStone:number;recoveredWood:number;recoveredStone:number;releasedAt:number;cancelled:boolean};
export const newRaidReport=():RaidReport=>({landedAt:0,sheltered:0,guardStrikes:0,stolenWood:0,stolenStone:0,recoveredWood:0,recoveredStone:0,releasedAt:0,cancelled:false});
export type KingdomRaid={id:string;phase:'approach'|'landing'|'raiding'|'retreat'|'finished';startedAt:number;phaseAt:number;nextAt:number;landing:RaidPoint;target:RaidPoint;shipHealth:number;members:RaidMember[];message:string;lostWood:number;lostStone:number;report?:RaidReport;recovery?:RaidRecovery};
export type RaidView=KingdomRaid&{kingdom:string;name:string;origin:RaidPoint;shipIndex:number;indices:number[]};
const integer=(v:any,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const point=(p:any)=>p&&Number.isFinite(p.x)&&Math.abs(p.x)<83&&Number.isFinite(p.z)&&p.z>=628&&p.z<=772;
export function readKingdomRaid(r:any):KingdomRaid|undefined{
 if(!r||typeof r.id!=='string'||r.id.length>80||!['approach','landing','raiding','retreat','finished'].includes(r.phase)||!point(r.landing)||!point(r.target)||!['startedAt','phaseAt','nextAt','shipHealth','lostWood','lostStone'].every(k=>integer(r[k],k==='shipHealth'?180:k.startsWith('lost')?20:Number.MAX_SAFE_INTEGER))||!Array.isArray(r.members)||r.members.length!==3)return;
 if(!r.members.every((m:any)=>typeof m.dead==='boolean'&&typeof m.escaped==='boolean'&&integer(m.wood,4)&&integer(m.stone,1)))return;
 return {id:r.id,phase:r.phase,startedAt:r.startedAt,phaseAt:r.phaseAt,nextAt:r.nextAt,landing:{...r.landing},target:{...r.target},shipHealth:r.shipHealth,members:r.members.map((m:any)=>({dead:m.dead,escaped:m.escaped,looted:m.looted===true,wood:m.wood,stone:m.stone})),message:String(r.message??'').slice(0,140),lostWood:r.lostWood,lostStone:r.lostStone,...(readRaidRecovery(r.recovery)?{recovery:readRaidRecovery(r.recovery)}:{}),...(readRaidReport(r.report)?{report:readRaidReport(r.report)}:{})};
}
export function raidShelter(r:KingdomRaid|undefined,at:number){return !!r&&at>=r.phaseAt&&at<r.phaseAt+300000&&['landing','raiding','retreat'].includes(r.phase);}
export function raidShipPose(r:KingdomRaid,origin:RaidPoint,now:number){const end={x:origin.x+r.landing.x,z:origin.z+r.landing.z-700},out={x:end.x+64,z:end.z+36};const phase=r.phase==='approach'?Math.min(1,Math.max(0,(now-r.phaseAt)/45000)):r.phase==='retreat'?1-Math.min(1,Math.max(0,(now-r.phaseAt-18000)/12000)):1;return {x:out.x+(end.x-out.x)*phase,z:out.z+(end.z-out.z)*phase,y:12+(1-phase)*17,heading:Math.atan2(end.x-out.x,end.z-out.z)*180/Math.PI+(r.phase==='retreat'?180:0)};}

function readRaidReport(raw:any):RaidReport|undefined{
 if(!raw||!['landedAt','sheltered','guardStrikes','stolenWood','stolenStone','recoveredWood','recoveredStone','releasedAt'].every(k=>integer(raw[k]))||typeof raw.cancelled!=='boolean')return;
 return {landedAt:raw.landedAt,sheltered:raw.sheltered,guardStrikes:raw.guardStrikes,stolenWood:raw.stolenWood,stolenStone:raw.stolenStone,recoveredWood:raw.recoveredWood,recoveredStone:raw.recoveredStone,releasedAt:raw.releasedAt,cancelled:raw.cancelled};
}
export const raidShelterStarted=(r:KingdomRaid)=>r.report?.landedAt||r.phaseAt;
export function raidReportRows(r:KingdomRaid){
 const p=r.report,done=r.phase==='finished',cargo=(wood:number,stone:number)=>`${wood} timber · ${stone} stone`;
 return [
  {icon:'🛬',text:p?.landedAt?'Raiders landed':r.phase==='approach'?'Airship approaching':done?'Raid ended':'Raiders landing'},
  {icon:'🏠',text:p?.sheltered?`${p.sheltered} residents sheltered`:p?.landedAt&&!done?'Residents heading home':'Shelter not recorded'},
  {icon:'🛡️',text:p?.guardStrikes?`Guards landed ${p.guardStrikes} hits`:done?'No guard hits recorded':'No guard contact yet'},
  {icon:'📦',text:p?`Taken: ${cargo(p.stolenWood,p.stolenStone)}`:'Cargo totals not recorded'},
  ...(p&&(p.stolenWood||p.stolenStone)?[{icon:'↩️',text:`Returned: ${cargo(p.recoveredWood,p.recoveredStone)}`}]:[]),
  ...(done?[{icon:p?.cancelled?'ℹ️':'✅',text:p?.cancelled?'Raid cancelled · Routines restored':'All clear · Normal routines restored'}]:[])
 ];
}
