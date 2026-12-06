import {cloudrestArrivalRoute} from './cloudrest-routes';import {routeDistance} from './route-distance';
const smooth=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
/** Gentle roadside banks and a shallow hollow; the lane and landing remain easy to walk. */
export function arrivalRelief(x:number,z:number){if(x<435||x>480||z<144||z>180)return 0;const distance=routeDistance(x,z,cloudrestArrivalRoute),shoulder=smooth((distance-1.8)/4),bounds=smooth(Math.min(x-435,480-x,z-144,180-z)/4);return (1.65*Math.exp(-(((x-449)/10)**2+((z-152)/5)**2))+.85*Math.exp(-(((x-446)/8)**2+((z-174)/5)**2))-.65*Math.exp(-(((x-451)/6)**2+((z-166)/4)**2)))*shoulder*bounds;}
