export const archiveMemories=[
 {id:'river',x:-38.5,z:235,name:'The River Road',story:'Before the islands broke apart, this vault supplied villages along a single great river.'},
 {id:'stars',x:-33,z:242,name:'The Star Charts',story:'The archivists mapped safe passages between the floating islands. Their lamps still remember the way.'},
 {id:'keepers',x:-29,z:230,name:'The Last Keepers',story:'When the roads fell silent, the keepers sealed their tools here for whoever would rebuild them.'}
] as const;
export const archiveReadDuration=1400;
export type ArchiveState={mask:number;eventAt:number;lastNode:string;work:Record<string,{node:string;at:number}>};
export const newArchiveState=():ArchiveState=>({mask:0,eventAt:0,lastNode:'',work:{}});
export const archiveProgress=(s:ArchiveState)=>[1,2,4].filter(bit=>s.mask&bit).length;
export function archivePulse(startedAt:number,now:number){const elapsed=now-startedAt-2500,cycle=Math.floor(Math.max(0,elapsed)/5000),phase=elapsed<0?'safe':elapsed%5000<1600?'warning':elapsed%5000<2050?'active':'safe';return {cycle,phase,z:cycle%2?238:232,x:-33.5,w:10.6,d:1.8,progress:phase==='warning'?(elapsed%5000)/1600:phase==='active'?1:0};}
export const inArchive=(p:{x:number;z:number})=>p.x< -27.4&&p.x> -40.4&&p.z>225.6&&p.z<244.4;
export const pulseContains=(pulse:ReturnType<typeof archivePulse>,p:{x:number;z:number})=>inArchive(p)&&Math.abs(p.x-pulse.x)<=pulse.w/2&&Math.abs(p.z-pulse.z)<=pulse.d/2;
type Reader={x:number;z:number;health:number;rideMode?:string;castAt?:number;woodcutTree?:string;hitAt:number;swingAt:number;heading:number};
/** Timed interactions and damage run on the server; clients only draw the shared clock. */
export class ArchiveExploration{
 private jobs=new Map<string,{node:string;at:number;x:number;z:number;hitAt:number}>();private struck=new Map<string,number>();readonly contributors=new Set<string>();
 reset(state:ArchiveState){this.jobs.clear();this.struck.clear();this.contributors.clear();Object.assign(state,newArchiveState());}
 action(id:string,h:Reader,node:unknown,room:{status:string},state:ArchiveState,now:number){
  if(node==='cache')return {ok:false,message:'Restore all three memory seals to open the Archive cache.'};
  const index=archiveMemories.findIndex(n=>n.id===node),memory=archiveMemories[index];if(!memory)return {ok:false,message:'Choose a memory seal in the Crystal Archive.'};
  if(h.health<=0||h.rideMode&&h.rideMode!=='off'||h.castAt||h.woodcutTree||!inArchive(h)||Math.hypot(h.x-memory.x,h.z-memory.z)>2)return {ok:false,message:'Approach the memory seal on foot and finish your activity.'};
  if(room.status==='idle')return {ok:false,message:'The central sentinels must be defeated first.'};
  if(state.mask&(1<<index)){if(room.status==='active')this.contributors.add(id);return {ok:true,message:memory.story};}
  if(room.status!=='active')return {ok:false,message:'This expedition has ended.'};
  if(this.jobs.has(id))return {ok:false,message:'Stay still to finish reading, or move to stop.'};
  this.jobs.set(id,{node:memory.id,at:now,x:h.x,z:h.z,hitAt:h.hitAt});state.work[id]={node:memory.id,at:now};h.heading=Math.atan2(memory.x-h.x,memory.z-h.z)*180/Math.PI;return {ok:true,message:'Reading '+memory.name+' · Stay still for a moment.'};
 }
 update<T extends Reader>(players:ReadonlyMap<string,T>,room:{status:string;startedAt:number},state:ArchiveState,now:number,hurt:(id:string,h:T,amount:number,from:{x:number;z:number})=>void,dodging:(h:T)=>boolean){
  if(room.status!=='active'){for(const id of this.jobs.keys())delete state.work[id];this.jobs.clear();return false;}
  const pulse=archivePulse(room.startedAt,now);if(pulse.phase==='active')for(const [id,h] of players)if(h.health>0&&(!h.rideMode||h.rideMode==='off')&&pulseContains(pulse,h)&&this.struck.get(id)!==pulse.cycle){this.struck.set(id,pulse.cycle);if(!dodging(h))hurt(id,h,10,{x:pulse.x,z:pulse.z});}
  for(const [id,job] of this.jobs){const h=players.get(id);if(!h||h.health<=0||!inArchive(h)||Math.hypot(h.x-job.x,h.z-job.z)>.18||h.hitAt>job.hitAt||h.swingAt>job.at||h.castAt||h.woodcutTree||h.rideMode&&h.rideMode!=='off'){this.jobs.delete(id);delete state.work[id];continue;}
   if(now-job.at<archiveReadDuration)continue;const index=archiveMemories.findIndex(n=>n.id===job.node);state.mask|=1<<index;state.lastNode=job.node;state.eventAt=now;this.contributors.add(id);this.jobs.delete(id);delete state.work[id];
  }
  return state.mask===7;
 }
}
