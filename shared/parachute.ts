import {ironreachAirspace} from './ironreach-layout';
import {frontierAirspace} from './frontier-model';
import {kingdomAtlas,kingdomSky,worldKingdomPoint} from './kingdom-atlas';
import {starterMooring} from './kingdom-ferries';
import {skywreckSolid} from './skywreck-layout';
import {skyLookoutLanding,skyLookoutRegion,skyLookoutWalkable,skyLookoutSolid} from './sky-lookout-layout';
import {wildheartOverlook,wildheartMeadow} from './wildheart-layout';
import {readFishBook} from './fish-collection';
import {readKitchen} from './kitchen-book';
import {airshipAt,airshipCapacity,airshipPassenger,airshipStops,type AirshipPassenger} from './airship';
import {dragonDefaults} from './dragon-state';
import {walkable,standingHeight,indoors,type Input} from './world';
import {inFlightBounds} from './world-extents';
import {cloudrestFlightSolid} from './cloudrest-layout';
import {galecrestSolid} from './galecrest';
import {stormreachSolid} from './stormreach-layout';
import {skygearShop} from './parachute-shop-layout';
import {transforming} from './transformation-model';
import {wolfForm} from './familiar-model';

export const parachutePrice=35;
export const ownsParachute=(h:{fishCollection?:string})=>readFishBook(h.fishCollection).kitchen?.parachute===true;
export function grantParachute(h:{fishCollection:string}){if(ownsParachute(h))return false;const book=readFishBook(h.fishCollection);book.kitchen??=readKitchen();book.kitchen.parachute=true;h.fishCollection=JSON.stringify(book);return true;}
export type Parachutist=AirshipPassenger&{gold:number;verticalSpeed:number;velocityX:number;velocityZ:number;flightPhaseTime:number;flightStage:typeof dragonDefaults.flightStage};
export const parachuteLanding=(h:{x:number;z:number})=>(('flightPhaseTime' in h&&typeof h.flightPhaseTime==='number'&&h.flightPhaseTime<0)?{...wildheartMeadow,name:'Wildheart landing meadow'}:[...airshipStops,...kingdomAtlas().map(k=>({...worldKingdomPoint(k,starterMooring),name:k.name+' mooring'})),skyLookoutLanding,wildheartOverlook,{...wildheartMeadow,name:'Wildheart landing meadow'}].reduce((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)<Math.hypot(b.x-h.x,b.z-h.z)?a:b));

export function parachuteAction(h:Parachutist,action:unknown,now=Date.now()){
 if(action==='buy'){
  if(h.rideMode!=='off'||(h.health??100)<=0||h.castAt||h.woodcutTree||transforming(h,now)||wolfForm(h,now)||Math.hypot(h.x-skygearShop.x,h.z-skygearShop.z)>3.5)return {ok:false,message:'Visit Skygear Outfitters beside the Hearthgate airship dock on foot.'};
  if(ownsParachute(h))return {ok:false,message:'You already own a reusable parachute. It is ready in your equipment.'};
  if(h.gold<parachutePrice)return {ok:false,message:`A reusable parachute costs ${parachutePrice} gold. You need ${parachutePrice-h.gold} more.`};
  const book=readFishBook(h.fishCollection);book.kitchen??=readKitchen();book.kitchen.parachute=true;h.gold-=parachutePrice;h.fishCollection=JSON.stringify(book);
  return {ok:true,message:`Reusable parachute purchased · −${parachutePrice} gold. Press Space aboard a flying airship to jump.`};
 }
 if(action!=='jump')return {ok:false,message:'Choose Buy or Jump with parachute.'};
 if(h.rideMode!=='airship'||(h.health??100)<=0)return {ok:false,message:'Board a flying airship before jumping.'};
 if(!ownsParachute(h))return {ok:false,message:'Buy a reusable parachute at Skygear Outfitters before jumping.'};
 const seat=h.airshipSeat??h.flightPhaseTime,p=airshipPassenger(seat,now);if(!p)return {ok:false,message:'Your boarding pass is invalid.'};
 const ship=airshipAt(now,Math.floor(seat/airshipCapacity));if(ship.docked)return {ok:false,message:'Use the gangway while the ship is docked. Jump once it is flying.'};
 const angle=ship.heading*Math.PI/180,side=seat%2?1:-1;
 Object.assign(h,dragonDefaults,{x:p.x,z:p.z,flightY:p.y+.15,rideMode:'parachute',airshipSeat:-1,heading:ship.heading,flightStage:'flight',flightPhaseTime:0,verticalSpeed:2.6,velocityX:Math.cos(angle)*side*6,velocityZ:-Math.sin(angle)*side*6,moving:false,swordDrawn:false,sneaking:false,castAt:0,woodcutTree:'',walkVX:0,walkVZ:0});
 return {ok:true,message:'Parachute opening · WASD to steer. Release the keys to drift towards the nearest island.'};
}

