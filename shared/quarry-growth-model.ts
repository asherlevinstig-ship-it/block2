import type {IslandDevelopment} from './island-development';
import {isKingdomFocusId,type KingdomFocusId} from './kingdom-focus-model';

export type QuarryGrowth={battle:string;wonAt:number;delivered:number;deliveredAt:number;available:number;used:number;target?:{key:string;stamp:number;card:KingdomFocusId;stone:number;completedAt:number}};
const count=(v:any,max=4294967295)=>Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
export function readQuarryGrowth(r:any):QuarryGrowth|undefined{
 if(!r||typeof r.battle!=='string'||! /^[a-f0-9]{24}:q[1-9][0-9]{0,9}$/.test(r.battle)||!count(r.wonAt,Number.MAX_SAFE_INTEGER))return;
 const delivered=count(r.delivered),used=Math.min(delivered,count(r.used)),t=r.target;
 return {battle:r.battle,wonAt:r.wonAt,delivered,deliveredAt:count(r.deliveredAt,Number.MAX_SAFE_INTEGER),available:Math.min(delivered-used,count(r.available)),used,...(typeof t?.key==='string'&&/^(?:town:)?[a-z][a-z0-9:-]{0,63}$/.test(t.key)&&count(t.stamp,Number.MAX_SAFE_INTEGER)&&isKingdomFocusId(t.card)?{target:{key:t.key,stamp:t.stamp,card:t.card,stone:Math.min(used,count(t.stone)),completedAt:count(t.completedAt,Number.MAX_SAFE_INTEGER)}}:{})};
}
/** A construction identity survives reloads but cannot be reused by a replacement blueprint. */
export function quarryProjectStamp(d:IslandDevelopment,key:string){
 if(key.startsWith('town:'))return d.townUpgrades?.find(u=>'town:'+u.target===key)?.startedAt??0;
 if(key.startsWith('home:'))return d.population.housing?.homes.find(h=>h.id===key)?.placedAt??0;
 return d.projects.find(p=>p.id===key)?.placedAt??0;
}
export function quarryGrowthPriority(d:IslandDevelopment){const g=d.steward.frontierResource?.growth,t=g?.target;return !d.projects.some(p=>['kitchen','vegetable-patch','granary'].includes(p.id)&&!p.builtAt)&&d.steward.enabled&&t&&!t.completedAt&&d.steward.cards?.includes(t.card)&&quarryProjectStamp(d,t.key)===t.stamp?t.key:undefined;}
