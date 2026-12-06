/** An optional landing beside the first ferry leg; the ship's route stays unchanged. */
export const skyLookout={id:'wayfarer-lantern',name:'Wayfarer’s Lantern',x:110,z:-34,rx:7.8,rz:6.3,height:13.2};
export const skyLookoutLanding={id:'lantern-terrace',name:'Wayfarer’s Lantern terrace',x:108.5,z:-30.6};
export const skyLookoutChart={x:110,z:-34};
export const skyLookoutRegion=(x:number,z:number)=>x>100&&x<120&&z> -43&&z< -25;
export const skyLookoutEdge=(x:number,z:number)=>Math.hypot((x-skyLookout.x)/skyLookout.rx,(z-skyLookout.z)/skyLookout.rz);
export const skyLookoutHeight=(x:number,z:number)=>skyLookout.height-Math.max(0,Math.min(1,(skyLookoutEdge(x,z)-.94)/.18))*27;
export const skyLookoutProps=[
 {x:105.2,z:-31.4,w:.8,d:3.2,h:1.3},
 {x:109,z:-28.4,w:4.2,d:.65,h:1.1},
 {x:113.1,z:-37.2,w:2.8,d:2.8,h:7.6},
 {x:107.9,z:-35.5,w:.75,d:1.1,h:5.1},
 {x:112.1,z:-35.5,w:.75,d:1.1,h:5.1},
 {x:skyLookoutChart.x,z:skyLookoutChart.z,w:1.1,d:.75,h:.9}
];
export const skyLookoutWalkable=(x:number,z:number)=>skyLookoutEdge(x,z)<.88&&!skyLookoutProps.some(p=>Math.abs(x-p.x)<p.w/2+.2&&Math.abs(z-p.z)<p.d/2+.2);
export const skyLookoutSolid=(x:number,y:number,z:number)=>skyLookoutRegion(x,z)&&(
 skyLookoutProps.some(p=>Math.abs(x-p.x)<p.w/2+.3&&Math.abs(z-p.z)<p.d/2+.3&&y>skyLookout.height-.3&&y<skyLookout.height+p.h+.35)||
 Math.abs(x-110)<2.5&&Math.abs(z+35.5)<.75&&y>skyLookout.height+4.1&&y<skyLookout.height+5.5
);
