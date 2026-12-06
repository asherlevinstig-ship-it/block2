/** The guardian retains a broad unobstructed floor and three permanently open exits. */
export const courtyardWalls=[
 {x:533,z:99,w:.9,d:11,h:3.3}, {x:533,z:124,w:.9,d:8,h:2.4},
 {x:544,z:131,w:12,d:.9,h:2.4}, {x:566,z:131,w:8,d:.9,h:1.6},
 {x:578,z:119,w:.9,d:9,h:3.1}
];
export const courtyardArches=[
 {x:533,z:113,w:10.5,h:6.4,yaw:90},
 {x:573,z:103,w:10.5,h:6.8,yaw:63.435},
 {x:548,z:90,w:8,h:6.2,yaw:0}, {x:558,z:90,w:8,h:4.8,yaw:0}
];
export const courtyardPiers=[
 {x:533,z:108.7,h:6.8},{x:533,z:117.3,h:5.4},
 {x:574.9,z:99.2,h:7.1},{x:571.1,z:106.8,h:5.7},
 {x:544,z:90,h:6.7},{x:552,z:90,h:5.2},{x:562,z:90,h:4.6}
];
export const courtyardDebris=[{x:541,z:94,w:3.4,d:2,h:1},{x:566,z:92,w:3.6,d:2.2,h:1.1},{x:538,z:126,w:3.5,d:2,h:1.1},{x:574,z:126,w:3.8,d:2.5,h:1}];
export const courtyardSouthRoute=[{x:555,z:110},{x:556,z:128},{x:545,z:141},{x:535,z:145}];
const courtyardFootprints=[...courtyardWalls,...courtyardDebris];
export function courtyardSolidTop(x:number,z:number){for(const w of courtyardFootprints)if(Math.abs(x-w.x)<w.w/2+.3&&Math.abs(z-w.z)<w.d/2+.3)return w.h;for(const p of courtyardPiers)if(Math.abs(x-p.x)<.85&&Math.abs(z-p.z)<.85)return p.h;return 0;}
