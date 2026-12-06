import {worldDayEpoch} from './day-night';import {cloudrestSurfaceHeight,sanctuaryHeight,sanctuaryRegion} from './cloudrest-layout';
import {cloudrestLanding,cloudrestCamp} from './cloudrest-routes';import {ridgeLaunch} from './cloudrest-ridge-layout';import {sanctuaryLanding} from './cloudrest-layout';import {cloudrestShelterAt} from './cloudrest-weather-layout';
export const weatherCycleMs=18*60000,weatherApproachAt=6*60000,weatherStormAt=7*60000,weatherClearingAt=9*60000,weatherAftermathAt=9.5*60000;
export type CloudrestWeatherPhase='clear'|'approaching'|'storm'|'clearing'|'aftermath';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
/** Pure shared-clock schedule: no polling, per-frame broadcasts or per-client random storms. */
export function cloudrestWeather(now:number){const elapsed=Number.isFinite(now)?Math.max(0,now-worldDayEpoch):0,cycle=Math.floor(elapsed/weatherCycleMs),age=elapsed%weatherCycleMs,cycleStart=worldDayEpoch+cycle*weatherCycleMs;
 let phase:CloudrestWeatherPhase='clear',cloud=0,rain=0,sheltering=0;
 if(age>=weatherAftermathAt){phase='aftermath';sheltering=1-smooth((age-weatherAftermathAt)/18000);}
 else if(age>=weatherClearingAt){phase='clearing';const t=smooth((age-weatherClearingAt)/(weatherAftermathAt-weatherClearingAt));cloud=1-t;rain=1-t;sheltering=1;}
 else if(age>=weatherStormAt){phase='storm';cloud=1;rain=smooth((age-weatherStormAt)/12000);sheltering=1;}
 else if(age>=weatherApproachAt){phase='approaching';cloud=smooth((age-weatherApproachAt)/(weatherStormAt-weatherApproachAt));sheltering=smooth((age-weatherApproachAt)/18000);}
 return {phase,cycle,cycleStart,age,cloud,rain,sheltering,cacheOpen:phase==='aftermath',fall:age<60000?1-smooth(age/60000):age<weatherClearingAt?0:age<weatherAftermathAt?smooth((age-weatherClearingAt)/(weatherAftermathAt-weatherClearingAt)):1};
}
export function cloudrestWeatherWeight(p:{x:number;z:number}){const main=smooth((1.24-Math.hypot((p.x-535)/135,(p.z-135)/105))/.28),high=smooth((30-Math.hypot(p.x-701,p.z-116))/12);return Math.max(main,high);}
export function cloudrestGust(p:{x:number;z:number;flightY:number},now:number){const w=cloudrestWeather(now),region=cloudrestWeatherWeight(p);if(!Number.isFinite(p.flightY)||!region||!w.rain)return {x:0,z:0,up:0,strength:0};
 const floor=sanctuaryRegion(p.x,p.z)?sanctuaryHeight(p.x,p.z):cloudrestSurfaceHeight(p.x,p.z),height=Math.max(0,p.flightY-floor),pads=[cloudrestLanding,cloudrestCamp,ridgeLaunch,sanctuaryLanding],pad=Math.min(...pads.map(a=>Math.hypot(p.x-a.x,p.z-a.z))),lowWoodland=p.z>169&&p.z<218&&p.x>447&&p.x<606&&height<7;
 const strength=w.rain*region*smooth((height-3)/6)*smooth((pad-8)/8)*(lowWoodland?.2:1)*(cloudrestShelterAt(p.x,p.z)&&height<4?0:1),t=(now-w.cycleStart)/1000;
 return {x:strength*(Math.sin(t*.61)*.8+Math.sin(t*.19)*.35),z:strength*Math.sin(t*.47+.7)*.75,up:strength*Math.sin(t*.71)*.6,strength};
}
/** Walk a known clear polyline. Sheltering reverses the same route, with no NPC teleport. */
export function pointOnWeatherRoute(points:readonly {x:number;z:number}[],progress:number){const lengths=points.slice(1).map((p,i)=>Math.hypot(p.x-points[i].x,p.z-points[i].z)),total=lengths.reduce((a,b)=>a+b,0);let d=clamp(progress)*total;for(let i=0;i<lengths.length;i++){if(d<=lengths[i]||i===lengths.length-1){const t=lengths[i]?d/lengths[i]:0,a=points[i],b=points[i+1];return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,heading:Math.atan2((b.x-a.x)*(progress<1?1:-1),(b.z-a.z)*(progress<1?1:-1))*180/Math.PI};}d-=lengths[i];}return {...points[0],heading:0};}

export function weatherCrewPoint(index:number,now:number){const routes=[[{x:558,z:196},{x:557.4,z:195.5}],[{x:568,z:189},{x:563,z:190},{x:558,z:192},{x:558.6,z:195.5}]];return pointOnWeatherRoute(routes[index%2],cloudrestWeather(now).sheltering);}
