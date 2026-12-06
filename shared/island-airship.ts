import {islandDevelopment} from './island-development';
import {projectComplete,islandProjectEntrance} from './island-planning';
import {airshipStops} from './airship';
import {personalIslandRegion} from './personal-island';
export function personalAirshipDock(h:{combatLoot?:string}){return islandDevelopment(h).projects.find(p=>p.id==='airship-dock'&&projectComplete(p));}
export function islandShuttleArrival(h:{combatLoot?:string},destination:'world'|'island'){const p=personalAirshipDock(h);if(!p)return;return destination==='island'?islandProjectEntrance(p):{x:airshipStops[0].x-4.5,z:airshipStops[0].z};}
export function islandShuttleBlock(h:{x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree:string;hitAt:number;swingAt:number;combatLoot?:string},direction:unknown,now=Date.now()){
 const p=personalAirshipDock(h);if(!p)return 'Complete your island’s Airship Dock first.';if(direction!=='depart'&&direction!=='return')return 'Choose a shuttle destination.';if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||h.hitAt>0&&now-h.hitAt<4500||h.swingAt>0&&now-h.swingAt<1200)return 'Finish your activity, dismount and get clear of combat before boarding.';const point=direction==='depart'?islandProjectEntrance(p):airshipStops[0];if(direction==='depart'?!personalIslandRegion(h.x,h.z):personalIslandRegion(h.x,h.z))return 'Approach the correct airship dock.';if(Math.hypot(h.x-point.x,h.z-point.z)>6)return 'Walk to the airship boarding point.';return '';
}
