export const galecrest={x:245,z:20,rx:52,rz:40,height:5.2};
export const racePad={x:205,z:20},raceBoard={x:205,z:12};
export const raceObstacles=[{x:267,z:1,r:3,h:11},{x:277,z:30,r:2.6,h:12},{x:230,z:41,r:2.3,h:9}];
export const raceRegion=(x:number,z:number)=>x>=178&&x<=334&&z>=-67&&z<=102;
export function galecrestEdge(x:number,z:number){const dx=(x-galecrest.x)/galecrest.rx,dz=(z-galecrest.z)/galecrest.rz,a=Math.atan2(dz,dx);return Math.hypot(dx,dz)/(1+.035*Math.sin(a*5)+.025*Math.cos(a*3));}
export function galecrestHeight(x:number,z:number){if(x>=198&&x<=219&&z>=14&&z<=26)return galecrest.height;const e=galecrestEdge(x,z);return galecrest.height+Math.sin((x-245)*.09)*.5+Math.cos((z-20)*.11)*.45+2.4*Math.exp(-((x-267)**2+(z-1)**2)/140)-Math.max(0,Math.min(1,(e-.94)/.16))*31;}
export const galecrestWalkable=(x:number,z:number)=>galecrestEdge(x,z)<.94&&!raceObstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.35);
export const galecrestSolid=(x:number,y:number,z:number)=>raceRegion(x,z)&&raceObstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.6&&y<galecrestHeight(o.x,o.z)+o.h+.6);
export type RaceRing={x:number;y:number;z:number;radius:number;nx:number;nz:number};
// A wide clockwise horseshoe: a straight launch, gradual climb, high eastern
// sweep, low outer glide, then a separate finish northwest of the launch pad.
// Start and finish no longer overlap, and each turn has room to bank.
const points=[[225,20,13,6],[246,-3,15,5.5],[273,-25,18,5.5],[305,-21,20,5.5],[322,5,19,5.5],[322,38,17,5.5],[302,66,15,5.5],[270,85,12,5.5],[233,83,14,5.5],[201,62,17,5.5],[183,31,19,5.5],[190,0,16,6]];
export const raceSections=['Launch climb','Crest climb','Northern spires','High pass','East bank','Eastern sweep','Outer descent','Low glide','Return climb','Western turn','Home approach','Finish gate'];
export const raceRings:RaceRing[]=points.map(([x,z,y,radius],i)=>{const previous=i?points[i-1]:[racePad.x,racePad.z],dx=x-previous[0],dz=z-previous[1],d=Math.hypot(dx,dz);return {x,y,z,radius,nx:dx/d,nz:dz/d};});
export const courseId='galecrest-v2',courseName='Galecrest Circuit';

export function galecrestObstacleTop(x:number,z:number){const o=raceObstacles.find(o=>Math.hypot(x-o.x,z-o.z)<o.r+.6);return o?galecrestHeight(o.x,o.z)+o.h+.6:undefined;}