/** The server owns the jump and descent. A missed island triggers a continuous recovery updraft, not fall damage. */
/** The overlook's return gust borrows a canopy; its negative phase is a three-second lift, not a new network field. */
export function overlookReturn(h:Parachutist,now=Date.now()){
 if(h.rideMode!=='off'||(h.health??0)<=0||h.castAt||h.woodcutTree||transforming(h,now)||wolfForm(h,now)||!walkable(h.x,h.z)||Math.hypot(h.x-wildheartOverlook.x,h.z-wildheartOverlook.z)>=2.95)return {ok:false,message:'Stand safely on Whisperleaf Overlook and finish your activity to use the return updraft.'};
 Object.assign(h,dragonDefaults,{rideMode:'parachute',airshipSeat:-1,flightY:standingHeight(h.x,h.z)+.08,flightPhaseTime:-3,flightStage:'flight',verticalSpeed:8,velocityX:0,velocityZ:0,moving:false,sprint:false,walkVX:0,walkVZ:0,swordDrawn:false});return {ok:true,returning:true,message:'The return updraft carries you safely back to Wildheart.'};
}
export function skyLookoutReturn(h:Parachutist,now=Date.now()){
 if(h.rideMode!=='off'||(h.health??0)<=0||h.castAt||h.woodcutTree||transforming(h,now)||wolfForm(h,now)||!skyLookoutRegion(h.x,h.z)||!skyLookoutWalkable(h.x,h.z))return {ok:false,message:'Stand safely on the lookout and finish your activity to use its return updraft.'};
 Object.assign(h,dragonDefaults,{rideMode:'parachute',airshipSeat:-1,flightY:standingHeight(h.x,h.z)+.08,flightPhaseTime:-3,flightStage:'flight',verticalSpeed:8,velocityX:0,velocityZ:0,moving:false,sprint:false,walkVX:0,walkVZ:0,swordDrawn:false});return {ok:true,returning:true,message:'The lantern’s updraft carries you onwards towards Wildheart.'};
}
export function advanceParachute(h:Parachutist,input:Input,dt:number){
 if(h.rideMode!=='parachute')return false;
 dt=Math.max(0,Math.min(.065,dt));const updraft=h.flightPhaseTime<0;h.flightPhaseTime+=dt;
 const landing=parachuteLanding(h),distance=Math.hypot(h.x-landing.x,h.z-landing.z);
 if(!walkable(h.x,h.z)&&h.flightY<standingHeight(landing.x,landing.z)+7)h.flightStage='takeoff';
 const recovering=h.flightStage==='takeoff'||h.flightStage==='landing',steering=!updraft&&!recovering&&Math.hypot(input.x,input.z)>.05;
 const dx=landing.x-h.x,dz=landing.z-h.z,length=Math.hypot(dx,dz),speed=updraft?10:recovering?11:8.5,blend=1-Math.exp(-dt*4);
 if(h.flightPhaseTime>.55||updraft){
  const x=steering?input.x:length>1?dx/length:0,z=steering?input.z:length>1?dz/length:0;
  h.velocityX+=(x*speed-h.velocityX)*blend;h.velocityZ+=(z*speed-h.velocityZ)*blend;
  h.verticalSpeed=-1.85;
 }else h.verticalSpeed=Math.max(-6,h.verticalSpeed-12*dt);
 if(h.flightStage==='takeoff'){
  h.verticalSpeed=h.flightY<Math.max(42,standingHeight(landing.x,landing.z)+14)?4:0;
  if(distance<6&&walkable(h.x,h.z))h.flightStage='landing';
 }
 if(h.flightStage==='landing')h.verticalSpeed=-3;
 if(updraft){h.verticalSpeed=8;h.flightStage='flight';if(h.flightPhaseTime>=0)h.flightPhaseTime=.6;}
 const open=(x:number,z:number)=>(ironreachAirspace(x,z)||frontierAirspace(x,z)||inFlightBounds(x,z)||kingdomSky(x,z))&&!skywreckSolid(x,h.flightY,z)&&!skyLookoutSolid(x,h.flightY,z)&&!indoors(x,z)&&!cloudrestFlightSolid(x,h.flightY,z)&&!galecrestSolid(x,h.flightY,z)&&!stormreachSolid(x,h.flightY,z)&&!(!walkable(x,z)&&standingHeight(x,z)>-10&&h.flightY<standingHeight(x,z)+6);
 const nx=h.x+h.velocityX*dt,nz=h.z+h.velocityZ*dt;
 if(open(nx,h.z))h.x=nx;else h.velocityX=0;
 if(open(h.x,nz))h.z=nz;else h.velocityZ=0;
 h.flightY+=h.verticalSpeed*dt;
 if(Math.hypot(h.velocityX,h.velocityZ)>.1){const angle=Math.atan2(h.velocityX,h.velocityZ)*180/Math.PI;h.heading+=((angle-h.heading+540)%360-180)*blend;}
 h.moving=false;h.sprint=false;h.walkVX=h.walkVZ=0;
 const ground=standingHeight(h.x,h.z);
 if(walkable(h.x,h.z)&&h.flightY<=ground){Object.assign(h,dragonDefaults,{airshipSeat:-1,moving:false,walkVX:0,walkVZ:0});}
 return true;
}
