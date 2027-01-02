import {readOutpostDefence,type OutpostDefence} from './outpost-defence-model';
import {readRoamingPack,type RoamingPack} from './roaming-pack-model';
import {readCitizenFerryJourney,type CitizenFerryLeg} from './citizen-ferry-journey-model';
import {frontierWalkable} from './frontier-model';
export const miningSite={x:1160,z:105},miningBatch=24,miningWalkMs=180000,miningEffortMs=30000;
export type MiningTrip={kind:'crew'|'supplies'|'stone'|'recall'|'repair';legs:CitizenFerryLeg[];startedAt:number;readyAt:number;stone:number;gold:number;meals:number};
export type MiningOutpost={battleShelter?:true;defence?:OutpostDefence;pack?:RoamingPack;dragonLoaded?:number;x:number;z:number;placedAt:number;enabled:boolean;waitingWorkers:string[];crew:{id:string;name:string;appearance:number}[];trip?:MiningTrip;fundedAt:number;builtAt:number;buildWork:number;nextAt:number;batchPaid:boolean;mined:number;delivered:number;shipments:number;spent:number;raid:number;threatAt:number;clearedAt:number;recall:boolean;status:string};
export function miningPlotReason(x:number,z:number,others:{x:number;z:number}[]=[]){
 if(!Number.isFinite(x)||!Number.isFinite(z)||x%2||z%2)return 'Choose a spot on the two-metre grid.';
 const distance=Math.hypot(x-miningSite.x,z-miningSite.z);
 if(distance<10||distance>34)return 'Choose open ground 10–34m from the quarry.';
 if(Math.abs(z-105)<6)return 'Leave the southern trail clear.';
 if([-4,0,4].some(dx=>[-4,0,4].some(dz=>!frontierWalkable(x+dx,z+dz))))return 'Choose flat, reachable ground away from the edge.';
 if(others.some(p=>Math.hypot(x-p.x,z-p.z)<10))return 'Another kingdom has a camp here. Choose a free spot.';
 return '';
}
export function readMiningOutpost(r:any):MiningOutpost|undefined{
 const n=(v:any,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
 if(!r||!n(r.placedAt)||miningPlotReason(r.x,r.z))return;
 const seen=new Set<string>(),crew=(Array.isArray(r.crew)?r.crew:[]).slice(0,2).flatMap((c:any)=>{if(typeof c?.id!=='string'||!c.id||c.id.length>96||seen.has(c.id)||typeof c.name!=='string')return [];seen.add(c.id);return [{id:c.id,name:c.name.slice(0,40),appearance:n(c.appearance,255)}];});
 const t=r.trip,legs=readCitizenFerryJourney(t?.legs),trip:MiningTrip|undefined=legs&&['crew','supplies','stone','recall','repair'].includes(t.kind)&&n(t.startedAt)&&n(t.readyAt)>=legs.at(-1)!.arrivalAt&&legs.at(-1)!.arrivalAt>=t.startedAt?{kind:t.kind,legs,startedAt:n(t.startedAt),readyAt:n(t.readyAt),stone:n(t.stone,miningBatch),gold:n(t.gold,1000),meals:n(t.meals,4)}:undefined;
 return {...(r.battleShelter===true?{battleShelter:true as const}:{}),...(readOutpostDefence(r.defence)?{defence:readOutpostDefence(r.defence)}:{}),...(readRoamingPack(r.pack)?{pack:readRoamingPack(r.pack)}:{}),dragonLoaded:n(r.dragonLoaded,24),x:r.x,z:r.z,placedAt:n(r.placedAt),enabled:r.enabled===true,waitingWorkers:[...new Set<string>((Array.isArray(r.waitingWorkers)?r.waitingWorkers:[]).filter((v:any)=>typeof v==='string'&&v.length>0&&v.length<=96))].slice(0,2),crew,...(trip?{trip}:{}),fundedAt:n(r.fundedAt),builtAt:n(r.builtAt),buildWork:n(r.buildWork,3),nextAt:n(r.nextAt),batchPaid:r.batchPaid===true,mined:n(r.mined,miningBatch),delivered:n(r.delivered,4294967295),shipments:n(r.shipments,1000000),spent:n(r.spent,4294967295),raid:n(r.raid,1000000),threatAt:n(r.threatAt),clearedAt:n(r.clearedAt),recall:r.recall===true,status:typeof r.status==='string'?r.status.slice(0,180):'Waiting for the Steward.'};
}
