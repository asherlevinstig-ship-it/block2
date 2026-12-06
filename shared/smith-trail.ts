import {walkable} from './world';
type Point={x:number;z:number};
/** Follows known roads rather than drawing a direct line through town buildings. */
export function smithTrail(from:Point,road:readonly Point[],target:Point){
 let start={...from},index=0,best=Infinity;
 for(let i=0;i<road.length-1;i++){const a=road[i],b=road[i+1],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((from.x-a.x)*dx+(from.z-a.z)*dz)/(dx*dx+dz*dz))),p={x:a.x+dx*t,z:a.z+dz*t},gap=Math.hypot(p.x-from.x,p.z-from.z);if(gap<best){best=gap;start=p;index=i+1;}}
 const points=Math.hypot(from.x-target.x,from.z-target.z)<6?[from,target]:road.length?[start,...road.slice(index),target]:[from,target],dots:Point[]=[];
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],length=Math.hypot(b.x-a.x,b.z-a.z);for(let step=0;step<=length;step+=1.25){const t=step/Math.max(.01,length),q={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};if(walkable(q.x,q.z))dots.push(q);}}
 return dots;
}
