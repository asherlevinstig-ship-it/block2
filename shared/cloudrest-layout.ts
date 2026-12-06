import {rescueShipBlocks} from './sky-rescue-layout';
import {monasteryRelief} from './cloudrest-monastery-terrain';
import {arrivalRelief} from './cloudrest-arrival-terrain';
import {cloudrestEdge} from './cloudrest-shape';
import {coastCliffs,coastContains} from './cloudrest-coast-layout';
import {ruinTowerTop} from './cloudrest-ruin-kit';
import {storehouseSolidTop} from './cloudrest-storehouse-layout';
import {courtyardSolidTop} from './cloudrest-courtyard-layout';
import {ridgeSolidTop} from './cloudrest-ridge-layout';
import {routeDistance} from './route-distance';
import {woodlandSolidTop} from './cloudrest-woodland-layout';
import {cloudrestLanding,cloudrestCamp,cloudrestClue,cloudrestGuardian,cloudrestSalvage,cloudrestMainRoute,cloudrestLowerRoute,cloudrestBridgeRoute} from './cloudrest-routes';
import {arrivalSolidTop} from './cloudrest-arrival-layout';
/** Shared terrain, routes and discoveries for the Cloudrest exploration island. */
export {cloudrest,cloudrestEdge} from './cloudrest-shape';
export const cloudrestShortcut={x:535,z:174};
export {cloudrestLanding,cloudrestCamp,cloudrestClue,cloudrestGuardian,cloudrestSalvage,cloudrestMainRoute,cloudrestLowerRoute,cloudrestBridgeRoute} from './cloudrest-routes';
export const cloudrestRegion=(x:number,z:number)=>x>385&&x<681&&z>15&&z<252;
export {routeDistance} from './route-distance';
export const cloudrestRavine=(x:number,z:number)=>x>510&&x<585&&Math.abs(z-164)<4&&Math.abs(x-535)>2.8;
const smooth=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
export function cloudrestHeight(x:number,z:number){const rise=4.5+7*smooth((x-440)/160)-3*smooth((z-150)/38),routes=Math.min(routeDistance(x,z,cloudrestMainRoute),routeDistance(x,z,cloudrestLowerRoute),routeDistance(x,z,cloudrestBridgeRoute));let h=rise+(Math.sin(x*.07)*1.3+Math.cos(z*.08)*1.1)*smooth(routes/12)+7*Math.exp(-(((x-480)/25)**2+((z-110)/27)**2))*smooth(routes/9)+5*Math.exp(-(((x-570)/34)**2+((z-75)/24)**2))*smooth(routes/9);const court=smooth((Math.hypot(x-cloudrestGuardian.x,z-cloudrestGuardian.z)-15)/8);h=9.7+(h-9.7)*court;const landing=smooth((Math.hypot(x-cloudrestLanding.x,z-cloudrestLanding.z)-8)/10);h=4.5+(h-4.5)*landing;h+=arrivalRelief(x,z)+monasteryRelief(x,z);if(cloudrestRavine(x,z))h-=12;return h;}
export const cloudrestWalls=[{x:493,z:118.2,w:10,d:.75},{x:508,z:115.2,w:.75,d:10},{x:527,z:99.2,w:10,d:.75}];
export const cloudrestBlocked=(x:number,z:number)=>rescueShipBlocks(x,z)||(arrivalSolidTop(x,z)>0||woodlandSolidTop(x,z)>0||ridgeSolidTop(x,z)>0||courtyardSolidTop(x,z)>0||storehouseSolidTop(x,z)>0||ruinTowerTop(x,z)>0)||cloudrestWalls.some(b=>Math.abs(x-b.x)<b.w/2+.35&&Math.abs(z-b.z)<b.d/2+.35);
export const cloudrestWalkable=(x:number,z:number)=>cloudrestRegion(x,z)&&cloudrestEdge(x,z)<.95&&!cloudrestRavine(x,z)&&!cloudrestBlocked(x,z);
export function coastSolid(x:number,y:number,z:number){for(const cliff of coastCliffs){if(!coastContains(cliff,x,z))continue;const top=(cliff.island==='sanctuary'?sanctuaryHeight(cliff.x,cliff.z):cloudrestHeight(cliff.x,cliff.z))+cliff.topOffset;if(y<top&&y>top-cliff.h)return true;}return false;}
export const cloudrestFlightSolid=(x:number,y:number,z:number)=>coastSolid(x,y,z)||(sanctuaryRegion(x,z)&&sanctuaryEdge(x,z)<1&&y<sanctuaryHeight(x,z)-.4)||cloudrestRegion(x,z)&&cloudrestEdge(x,z)<1&&(y<cloudrestSurfaceHeight(x,z)-.4||(cloudrestBlocked(x,z)&&y<cloudrestSurfaceHeight(x,z)+Math.max(4,arrivalSolidTop(x,z),woodlandSolidTop(x,z),ridgeSolidTop(x,z),courtyardSolidTop(x,z),storehouseSolidTop(x,z),ruinTowerTop(x,z))));
export const cloudrestSanctuary={x:701,z:116,rx:14,rz:12,height:16.5};
export const sanctuaryLanding={x:697,z:114};
export const sanctuaryResource={x:704,z:119};
export const sanctuaryRegion=(x:number,z:number)=>x>684&&x<718&&z>101&&z<131;
export const sanctuaryEdge=(x:number,z:number)=>{const dx=(x-cloudrestSanctuary.x)/cloudrestSanctuary.rx,dz=(z-cloudrestSanctuary.z)/cloudrestSanctuary.rz,a=Math.atan2(dz,dx);return Math.hypot(dx,dz)/(1+.045*Math.sin(a*5)+.025*Math.cos(a*3));};
export const sanctuaryHeight=(x:number,z:number)=>cloudrestSanctuary.height+Math.sin((x-701)*.2)*.12+Math.cos((z-116)*.2)*.1;

/** Match the rendered 1.5m terrain triangles, including their diagonal, at every foot position. */
export function cloudrestSurfaceHeight(x:number,z:number){const step=1.5,xx=392+Math.floor((x-392)/step)*step,zz=20+Math.floor((z-20)/step)*step,fx=(x-xx)/step,fz=(z-zz)/step,a=cloudrestHeight(xx,zz),b=cloudrestHeight(xx+step,zz),c=cloudrestHeight(xx,zz+step),d=cloudrestHeight(xx+step,zz+step);return fx>fz?a+(b-a)*fx+(d-b)*fz:a+(d-c)*fx+(c-a)*fz;}
