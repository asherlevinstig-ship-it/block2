import {raceBoard,racePad,raceRegion} from './galecrest';
import {standingHeight} from './world';
export type RaceVisitor={x:number;z:number;health:number;rideMode:string;flightStage:string;flightY:number};
export const raceReady=(h:RaceVisitor)=>h.health>0&&h.rideMode==='ground'&&h.flightStage==='ground'&&Math.hypot(h.x-racePad.x,h.z-racePad.z)<=5;
export function raceGuidance(h:RaceVisitor,active=false){
 const distance=Math.hypot(h.x-racePad.x,h.z-racePad.z),metres=Math.ceil(distance),nearInfo=h.health>0&&h.rideMode!=='air'&&Math.min(distance,Math.hypot(h.x-raceBoard.x,h.z-raceBoard.z))<=7;
 const visible=!active&&h.health>0&&raceRegion(h.x,h.z),ready=!active&&raceReady(h),height=Math.max(0,Math.ceil(h.flightY-standingHeight(racePad.x,racePad.z)));
 let stage='approach',title='Dragon racing on Galecrest',message=`Head to the blue launch terrace · ${metres}m away. Land there to begin a 12-ring timed trial.`,prompt='Race info & records';
 if(h.rideMode==='air'){
  if(distance<=12){stage='land';title='Land on the blue launch pad';message=`Release Space to descend${height>2?' · '+height+'m above the pad':''}. Stop steering over the marker and stay mounted.`;}
  else{stage='fly';message=`Fly to the launch marker · ${metres}m. Release Space over the blue pad to land. Stay mounted to race.`;}
 }else if(distance>5){stage='approach';title=h.rideMode==='ground'?'Move onto the blue launch pad':'Find the dragon launch pad';message=`${h.rideMode==='ground'?'Ride':'Walk'} to the launch marker · ${metres}m away.${h.rideMode==='off'?' Use your Dragon Orb to summon, then press R beside your dragon.':''}`;}
 else if(h.rideMode==='off'){stage='mount';title='Summon and mount your dragon';message='Summon your dragon with the orb. Press R beside your dragon to mount. Then press E to open the race briefing.';}
 else if(h.flightStage!=='ground'){stage='settle';title=h.flightStage==='takeoff'?'Taking off without a trial':'Touching down…';message=h.flightStage==='takeoff'?'To begin a timed trial, land on the blue pad first, then press E.':'Stay mounted while your dragon finishes landing. The race prompt will appear when you are ready.';}
 else{stage='ready';title='Ready for the dragon trial';message='Press E, then choose Start timed trial. Hold Space at GO and follow the gold rings.';prompt='Race briefing · Start trial';}
 return {visible,nearInfo:nearInfo&&!active,ready,stage,title,message,prompt,distance,metres,height};
}
