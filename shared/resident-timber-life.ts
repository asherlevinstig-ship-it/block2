import type {IslandDevelopment} from './island-development';
import {residentTarget} from './resident-jobs';
/** Presentation only. Timber is awarded by the existing authoritative harvest simulation. */
export function residentTimberLife(d:IslandDevelopment,i:number,now:number){
 const w=d.residents[i];if(!w?.present||w.job!=='wood')return;if(d.cooperation?.job?.recipient===w.id&&d.cooperation.job.startedAt===w.timberDelivery?.at)return;
 const target=residentTarget(d,i,'wood'),tree=d.trees.find(t=>t.id===target.id);
 if(!tree||tree.hits<4||!tree.regrowAt||tree.hitAt!==(w.timberDelivery?.at??w.lastAt)||tree.hitAt<w.assignedAt||now<tree.hitAt)return;
 const age=now-tree.hitAt;
 const phase=age<6000?'carrying':age<8000?'unloading':age<14000?'returning':'waiting';
 return {key:i+':'+tree.id+':'+tree.hitAt,at:tree.hitAt,amount:w.timberDelivery?.at===tree.hitAt?w.timberDelivery.amount:undefined,target,phase,progress:phase==='carrying'?age/6000:phase==='returning'?(age-8000)/6000:1};
}
export class ResidentDeliveryTracker{
 private seen=new Map<number,{key:string;carried:boolean;shown:boolean}>();
 update(d:IslandDevelopment,i:number,now:number){const life=residentTimberLife(d,i,now);if(!life){this.seen.delete(i);return false;}let record=this.seen.get(i);if(record?.key!==life.key){record={key:life.key,carried:false,shown:false};this.seen.set(i,record);}if(life.phase==='carrying')record.carried=true;if(life.phase==='unloading'&&record.carried&&!record.shown){record.shown=true;return true;}return false;}
}
