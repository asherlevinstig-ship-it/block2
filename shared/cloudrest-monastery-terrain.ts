import {cloudrestClue,cloudrestGuardian,cloudrestMainRoute,cloudrestBridgeRoute} from './cloudrest-routes';
import {routeDistance} from './route-distance';

const smooth=(value:number)=>{const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);};
const mound=(x:number,z:number,cx:number,cz:number,rx:number,rz:number)=>Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));

/** Shared relief: a sheltered monastery hollow followed by a broad, walkable courtyard reveal. */
export function monasteryRelief(x:number,z:number){
 if(x<=484||x>=541||z<=106||z>=153)return 0;
 const bounds=smooth(Math.min(x-484,541-x,z-106,153-z)/5);
 const court=smooth((Math.hypot(x-cloudrestGuardian.x,z-cloudrestGuardian.z)-22)/9);
 const clue=smooth((Math.hypot(x-cloudrestClue.x,z-cloudrestClue.z)-3.5)/5);
 const bridge=smooth((routeDistance(x,z,cloudrestBridgeRoute)-4)/5);
 const lane=routeDistance(x,z,cloudrestMainRoute),shoulder=.64+.36*smooth(lane/5);
 const crest=3.6*mound(x,z,518,123,12,10),southBank=1.8*mound(x,z,516,141,12,6);
 const hollow=-1.3*mound(x,z,498,123,12,9);
 return (crest*shoulder+southBank+hollow)*bounds*court*clue*bridge;
}
