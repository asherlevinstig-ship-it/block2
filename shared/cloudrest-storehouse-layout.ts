/** Loading-yard boundaries keep both expedition approaches and the eastern exit open. */
export const storehouseWalls=[
 {x:584,z:140,w:.9,d:11,h:3.5},
 {x:586,z:135,w:4,d:.9,h:2.2},{x:586,z:146,w:4,d:.9,h:2.7},
 {x:602,z:128,w:7,d:.9,h:2.8},
 {x:607,z:131,w:.9,d:7,h:3.3},{x:607,z:150,w:.9,d:8,h:2.6},
 {x:603,z:154,w:7,d:.9,h:1.7}
];
export const storehouseArches=[{x:594,z:128,w:8.5,h:5.2,yaw:0},{x:594,z:155,w:9,h:5.5,yaw:0},{x:607,z:139,w:10,h:5.8,yaw:90}];
export const storehousePiers=[{x:590.3,z:128,h:5.5},{x:598,z:128,h:3.6},{x:589.9,z:155,h:4.9},{x:598.1,z:155,h:3.4},{x:607,z:134.7,h:5.7},{x:607,z:143.3,h:4.2}];
export const storehouseStock=[{x:601,z:145,w:1.8,d:1.6,h:2.1},{x:601.8,z:147.5,w:1.4,d:1.3,h:1.1},{x:600,z:150,w:1,d:1,h:1.2},{x:604,z:149,w:1,d:2.7,h:2.1},{x:585.5,z:138,w:1.9,d:.8,h:1.7}];
const footprints=[...storehouseWalls,...storehouseStock];
export function storehouseSolidTop(x:number,z:number){for(const w of footprints)if(Math.abs(x-w.x)<w.w/2+.3&&Math.abs(z-w.z)<w.d/2+.3)return w.h;for(const p of storehousePiers)if(Math.abs(x-p.x)<.8&&Math.abs(z-p.z)<.8)return p.h;return 0;}

export const inStorehouseYard=(x:number,z:number)=>x>581&&x<612&&z>124&&z<158;
