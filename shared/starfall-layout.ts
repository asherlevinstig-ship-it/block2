import {surveyShortcut} from './starfall-life-layout';
export const starfallNotice={x:-1,z:20};
export const starfallFork={x:-22,z:-32};
export const starfallCache={x:-22,z:-82,radius:2.5};
export const starfallTower={x:-28,z:-85};
export const starfallRoutes={camp:[starfallFork,{x:-33,z:-42},{x:-44,z:-53},{x:-47,z:-61},{x:-42,z:-77},{x:-24,z:-81},starfallCache],ridge:[starfallFork,{x:-5,z:-38},{x:1,z:-53},{x:-3,z:-78},{x:-12,z:-87},{x:-24,z:-81},starfallCache]} as const;
export function starfallDistance(p:{x:number;z:number},a:{x:number;z:number},b:{x:number;z:number}){const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);}
export function starfallClearance(x:number,z:number,pad=0){return Math.hypot(x-starfallTower.x,z-starfallTower.z)<7+pad||Math.hypot(x-starfallCache.x,z-starfallCache.z)<4+pad||[...Object.values(starfallRoutes),surveyShortcut].some(r=>r.some((p,i)=>i>0&&starfallDistance({x,z},r[i-1],p)<3+pad));}
export function starfallWaypoint(p:{x:number;z:number},route:'camp'|'ridge'){const points=starfallRoutes[route];let closest=0,d=Infinity;for(let i=1;i<points.length;i++){const v=starfallDistance(p,points[i-1],points[i]);if(v<d){closest=i;d=v;}}const target=points[closest];return Math.hypot(p.x-target.x,p.z-target.z)<3?points[Math.min(closest+1,points.length-1)]:target;}
