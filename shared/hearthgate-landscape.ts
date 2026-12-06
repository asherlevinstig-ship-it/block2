import {capitalKeep} from './hearthgate-capital';
import {harbourSolids,harbourRoadDistance} from './hearthgate-harbour';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
/** Exact contour of the original island. Dressing stays below the playable top surface. */
export function capitalRimPoint(angle:number,radius=1){const edge=1+.06*Math.sin(angle*5)+.03*Math.cos(angle*9);return {x:Math.cos(angle)*103*edge*radius,z:Math.sin(angle)*121*edge*radius};}
export function capitalLandscapeWeight(x:number,z:number){const d=Math.max(24-x,x-98,-48-z,z-37);return clamp(1-d/9);}
/** Art-only colour transitions; never changes height, collision or resources. */
export function capitalLandscapeColour(x:number,z:number,base:number[]){const weight=capitalLandscapeWeight(x,z);if(!weight)return base;const result=[...base],blend=(rgb:number[],v:number)=>{for(let i=0;i<3;i++)result[i]+=(rgb[i]-result[i])*clamp(v)*weight;},noise=Math.sin(x*.19+z*.11)*Math.cos(z*.24-x*.07),road=harbourRoadDistance(x,z);blend([73+noise*7,108+noise*7,62+noise*5],.68);const soil=clamp((3.8-road)/2.7);blend([128+noise*7,119+noise*6,91+noise*5],soil*.7);let foundation=Infinity;for(const b of [capitalKeep,...harbourSolids])foundation=Math.min(foundation,Math.hypot(Math.max(0,Math.abs(x-b.x)-b.w/2),Math.max(0,Math.abs(z-b.z)-b.d/2)));blend([137+noise*5,133+noise*5,112+noise*4],clamp(1-foundation/4)*.68);blend([57,82,57],clamp((foundation-.7)/2)*clamp(1-foundation/5)*.22);return result;}
