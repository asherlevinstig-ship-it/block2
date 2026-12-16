/** Durable guard equipment and recovery. Runtime movement is streamed separately. */
export const guardHealth=120,guardKitGold=25,guardKitIron=3,guardLimit=2;
export type GuardKit={health:number;hurtAt:number;recoverAt:number};
export function readGuardKit(raw:any):GuardKit|undefined{if(!raw||typeof raw!=='object')return;const n=(v:any,max:number)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;return {health:n(raw.health,guardHealth),hurtAt:n(raw.hurtAt,Number.MAX_SAFE_INTEGER),recoverAt:n(raw.recoverAt,Number.MAX_SAFE_INTEGER)};}
export function recoveredGuardHealth(kit:GuardKit,now:number){if(kit.recoverAt>now)return kit.health;return Math.min(guardHealth,kit.health+Math.floor(Math.max(0,now-Math.max(kit.recoverAt,kit.hurtAt)-10000)/1000));}
export type GuardView={appearance?:number;awakenedAt?:number;awakened?:true;abilityAt?:number;id:string;kingdom:string;defending?:string;mission?:string;resident:string;name:string;x:number;z:number;heading:number;health:number;state:'patrol'|'pursue'|'attack'|'retreat'|'recover'|'off-duty'|'unpaid'|'blocked'|'boarding';swingAt:number;hitAt:number;moving:boolean};
