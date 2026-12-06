import {segmentDistance} from './camp-layout';
// Eastern approach stays outside tents and rejoins behind the lookout.
export const quietRoute=[{x:-26,z:-46},{x:-28,z:-55},{x:-30,z:-62},{x:-29,z:-70},{x:-31,z:-76},{x:-39,z:-77},{x:-45,z:-74}] as const;
export const concealmentGrass=[{x:-28,z:-55,rx:2.6,rz:3.4},{x:-30,z:-62,rx:2.6,rz:3.0},{x:-29,z:-69,rx:2.7,rz:3.3}] as const;
export function inTallGrass(p:{x:number;z:number}){return concealmentGrass.some(g=>Math.hypot((p.x-g.x)/g.rx,(p.z-g.z)/g.rz)<=1);}
export function quietRouteDistance(x:number,z:number){return Math.min(...quietRoute.slice(1).map((b,i)=>segmentDistance(x,z,quietRoute[i],b)));}
