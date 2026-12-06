import {cloudrest,cloudrestEdge} from './cloudrest-shape';
export type CoastCliff={key:string;island:'cloudrest'|'sanctuary';x:number;z:number;w:number;h:number;d:number;yaw:number;topOffset:number};
export const coastCliffs:CoastCliff[]=(()=>{const rocks:CoastCliff[]=[];
 // Overlapping layers concentrate on the recessed western arrival and eastern flight approach.
 for(const [start,end,count]of [[2.42,3.48,12],[-.59,.55,13]])for(let i=0;i<count;i++){const a=start+(end-start)*i/(count-1),bx=cloudrest.x+Math.cos(a)*cloudrest.rx,bz=cloudrest.z+Math.sin(a)*cloudrest.rz,e=cloudrestEdge(bx,bz),factor=1.008+(i%3)*.006,x=cloudrest.x+(bx-cloudrest.x)/e*factor,z=cloudrest.z+(bz-cloudrest.z)/e*factor;rocks.push({key:'coast-cliff-'+(i%5+1),island:'cloudrest',x,z,w:20+(i%3)*4,h:18+(i%4)*3,d:13+(i%3)*2,yaw:90-a*180/Math.PI,topOffset:-.4-(i%3)*.4});if(i%3===1)rocks.push({key:'coast-cliff-'+((i+2)%5+1),island:'cloudrest',x:x+Math.cos(a)*4,z:z+Math.sin(a)*4,w:16,h:16,d:11,yaw:70-a*180/Math.PI,topOffset:-13});}
 // Split rock shelves replace the sanctuary's cylindrical outline; none reach the landing surface.
 for(let i=0;i<11;i++){const a=i/11*Math.PI*2;rocks.push({key:'coast-cliff-'+(i%5+1),island:'sanctuary',x:701+Math.cos(a)*13.3,z:116+Math.sin(a)*11.3,w:9+(i%3),h:13+(i%3)*2,d:7.5,yaw:90-a*180/Math.PI,topOffset:.65-(i%3)*.4});if(i%3===0)rocks.push({key:'coast-cliff-5',island:'sanctuary',x:701+Math.cos(a)*15,z:116+Math.sin(a)*13,w:8,h:8,d:7,yaw:a*180/Math.PI,topOffset:-11});}
 return rocks;})();
export function coastContains(c:CoastCliff,x:number,z:number){const a=c.yaw*Math.PI/180,dx=x-c.x,dz=z-c.z,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);return Math.hypot(lx/(c.w*.34),lz/(c.d*.34))<1;}
