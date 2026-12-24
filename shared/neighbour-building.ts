import type {IslandDevelopment} from './island-development';
import {islandBuildingTypes,projectComplete} from './island-planning';

export type NeighbourBuilding={id:string;stamp:string;name:string;cohort:number;startedAt:number;completedAt:number;wood:number;stone:number;workers:{id:string;name:string;wood:number;stone:number}[]};
const count=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&Number(v)>=0&&Number(v)<=max;
export function readNeighbourBuilding(raw:unknown):NeighbourBuilding|undefined{
 const r=raw as NeighbourBuilding|undefined;
 if(!r||!islandBuildingTypes.some(t=>t.id===r.id)||typeof r.stamp!=='string'||r.stamp.length>120||!count(r.cohort)||!r.cohort||!count(r.startedAt)||r.startedAt<r.cohort||!count(r.completedAt)||r.completedAt>0&&r.completedAt<r.startedAt||!count(r.wood,10000)||!count(r.stone,10000)||!Array.isArray(r.workers)||!r.workers.length||r.workers.length>8)return;
 const ids=new Set<string>();for(const w of r.workers){if(!w||typeof w.id!=='string'||!w.id||w.id.length>96||ids.has(w.id)||typeof w.name!=='string'||!w.name||w.name.length>40||!count(w.wood,10000)||!count(w.stone,10000))return;ids.add(w.id);}
 if(r.workers.reduce((n,w)=>n+w.wood,0)!==r.wood||r.workers.reduce((n,w)=>n+w.stone,0)!==r.stone||!r.wood&&!r.stone)return;
 const type=islandBuildingTypes.find(t=>t.id===r.id)!;return {id:r.id,stamp:r.stamp,name:type.name,cohort:r.cohort,startedAt:r.startedAt,completedAt:r.completedAt,wood:r.wood,stone:r.stone,workers:r.workers.map(w=>({id:w.id,name:w.name,wood:w.wood,stone:w.stone}))};
}
const stamp=(p:{x:number;z:number;rotation:number;placedAt:number})=>[p.x,p.z,p.rotation,p.placedAt].join('/');
export function neighbourBuildSnapshot(d:IslandDevelopment,id:string){const p=d.projects.find(p=>p.id===id);return p?{id,stamp:stamp(p),wood:p.wood,stone:p.stone}:undefined;}
/** Receipt after successful paid automatic work: never counts a road step or a failed delivery. */
export function recordNeighbourBuild(d:IslandDevelopment,worker:string,before:ReturnType<typeof neighbourBuildSnapshot>,at:number){
 const c=d.population.citizens?.find(c=>c.id===worker),p=before&&d.projects.find(p=>p.id===before.id),type=p&&islandBuildingTypes.find(t=>t.id===p.id);
 if(!d.steward.enabled||!c?.work?.firstAssignment||c.work.manual||!p||!type||!before||stamp(p)!==before.stamp||p.placedAt<c.joinedAt||p.placedAt>at||at<c.joinedAt)return false;
 const wood=Math.max(0,p.wood-before.wood),stone=Math.max(0,p.stone-before.stone);if(!wood&&!stone)return false;
 let r=d.population.neighbourBuilding;
 if(r?.completedAt&&c.joinedAt>r.cohort)r=undefined;
 if(r&&(r.id!==p.id||r.stamp!==before.stamp||r.completedAt))return false;
 if(!r)r=d.population.neighbourBuilding={id:p.id,stamp:before.stamp,name:type.name,cohort:c.joinedAt,startedAt:at,completedAt:0,wood:0,stone:0,workers:[]};
 let w=r.workers.find(w=>w.id===c.id);if(!w){if(r.workers.length>=8)return false;r.workers.push(w={id:c.id,name:c.name,wood:0,stone:0});}
 w.wood+=wood;w.stone+=stone;r.wood+=wood;r.stone+=stone;
 if(projectComplete(p))r.completedAt=p.builtAt;return true;
}
/** Named builders may deliver the last load; the saved household contribution remains factual. */
export function advanceNeighbourBuilding(d:IslandDevelopment){
 const r=d.population.neighbourBuilding;if(!r||r.completedAt)return false;const p=d.projects.find(p=>p.id===r.id);
 if(!p||stamp(p)!==r.stamp){delete d.population.neighbourBuilding;return true;}
 if(projectComplete(p)){r.completedAt=p.builtAt;return true;}return false;
}
export function neighbourBuildingView(d:IslandDevelopment){const r=d.population.neighbourBuilding,p=r&&d.projects.find(p=>p.id===r.id);if(!r||!p||stamp(p)!==r.stamp)return;
 const t=islandBuildingTypes.find(t=>t.id===p.id)!;return {...r,progress:Math.min(1,(p.wood+p.stone)/(t.wood+t.stone)),result:r.completedAt?'Our new neighbours helped finish the '+r.name+'.':undefined};
}
export function neighbourBuildingNotice(d:IslandDevelopment,at:number){const r=neighbourBuildingView(d);return r?.completedAt&&at>=r.completedAt&&at<r.completedAt+8000?{id:'neighbour-building:'+r.completedAt,text:r.result!}:undefined;}
