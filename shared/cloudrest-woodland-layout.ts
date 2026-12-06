import {weatherPropBlocks,stormWindfall} from './cloudrest-weather-layout';
import {inRescueClearing} from './sky-rescue-layout';
import {inStorehouseYard} from './cloudrest-storehouse-layout';
import {cloudrestLowerRoute,cloudrestMainRoute,cloudrestBridgeRoute} from './cloudrest-routes';
import {routeDistance} from './route-distance';
/** Leave a sightline from the lower bend to the far end of the bridge. */
export const woodlandBridgeSightline=[{x:514,z:195},{x:535,z:174}];
export const woodlandRest={x:554,z:180};
export const woodlandRocks=[{x:470,z:183,w:8,h:3.3,d:6},{x:488,z:208,w:9,h:4,d:7},{x:512,z:182,w:8,h:3.6,d:6},{x:548,z:204,w:10,h:3.8,d:7},{x:580,z:184,w:7,h:2.6,d:5}];
export const woodlandWalls=[{x:557,z:174,w:8,d:.8,h:1.1},{x:561,z:178,w:.8,d:7,h:1.4}];
export const woodlandTrees=(()=>{let seed=39217;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;},trees:{x:number;z:number;h:number;yaw:number}[]=[];for(let i=1;i<cloudrestLowerRoute.length;i++){const a=cloudrestLowerRoute[i-1],b=cloudrestLowerRoute[i],len=Math.hypot(b.x-a.x,b.z-a.z),nx=-(b.z-a.z)/len,nz=(b.x-a.x)/len;for(let t=6;t<len;t+=8)for(const side of [-1,1]){const offset=side*(6.5+random()*3),x=a.x+(b.x-a.x)*t/len+nx*offset,z=a.z+(b.z-a.z)*t/len+nz*offset,h=6+random()*3;if(Math.hypot(x-stormWindfall.x,z-stormWindfall.z)<8||inRescueClearing(x,z)||inStorehouseYard(x,z)||Math.min(routeDistance(x,z,cloudrestLowerRoute),routeDistance(x,z,cloudrestMainRoute),routeDistance(x,z,cloudrestBridgeRoute))<5.3||routeDistance(x,z,woodlandBridgeSightline)<4||Math.hypot(x-woodlandRest.x,z-woodlandRest.z)<9||z<170&&x>505&&x<589)continue;trees.push({x,z,h,yaw:random()*360});}}return trees;})();
export function woodlandSolidTop(x:number,z:number){if(weatherPropBlocks(x,z))return 2;for(const t of woodlandTrees)if(Math.hypot(x-t.x,z-t.z)<.65)return 2;for(const r of woodlandRocks)if(Math.hypot((x-r.x)/(r.w*.32+.3),(z-r.z)/(r.d*.32+.3))<1)return r.h;for(const w of woodlandWalls)if(Math.abs(x-w.x)<w.w/2+.3&&Math.abs(z-w.z)<w.d/2+.3)return w.h;return 0;}
export const inCloudrestWoodland=(x:number,z:number)=>x>447&&x<606&&z>169&&z<218&&routeDistance(x,z,cloudrestLowerRoute)<23;
