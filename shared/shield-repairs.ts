import {publicResidentWage} from './resident-wages-model';
import type {IslandDevelopment} from './island-development';
import {shieldTiers,shieldNetwork,shieldRepairCost,type ShieldRepairJob} from './kingdom-shields-model';
import {siegePhase} from './kingdom-siege-model';
import {residentWage} from './resident-wages-model';
type Point={x:number;z:number};
export const shieldRepairsPaused=(d:IslandDevelopment,now:number)=>!!d.sieges.incoming&&now>=d.sieges.incoming.declaredAt&&['warning','active','capture'].includes(siegePhase(d.sieges.incoming,now));
export function shieldRepairGold(d:IslandDevelopment){const obligations=d.residents.reduce((n,w,i)=>n+w.arrears+Math.ceil(w.wageAccrued)+(w.present&&d.cottages[i].wood>=20&&d.cottages[i].builtAt>0?publicResidentWage(d,w)*2:0),0);return Math.max(0,d.economy.treasury-Math.max(d.steward.reserve,d.shields.repairs?.reserve??100)-obligations);}
export function shieldRepairQueue(d:IslandDevelopment){const hull=new Set(shieldNetwork(d.shields.pillars).hull.map(p=>p.id));return d.shields.pillars.filter(p=>(p.damage??0)>0).sort((a,b)=>Number((b.damage??0)>=shieldTiers[b.tier-1].strength)-Number((a.damage??0)>=shieldTiers[a.tier-1].strength)||Number(hull.has(b.id))-Number(hull.has(a.id))||(b.damage??0)/shieldTiers[b.tier-1].strength-(a.damage??0)/shieldTiers[a.tier-1].strength||a.id-b.id);}
export function shieldRepairShortage(h:{wood:number},d:IslandDevelopment,tier:number){const c=shieldRepairCost(tier);return shieldRepairGold(d)<c.gold?'Waiting for treasury gold · Keep the repair reserve and two paydays protected.':h.wood<c.wood?'Waiting for timber · Need '+c.wood+' for pillar repair.':d.stone<c.stone?'Waiting for stone · Need '+c.stone+' for pillar repair.':'';}
export function repairWorkPoint(d:IslandDevelopment,id:number){const p=d.shields.pillars.find(p=>p.id===id);return p?{x:p.x,z:p.z+2}:undefined;}
export function repairProgress(j:ShieldRepairJob){return j.doneAt?1:Math.min(1,j.work/shieldRepairCost(j.tier).work);}
/** One real builder per order; no resources are charged until a completed repair commits. */
export function advanceShieldRepair(h:{wood:number},d:IslandDevelopment,i:number,at:number,depot:Point,pathfind:(a:Point,b:Point)=>Point[]){
 const r=d.shields.repairs,w=d.residents[i];if(!r?.enabled||at<r.changedAt||!w||w.job!=='build'||!w.present||!d.cottages[i]?.builtAt||d.cottages[i].wood<20)return false;
 let j=r.job;
 if(j){const assigned=d.residents.findIndex(v=>v.id===j!.resident),worker=d.residents[assigned],pillar=d.shields.pillars.find(p=>p.id===j!.pillar);if(!worker||worker.job!=='build'||!worker.present||!d.cottages[assigned]?.builtAt||!pillar||pillar.tier!==j.tier||!j.doneAt&&(pillar.damage??0)!==j.damage){delete r.job;j=undefined;}}
 if(j?.doneAt){if(at<j.returnAt){if(w.id===j.resident){r.status='Builder returning from repaired pillar '+j.pillar+'.';return true;}return false;}delete r.job;j=undefined;}
 if(shieldRepairsPaused(d,at)){r.status='Repairs paused · Wait for the siege or capture window to end.';if(j)j.lastAt=at;return !!j&&j.resident===w.id;}
 if(j&&j.resident!==w.id)return false;if(w.missedPaydays>=2||w.hunger<20||w.rest<20){r.status='Waiting for a paid, fed and rested builder.';if(j)j.lastAt=at;return !!j;}
 if(!j){const target=shieldRepairQueue(d)[0];if(!target){r.status='All pillars are at full strength.';return false;}const shortage=shieldRepairShortage(h,d,target.tier);if(shortage){r.status=shortage;return false;}
  const point=repairWorkPoint(d,target.id)!,path=pathfind(depot,point);if(path.length<2||path.length>256||Math.hypot(path.at(-1)!.x-point.x,path.at(-1)!.z-point.z)>=2){r.status='Route blocked · Clear a path to pillar '+target.id+'.';return false;}
  const length=path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i].x,p.z-path[i].z),0),travel=Math.max(1000,Math.ceil(length/2.1*1000));
  j=r.job={pillar:target.id,resident:w.id,tier:target.tier,damage:target.damage!,startedAt:at,arrivalAt:at+travel,lastAt:at,work:0,doneAt:0,returnAt:0,path};r.status='Builder carrying supplies to pillar '+target.id+'.';return true;
 }
 const shortage=shieldRepairShortage(h,d,j.tier);if(shortage){j.lastAt=at;r.status=shortage;return true;}
 if(at<j.arrivalAt){j.lastAt=at;r.status='Builder carrying supplies to pillar '+j.pillar+'.';return true;}
 const point=repairWorkPoint(d,j.pillar)!,route=pathfind(depot,point);if(route.length<2||Math.hypot(route.at(-1)!.x-point.x,route.at(-1)!.z-point.z)>=2){j.lastAt=at;r.status='Route blocked · Clear a path to pillar '+j.pillar+'.';return true;}
 j.work=Math.min(shieldRepairCost(j.tier).work,j.work+Math.min(30000,Math.max(0,at-Math.max(j.lastAt,j.arrivalAt,d.sieges.incoming&&at>=d.sieges.incoming.declaredAt?(d.sieges.incoming.outcome==='open'?d.sieges.incoming.endsAt:d.sieges.incoming.outcome==='breached'?d.sieges.incoming.captureUntil??d.sieges.incoming.endedAt:d.sieges.incoming.endedAt):0))));j.lastAt=at;r.status='Repairing pillar '+j.pillar+' · '+Math.floor(repairProgress(j)*100)+'%';
 if(j.work<shieldRepairCost(j.tier).work)return true;
 const c=shieldRepairCost(j.tier),pillar=d.shields.pillars.find(p=>p.id===j!.pillar)!;h.wood-=c.wood;d.stone-=c.stone;d.economy.treasury-=c.gold;delete pillar.damage;j.doneAt=at;j.returnAt=at+j.arrivalAt-j.startedAt;r.lastAt=at;r.lastPillar=j.pillar;r.status='Pillar '+j.pillar+' repaired · '+c.gold+' gold, '+c.wood+' timber, '+c.stone+' stone.';d.economy.ledger.push({at,kind:'shield-repair',amount:c.gold,resident:w.id});d.economy.ledger=d.economy.ledger.slice(-96);return true;
}
