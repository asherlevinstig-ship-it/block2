import {quietRouteDistance} from './stealth-route-layout';
import {segmentDistance} from './camp-layout';
import {campDressings} from './camp-dressing-layout';
const smooth=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
const protectedSpots=[...campDressings,{x:-32,z:-65,w:9,d:9},{x:-28,z:-64,w:9,d:9}];
// Relief belongs beside the playable routes, rather than underneath fights or entrances.
export function crownwoodRelief(x:number,z:number,road:number){
 const extent=smooth((x+86)/6)*smooth((-16-x)/6)*smooth((z+96)/6)*smooth((-25-z)/6);
 if(!extent)return 0;
 let protect=smooth((Math.hypot((x+49)/19,(z+59)/18)-1)/.26)*smooth((road-4)/3.5);
 protect*=smooth((segmentDistance(x,z,{x:-22,z:-32},{x:-44,z:-53})-8)/4);
 for(const p of protectedSpots)protect*=smooth((Math.hypot(x-p.x,z-p.z)-Math.max(p.w,p.d)/2-1)/3);
 protect*=smooth((quietRouteDistance(x,z)-2.4)/2);
 if(!protect)return 0;
 const bank=4.2*Math.exp(-(((x+73)/5.8)**2+((z+60)/17)**2))+4.8*Math.exp(-(((x+23)/5.5)**2+((z+60)/13)**2))+3.6*Math.exp(-(((x+54)/17)**2+((z+85)/5.5)**2));
 const creekX=-71+Math.sin((z+65)*.15)*1.4,gully=1.1*Math.exp(-(((x-creekX)/1.8)**2+((z+60)/17)**2))+1.05*Math.exp(-(((x+29)/2.8)**2+((z+48)/7)**2));
 return (bank-gully)*protect*extent;
}
// Continuous colour variation avoids the checkerboard speckle of independent per-vertex random values.
export function woodlandNoise(x:number,z:number){return Math.sin(x*.17+Math.sin(z*.13)*1.7)*.42+Math.cos(z*.21-x*.09)*.30+Math.sin(x*.53+z*.37)*.18+Math.cos(z*.73-x*.39)*.10;}
