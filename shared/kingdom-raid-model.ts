import {readRaidRecovery,type RaidRecovery} from './raid-recovery-model';
export const raidRaiderHealth=48,raidChiefHealth=90;
export type RaidPoint={x:number;z:number};
export type RaidMember={dead:boolean;escaped:boolean;looted:boolean;wood:number;stone:number};
export type RaidReport={landedAt:number;sheltered:number;guardStrikes:number;stolenWood:number;stolenStone:number;recoveredWood:number;recoveredStone:number;releasedAt:number;cancelled:boolean};
export type RaidScout={health:number;landedAt:number;spottedAt:number;observedAt:number;returningAt:number;resolvedAt:number;outcome:'pending'|'reported'|'defeated'|'withdrawn';position?:RaidPoint};
export const newRaidReport=():RaidReport=>({landedAt:0,sheltered:0,guardStrikes:0,stolenWood:0,stolenStone:0,recoveredWood:0,recoveredStone:0,releasedAt:0,cancelled:false});
export type KingdomRaid={id:string;phase:'approach'|'landing'|'scouting'|'rallying'|'raiding'|'retreat'|'finished';startedAt:number;phaseAt:number;nextAt:number;landing:RaidPoint;target:RaidPoint;targetId?:string;targetName?:string;shipHealth:number;members:RaidMember[];message:string;lostWood:number;lostStone:number;report?:RaidReport;recovery?:RaidRecovery;scout?:RaidScout};
export type RaidView=KingdomRaid&{kingdom:string;name:string;origin:RaidPoint;shipIndex:number;indices:number[]};
const integer=(v:any,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const point=(p:any)=>p&&Number.isFinite(p.x)&&Math.abs(p.x)<83&&Number.isFinite(p.z)&&p.z>=628&&p.z<=772;
export function readKingdomRaid(r:any):KingdomRaid|undefined{
 if(!r||typeof r.id!=='string'||r.id.length>80||!['approach','landing','scouting','rallying','raiding','retreat','finished'].includes(r.phase)||!point(r.landing)||!point(r.target)||!['startedAt','phaseAt','nextAt','shipHealth','lostWood','lostStone'].every(k=>integer(r[k],k==='shipHealth'?180:k.startsWith('lost')?20:Number.MAX_SAFE_INTEGER))||!Array.isArray(r.members)||r.members.length!==3)return;
 if(!r.members.every((m:any)=>typeof m.dead==='boolean'&&typeof m.escaped==='boolean'&&integer(m.wood,4)&&integer(m.stone,1)))return;
 const scout=readRaidScout(r.scout);if(r.scout!==undefined&&!scout||['scouting','rallying'].includes(r.phase)&&!scout||r.phase==='scouting'&&scout?.outcome!=='pending'||r.phase==='rallying'&&scout?.outcome!=='reported')return;
 return {id:r.id,phase:r.phase,startedAt:r.startedAt,phaseAt:r.phaseAt,nextAt:r.nextAt,landing:{...r.landing},target:{...r.target},shipHealth:r.shipHealth,members:r.members.map((m:any)=>({dead:m.dead,escaped:m.escaped,looted:m.looted===true,wood:m.wood,stone:m.stone})),message:String(r.message??'').slice(0,140),lostWood:r.lostWood,lostStone:r.lostStone,...(['hall','lumberyard','stoneworks','warehouse'].includes(r.targetId)?{targetId:r.targetId,targetName:String(r.targetName??'Supplies').slice(0,48)}:{}),...(scout?{scout}:{}),...(readRaidRecovery(r.recovery)?{recovery:readRaidRecovery(r.recovery)}:{}),...(readRaidReport(r.report)?{report:readRaidReport(r.report)}:{})};
}
export const raidScoutMission=(r:KingdomRaid)=>!!r.scout&&r.scout.outcome!=='reported';
export function raidShelter(r:KingdomRaid|undefined,at:number){return !!r&&!raidScoutMission(r)&&at>=r.phaseAt&&at<r.phaseAt+300000&&['landing','raiding','retreat'].includes(r.phase);}
export function raidShipPose(r:KingdomRaid,origin:RaidPoint,now:number){const end={x:origin.x+r.landing.x,z:origin.z+r.landing.z-700},out={x:end.x+64,z:end.z+36};const leaving=r.phase==='retreat'||r.phase==='rallying',phase=r.phase==='approach'?Math.min(1,Math.max(0,(now-r.phaseAt)/45000)):leaving?1-Math.min(1,Math.max(0,(now-r.phaseAt-(r.phase==='retreat'?18000:0))/12000)):1;return {x:out.x+(end.x-out.x)*phase,z:out.z+(end.z-out.z)*phase,y:12+(1-phase)*17,heading:Math.atan2(end.x-out.x,end.z-out.z)*180/Math.PI+(leaving?180:0)};}
export const raidPhaseDuration=(r:KingdomRaid)=>r.phase==='approach'?45000:r.phase==='landing'?12000:r.phase==='scouting'?90000:r.phase==='raiding'?150000:30000;
export function raidEnemyHealth(r:KingdomRaid,i:number){if(i===3)return ['approach','rallying','finished'].includes(r.phase)?0:r.shipHealth;const m=r.members[i];if(!m||m.dead||m.escaped)return 0;if(raidScoutMission(r))return i===0&&r.phase==='scouting'?r.scout!.health:0;return ['raiding','retreat'].includes(r.phase)?i===2?raidChiefHealth:raidRaiderHealth:0;}
function readRaidScout(raw:any):RaidScout|undefined{if(!raw||!integer(raw.health,32)||!['landedAt','spottedAt','observedAt','returningAt','resolvedAt'].every(k=>integer(raw[k]))||!['pending','reported','defeated','withdrawn'].includes(raw.outcome)||raw.position!==undefined&&!point(raw.position))return;return {health:raw.health,landedAt:raw.landedAt,spottedAt:raw.spottedAt,observedAt:raw.observedAt,returningAt:raw.returningAt,resolvedAt:raw.resolvedAt,outcome:raw.outcome,...(raw.position?{position:{x:raw.position.x,z:raw.position.z}}:{})};}

function readRaidReport(raw:any):RaidReport|undefined{
 if(!raw||!['landedAt','sheltered','guardStrikes','stolenWood','stolenStone','recoveredWood','recoveredStone','releasedAt'].every(k=>integer(raw[k]))||typeof raw.cancelled!=='boolean')return;
 return {landedAt:raw.landedAt,sheltered:raw.sheltered,guardStrikes:raw.guardStrikes,stolenWood:raw.stolenWood,stolenStone:raw.stolenStone,recoveredWood:raw.recoveredWood,recoveredStone:raw.recoveredStone,releasedAt:raw.releasedAt,cancelled:raw.cancelled};
}
export const raidShelterStarted=(r:KingdomRaid)=>r.report?.landedAt||r.phaseAt;
export function raidReportRows(r:KingdomRaid){
 const p=r.report,done=r.phase==='finished',cargo=(wood:number,stone:number)=>`${wood} timber · ${stone} stone`;
 const scout=r.scout,scouting=raidScoutMission(r);
 const scoutingRows=scout?[{icon:'🔎',text:scout.outcome==='defeated'?'Scout defeated · Attack delayed':scout.outcome==='withdrawn'?'Scout failed to report · Attack delayed':scout.outcome==='reported'?'Scout escaped · Three raiders called':scout.spottedAt?'Guards spotted the scout':scout.landedAt?'Scout investigating supplies':'Scout airship approaching'},...(r.targetName?[{icon:'📦',text:'Target: '+r.targetName}]:[])]:[];
 if(scouting)return [...scoutingRows,...(p?.guardStrikes?[{icon:'🛡️',text:`Guards landed ${p.guardStrikes} hits`}]:[]),...(done?[{icon:'✅',text:p?.cancelled?'Scout patrol cancelled':'Supplies safe · Normal routines continue'}]:[])];
 if(scout&&!done)return [
  {icon:'📦',text:'Target: '+(r.targetName??'Supplies')},
  {icon:'🏠',text:p?.sheltered?`${p.sheltered} residents sheltered`:p?.landedAt?'Residents heading home':'Shelter starts when raiders land'},
  ...(p?.guardStrikes?[{icon:'🛡️',text:`Guards landed ${p.guardStrikes} hits`}]:[]),
  ...(p&&(p.stolenWood||p.stolenStone)?[{icon:'↩️',text:`Recover cargo: ${cargo(Math.max(0,p.stolenWood-p.recoveredWood),Math.max(0,p.stolenStone-p.recoveredStone))}`}]:[])
 ];
 return [
  ...scoutingRows,
  {icon:'🛬',text:p?.landedAt?'Raiders landed':r.phase==='approach'?'Airship approaching':done?'Raid ended':'Raiders landing'},
  {icon:'🏠',text:p?.sheltered?`${p.sheltered} residents sheltered`:p?.landedAt&&!done?'Residents heading home':'Shelter not recorded'},
  {icon:'🛡️',text:p?.guardStrikes?`Guards landed ${p.guardStrikes} hits`:done?'No guard hits recorded':'No guard contact yet'},
  {icon:'📦',text:p?`Taken: ${cargo(p.stolenWood,p.stolenStone)}`:'Cargo totals not recorded'},
  ...(p&&(p.stolenWood||p.stolenStone)?[{icon:'↩️',text:`Returned: ${cargo(p.recoveredWood,p.recoveredStone)}`}]:[]),
  ...(done?[{icon:p?.cancelled?'ℹ️':'✅',text:p?.cancelled?'Raid cancelled · Routines restored':'All clear · Normal routines restored'}]:[])
 ];
}
