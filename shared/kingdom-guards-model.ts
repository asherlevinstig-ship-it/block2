import {townUpgradeComplete} from './town-upgrades-model';
/** Durable guard equipment and recovery. Runtime movement is streamed separately. */
export const guardRaidDamage=14,guardRaidRetaliation=6;
export const guardHealth=120,guardKitGold=25,guardKitIron=3,guardLimit=2;
export const guardPatrolRadius=30,guardAwarenessRadius=8;
export const guardPatrolRange=(d:Pick<import('./island-development').IslandDevelopment,'townUpgrades'>)=>townUpgradeComplete(d,'guard-post')?42:guardPatrolRadius;
export const inGuardPatrol=(post:{x:number;z:number},point:{x:number;z:number},radius=guardPatrolRadius)=>Math.hypot(post.x-point.x,post.z-point.z)<=radius;
/** Keep a small central medicine stock for employed guards before automatic sales. */
export function guardMedicineReserve(d:Pick<import('./island-development').IslandDevelopment,'steward'|'projects'|'residents'|'cottages'>){return d.steward.enabled&&d.projects.some(p=>p.id==='guard-post'&&p.builtAt>0)?Math.min(guardLimit,d.residents.filter((w,i)=>w.present&&d.cottages[i]?.builtAt>0&&w.job==='guard'&&w.guard).length):0;}
export type GuardKit={health:number;hurtAt:number;recoverAt:number};
export function readGuardKit(raw:any):GuardKit|undefined{if(!raw||typeof raw!=='object')return;const n=(v:any,max:number)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;return {health:n(raw.health,guardHealth),hurtAt:n(raw.hurtAt,Number.MAX_SAFE_INTEGER),recoverAt:n(raw.recoverAt,Number.MAX_SAFE_INTEGER)};}
export function recoveredGuardHealth(kit:GuardKit,now:number){if(kit.recoverAt>now)return kit.health;return Math.min(guardHealth,kit.health+Math.floor(Math.max(0,now-Math.max(kit.recoverAt,kit.hurtAt)-10000)/1000));}
export type GuardView={quarry?:true;y?:number;invasion?:true;protecting?:string;appearance?:number;awakenedAt?:number;awakened?:true;abilityAt?:number;id:string;kingdom:string;defending?:string;mission?:string;resident:string;name:string;x:number;z:number;heading:number;health:number;state:'patrol'|'pursue'|'attack'|'retreat'|'recover'|'off-duty'|'unpaid'|'blocked'|'boarding';swingAt:number;hitAt:number;moving:boolean};
