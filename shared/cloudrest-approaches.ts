import {cloudrestMainRoute,cloudrestLowerRoute,cloudrestSalvage} from './cloudrest-routes';
export const cloudrestApproaches={
 lower:{name:'Lower trail',hint:'A longer walk around the Guardian courtyard. No combat or special power required.',points:cloudrestLowerRoute},
 road:{name:'Main road',hint:'Through the Guardian courtyard. Fight, evade, distract or travel with allies.',points:cloudrestMainRoute.slice(0,-1)},
 sky:{name:'Sky approach',hint:'Fly to the storehouse, land in its open yard and dismount to recover the cache.',points:[cloudrestSalvage]}
} as const;
export type CloudrestApproach=keyof typeof cloudrestApproaches;
/** Choose the nearest route segment, then guide forward; joining halfway never sends players back to camp. */
export function approachWaypoint(p:{x:number;z:number},choice:CloudrestApproach){
 const points=cloudrestApproaches[choice].points;if(Math.hypot(p.x-cloudrestSalvage.x,p.z-cloudrestSalvage.z)<26||points.length===1)return cloudrestSalvage;
 let best=Infinity,index=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1))),d=Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);if(d<best){best=d;index=i;}}
 if(index<points.length-1&&Math.hypot(p.x-points[index].x,p.z-points[index].z)<6)index++;return points[index];
}
