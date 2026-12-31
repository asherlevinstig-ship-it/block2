import {dragonFlightTraining} from './dragon-journey';
import {dragonBreed} from './dragon-breeds';
import {ironreachAirspace,ironreachLanding,ironreachRegion,ironreachHeight} from './ironreach-layout';
import {perch} from './hearthgate-dragon-layout';
import {frontierAirspace,frontierRegion,frontierHeight,frontierCamp} from './frontier-model';
import {kingdomSky,kingdomAtlas,worldKingdomPoint} from './kingdom-atlas';
import {islandHallBlocks,islandHall} from './island-development';
import {personalSpawn,personalIslandRegion,personalIslandSolid} from './personal-island';
import {skywreckLanding,skywreckSolid} from './skywreck-layout';
import {cloudrestGust} from './cloudrest-weather';
import {skyLookoutSolid} from './sky-lookout-layout';
import {ridgeLaunch} from './cloudrest-ridge-layout';
import {inFlightBounds} from './world-extents';
import {cloudrestLanding,cloudrestFlightSolid} from './cloudrest-layout';
import {stormreachWind,stormreachSolid,stormreachLanding,stormreachSummit} from './stormreach-layout';
import {dragonDefaults,type RideMode,type FlightStage} from './dragon-state';
export {dragonDefaults,type RideMode,type FlightStage} from './dragon-state';
import {sanctuaryLanding} from './cloudrest-layout';
import {vaultLanding} from './vault-island';
import {transforming} from './transformation-model';
import {wolfForm} from './familiar-model';
import {wildheartPad} from './wildheart-layout';
import {inDungeon} from './dungeon-layout';
import {bondHandling,wingBurstActive} from './dragon-bond';
import {readCompanion,nearOwnDragon,restCompanion} from './dragon-companion';
import {racePad,galecrestObstacleTop,galecrestSolid} from './galecrest';
import {bracing} from './dread-warden';
import {powerActive} from './powers';
import { indoors, skyIsland, standingHeight, walkable, type Input } from './world';
type Point={x:number;z:number};
export type DragonRider=Point&{health?:number;fishCollection?:string;powers?:string;combatLoot?:string;heading:number;rideMode:RideMode;flightY:number;airshipSeat?:number;verticalSpeed:number;velocityX:number;velocityZ:number;flightStage:FlightStage;flightPhaseTime:number;flightBank:number;flightPitch:number};
export const flightCeiling=22,gravity=12,takeoffDuration=.65,landingDuration=.85;
export const farPad=cloudrestLanding;
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export const dragonPads=[ironreachLanding,frontierCamp,personalSpawn,skywreckLanding,perch,farPad,ridgeLaunch,racePad,wildheartPad,vaultLanding,sanctuaryLanding,stormreachLanding,stormreachSummit];
export const nearestDragonPad=(p:Point)=>[...dragonPads,...kingdomAtlas().map(k=>worldKingdomPoint(k,personalSpawn))].reduce((a,b)=>distance(p,a)<distance(p,b)?a:b);
export const nearPerch=(p:Point)=>distance(p,nearestDragonPad(p))<5;
const flightCorridor=(x:number,z:number)=>ironreachAirspace(x,z)||frontierAirspace(x,z)||inFlightBounds(x,z)||personalIslandRegion(x,z)||kingdomSky(x,z);
export const isFlying=(rider:DragonRider)=>rider.rideMode==='air';
const blend=(current:number,target:number,rate:number,dt:number)=>current+(target-current)*(1-Math.exp(-rate*dt));
export function dragonCommand(rider:DragonRider,action:unknown,now=Date.now()){if(transforming(rider,now)||wolfForm(rider,now)||inDungeon(rider.x,rider.z)||(rider.health??100)<=0||bracing(rider,now))return false;
 if(action==='mount'&&rider.rideMode==='off'&&nearOwnDragon(rider,now)){const s=readCompanion(rider)!.summoned!;Object.assign(rider,{x:s.x,z:s.z},dragonDefaults,{rideMode:'ground',heading:nearestDragonPad(rider)===racePad?90:rider.x<114?90:-90});return true;}
 if(action==='dismount'&&rider.rideMode==='ground'&&rider.flightStage==='ground'){restCompanion(rider);const step=[{x:rider.x-3,z:rider.z},{x:rider.x+3,z:rider.z},{x:rider.x,z:rider.z+3},{x:rider.x,z:rider.z-3}].find(p=>walkable(p.x,p.z)&&!indoors(p.x,p.z)&&Math.abs(standingHeight(p.x,p.z)-standingHeight(rider.x,rider.z))<1.3);Object.assign(rider,dragonDefaults,step??{});return true;}
 return false;
}
export function rideHeight(rider:DragonRider){return isFlying(rider)||(rider.rideMode==='airship'||rider.rideMode==='parachute')?rider.flightY:standingHeight(rider.x,rider.z);}
function ground(rider:DragonRider,rescue=false){rider.rideMode='ground';rider.verticalSpeed=0;rider.velocityX=0;rider.velocityZ=0;rider.flightY=standingHeight(rider.x,rider.z);rider.flightStage=rescue?'ground':'landing';rider.flightPhaseTime=0;}
export function advanceDragon(rider:DragonRider,input:Input,dt:number,now=Date.now()){
 if(rider.rideMode==='off'||rider.rideMode==='airship'||rider.rideMode==='parachute')return;
 dt=Math.max(0,Math.min(.065,dt));
 if(rider.flightStage==='landing'){
  rider.flightPhaseTime+=dt;rider.flightBank=blend(rider.flightBank,0,7,dt);rider.flightPitch=blend(rider.flightPitch,0,7,dt);
  if(rider.flightPhaseTime<landingDuration)return;
  rider.flightStage='ground';rider.flightPhaseTime=0;
 }
 if(input.lift&&rider.rideMode==='ground'&&rider.flightStage==='ground'){rider.flightStage='takeoff';rider.flightPhaseTime=0;rider.velocityX=0;rider.velocityZ=0;}
 if(rider.flightStage==='takeoff'){
  rider.flightPhaseTime+=dt;
  if(rider.rideMode==='ground'){
   if(!input.lift){rider.flightStage='ground';rider.flightPhaseTime=0;return;}
   if(rider.flightPhaseTime<.24)return;
   rider.flightY=standingHeight(rider.x,rider.z);rider.verticalSpeed=4;rider.rideMode='air';
  }
  if(rider.flightPhaseTime>=takeoffDuration){rider.flightStage='flight';rider.flightPhaseTime=0;}
 }
 const breed=dragonBreed(readCompanion(rider)?.growth?.breed),handling=bondHandling(rider)*(breed?.handling??1),burst=wingBurstActive(rider,now)?1.25:1;const air=isFlying(rider),magnitude=Math.hypot(input.x,input.z),speed=air?(powerActive(rider,'skyborn',now)?20.4:17)*burst*(breed?.speed??1)*dragonFlightTraining(rider):6.2;
 const acceleration=air?(magnitude?2.3:4.5)*handling:7;
 rider.velocityX=blend(rider.velocityX,input.x*speed,acceleration,dt);rider.velocityZ=blend(rider.velocityZ,input.z*speed,acceleration,dt);
 if(!magnitude&&Math.hypot(rider.velocityX,rider.velocityZ)<.08){rider.velocityX=0;rider.velocityZ=0;}
 let turn=0;
 if(magnitude){const wanted=Math.atan2(input.x,input.z)*180/Math.PI;const delta=(wanted-rider.heading+540)%360-180;turn=Math.max(-1,Math.min(1,delta/55));rider.heading+=Math.max(-(air?(powerActive(rider,'skyborn',now)?200:145)*handling:240)*dt,Math.min((air?(powerActive(rider,'skyborn',now)?200:145)*handling:240)*dt,delta));rider.heading=(rider.heading+360)%360;}
 rider.flightBank=blend(rider.flightBank,air?-turn*27:0,5,dt);
 const wind=air?stormreachWind(rider.x,rider.flightY,rider.z):{up:0,z:0},gust=air?cloudrestGust(rider,now):{x:0,z:0,up:0};
 const open=(x:number,z:number)=>flightCorridor(x,z)&&(air?!(islandHallBlocks(rider,x,z)&&rider.flightY<8+islandHall.height)&&!personalIslandSolid(x,rider.flightY,z)&&!skywreckSolid(x,rider.flightY,z)&&!skyLookoutSolid(x,rider.flightY,z)&&!galecrestSolid(x,rider.flightY,z)&&!stormreachSolid(x,rider.flightY,z)&&!cloudrestFlightSolid(x,rider.flightY,z):walkable(x,z)&&!islandHallBlocks(rider,x,z));
 const nextX=rider.x+(rider.velocityX+gust.x)*dt,nextZ=rider.z+(rider.velocityZ+wind.z+gust.z)*dt;
 if(open(nextX,rider.z))rider.x=nextX;else rider.velocityX=0;
 if(open(rider.x,nextZ))rider.z=nextZ;else rider.velocityZ=0;
 if(!air){rider.flightPitch=blend(rider.flightPitch,0,6,dt);return;}
 const floor=standingHeight(rider.x,rider.z),overLand=walkable(rider.x,rider.z),clearance=rider.flightY-floor;
 rider.verticalSpeed=Math.max(-13,Math.min(11,rider.verticalSpeed+((input.lift?19:-gravity*(breed?.gravity??1))+wind.up+gust.up)*dt));
 // Flare close to solid ground, keeping gravity meaningful over the gap.
 if(!input.lift&&overLand&&clearance<3)rider.verticalSpeed=Math.max(rider.verticalSpeed,-Math.max(2.2,clearance*2));
 rider.flightY+=rider.verticalSpeed*dt;const obstacleTop=galecrestObstacleTop(rider.x,rider.z);if(obstacleTop!==undefined&&rider.flightY<obstacleTop){rider.flightY=obstacleTop;rider.verticalSpeed=Math.max(0,rider.verticalSpeed);}
 const ceiling=ironreachRegion(rider.x,rider.z)?ironreachHeight(rider.x,rider.z)+flightCeiling:frontierRegion(rider.x,rider.z)?frontierHeight(rider.x,rider.z)+flightCeiling:flightCeiling;if(rider.flightY>=ceiling){rider.flightY=ceiling;rider.verticalSpeed=0;}
 rider.flightPitch=blend(rider.flightPitch,Math.max(-12,Math.min(10,-rider.verticalSpeed*1.1)),4,dt);
 if(overLand&&rider.flightY<=floor){if(input.lift){rider.flightY=floor;rider.verticalSpeed=Math.max(4,rider.verticalSpeed);}else ground(rider);return;}
 if(rider.flightY < -17){Object.assign(rider,nearestDragonPad(rider));ground(rider,true);}
}
