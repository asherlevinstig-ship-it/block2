/** Composed arrival landmarks shared by rendering and physical movement. */
export const arrivalCliffs=[
 {x:420,z:158,w:14,h:10,d:12,yaw:25},
 {x:441,z:185,w:13,h:8,d:11,yaw:120},
 {x:451,z:141,w:11,h:7,d:10,yaw:55},
 {x:473,z:126,w:13,h:8,d:10,yaw:20}
];
export const arrivalTrees=[
 {x:426,z:150,h:10},{x:433,z:148,h:8},{x:443,z:179,h:9},
 {x:453,z:173,h:8},{x:451,z:144,h:9},{x:465,z:137,h:10},
 {x:471,z:153,h:7},{x:484,z:128,h:8},{x:482,z:155,h:8}
];
export const arrivalGateway={x:460,z:153,yaw:-60};
export const monasteryWalls=[
 {x:488,z:122,w:.8,d:7,h:3.2},
 {x:498,z:120,w:.8,d:3,h:2.4},
 {x:503,z:115.5,w:8,d:.8,h:2.8},
 {x:512,z:118,w:.8,d:5,h:3.6}
];
export function arrivalSolidTop(x:number,z:number){
 for(const c of arrivalCliffs)if(Math.hypot((x-c.x)/(c.w*.34+.4),(z-c.z)/(c.d*.34+.4))<1)return c.h;
 for(const t of arrivalTrees)if(Math.hypot(x-t.x,z-t.z)<.7)return 2;
 for(const w of monasteryWalls)if(Math.abs(x-w.x)<w.w/2+.3&&Math.abs(z-w.z)<w.d/2+.3)return w.h;
 return 0;
}
