import {isKingdomDirection,type KingdomDirection} from './kingdom-direction';

export type DirectionProject={direction:KingdomDirection;target:string;startedAt:number;readyAt:number;completedAt:number;amount:number;sales:number;workers:string[]};
const count=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0?Math.min(Number(v),1e12):0;
export function readDirectionProject(raw:unknown):DirectionProject|undefined{
 const r=raw as DirectionProject|undefined;
 if(!r||!isKingdomDirection(r.direction)||!count(r.startedAt)||typeof r.target!=='string'||! /^(airship-dock|granary|lumberyard|stoneworks|cottage:(willow|meadow|sunrise|brook|cedar|fern|oak|starling)|home:(new|[1-9][0-9]{0,5}))$/.test(r.target))return;
 return {direction:r.direction,target:r.target,startedAt:count(r.startedAt),readyAt:count(r.readyAt),completedAt:count(r.completedAt),amount:count(r.amount),sales:count(r.sales),workers:Array.isArray(r.workers)?r.workers.filter((v):v is string=>typeof v==='string'&&v.length<=96).slice(-6):[]};
}
