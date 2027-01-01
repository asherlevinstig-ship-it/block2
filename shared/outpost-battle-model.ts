import {readGuildField,type GuildField} from './guild-field-model';import {brightstoneTrail,roundedFrontierTrail,frontierCamp,frontierWalkable} from './frontier-model';import type {MiningOutpost} from './mining-outpost-model';
export const outpostEnemyHealth=[160,115];
const point=(p:any)=>Number.isFinite(p?.x)&&p.x>=1000&&p.x<=1640&&Number.isFinite(p?.z)&&Math.abs(p.z)<=260;
export function readOutpostBattle(r:any){return readGuildField(r,point,160);}
export function outpostBattleRoute(o:Pick<MiningOutpost,'x'|'z'>){return roundedFrontierTrail([frontierCamp,brightstoneTrail[1],{x:o.x,z:o.z+3}]);}
export function outpostRouteLength(path:{x:number;z:number}[]){return path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i].x,p.z-path[i].z),0);}
export function outpostRoutePoint(path:{x:number;z:number}[],fraction:number){let left=outpostRouteLength(path)*Math.max(0,Math.min(1,fraction));for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],length=Math.hypot(b.x-a.x,b.z-a.z);if(left<=length){const t=left/Math.max(.001,length);return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,heading:Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI};}left-=length;}return {...path.at(-1)!,heading:0};}
export const outpostBattleOptions={walkable:frontierWalkable,enemyHealth:outpostEnemyHealth,leash:22};
export function outpostBattleWon(f:GuildField|undefined){return !!f&&f.phase==='return'&&f.success&&f.enemies.every(e=>e.health===0);}
