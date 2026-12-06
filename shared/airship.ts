import {standingHeight,walkable} from './world';
import {dragonDefaults,type RideMode} from './dragon-state';
import {transforming} from './transformation-model';
import {wolfForm} from './familiar-model';
import {readCompanion,setCompanion} from './dragon-companion';

export const airshipStops=[
 {id:'hearthgate',name:'Hearthgate',x:78,z:18},
 {id:'wildheart',name:'Wildheart Sanctuary',x:115,z:-72},
 {id:'vaultreach',name:'Vaultreach',x:145,z:-22.5},
 {id:'stormreach',name:'Stormreach',x:222,z:-80},
 {id:'galecrest',name:'Galecrest Isle',x:205,z:25},
 {id:'cloudrest',name:'Cloudrest',x:433,z:170},
 {id:'sanctuary',name:'Skykeeper Sanctuary',x:697,z:114}
] as const;
export const airshipNames=['Dawnrunner','Cloudfinch','Silverwing'] as const;
export const airshipDwellMs=14000,airshipCapacity=16;
const climbMs=4500,cruiseHeight=42,epoch=Date.UTC(2026,0,1);
const legs=airshipStops.map((a,i)=>{const b=airshipStops[(i+1)%airshipStops.length];return 2*climbMs+Math.ceil(Math.max(6500,Math.hypot(b.x-a.x,b.z-a.z)/34*1000));});
export const airshipCycleMs=legs.reduce((n,t)=>n+t+airshipDwellMs,0);
export function airshipDockOffset(stop:number){if(!Number.isInteger(stop)||stop<0||stop>=airshipStops.length)throw new RangeError('Invalid airship stop');return legs.slice(0,stop).reduce((n,t)=>n+t+airshipDwellMs,0);}
const smooth=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function airshipAt(now:number,vessel=0){
 let phase=((now-epoch+vessel*airshipCycleMs/airshipNames.length)%airshipCycleMs+airshipCycleMs)%airshipCycleMs;
 for(let i=0;i<airshipStops.length;i++){
  const a=airshipStops[i],b=airshipStops[(i+1)%airshipStops.length],leg=legs[i],heading=Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI;
  const previous=airshipStops[(i+airshipStops.length-1)%airshipStops.length],arrivalHeading=Math.atan2(a.x-previous.x,a.z-previous.z)*180/Math.PI,dockedHeading=arrivalHeading+((heading-arrivalHeading+540)%360-180)*smooth(phase/3500);
  if(phase<airshipDwellMs)return {vessel,stop:i,next:(i+1)%airshipStops.length,docked:true,x:a.x,z:a.z,y:standingHeight(a.x,a.z)+.2,heading:dockedHeading,remaining:airshipDwellMs-phase};
  phase-=airshipDwellMs;
  if(phase<leg){
   const cruise=leg-2*climbMs,t=smooth((phase-climbMs)/cruise),height=phase<climbMs?standingHeight(a.x,a.z)+.2+(cruiseHeight-standingHeight(a.x,a.z)-.2)*smooth(phase/climbMs):phase>leg-climbMs?cruiseHeight+(standingHeight(b.x,b.z)+.2-cruiseHeight)*smooth((phase-leg+climbMs)/climbMs):cruiseHeight;
   return {vessel,stop:i,next:(i+1)%airshipStops.length,docked:false,x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:height,heading,remaining:leg-phase};
  }
  phase-=leg;
 }
 throw Error('Invalid airship clock');
}
export function airshipArrival(now:number,stop:number,vessel:number){
 const current=airshipAt(now,vessel);if(current.docked&&current.stop===stop)return 0;
 let time=current.remaining,index=current.next;
 if(current.docked)time+=legs[current.stop];
 while(index!==stop){time+=airshipDwellMs+legs[index];index=(index+1)%airshipStops.length;}
 return time;
}
export function nextAirship(now:number,stop:number){return airshipNames.map((_,vessel)=>({vessel,eta:airshipArrival(now,stop,vessel)})).sort((a,b)=>a.eta-b.eta)[0];}
export function airshipPassenger(seat:number|undefined,now:number){
 if(typeof seat!=='number'||!Number.isInteger(seat)||seat<0||seat>=airshipCapacity*airshipNames.length)return undefined;
 const vessel=Math.floor(seat/airshipCapacity),slot=seat%airshipCapacity,ship=airshipAt(now,vessel),angle=ship.heading*Math.PI/180,side=slot%2?1:-1,along=-3.15+Math.floor(slot/2)*.85;
 return {x:ship.x+Math.cos(angle)*side+Math.sin(angle)*along,z:ship.z-Math.sin(angle)*side+Math.cos(angle)*along,y:ship.y,heading:ship.heading};
}
export type AirshipPassenger={x:number;z:number;rideMode:RideMode;airshipSeat?:number;flightPhaseTime?:number;flightY:number;health?:number;hitAt?:number;castAt?:number;woodcutTree?:string;powers?:string;fishCollection?:string;moving?:boolean;sprint?:boolean;heading:number;walkVX?:number;walkVZ?:number;swordDrawn?:boolean};
export function advanceAirship(h:AirshipPassenger,now:number){
 if(h.rideMode!=='airship')return false;const p=airshipPassenger(h.airshipSeat,now);
 if(!p){Object.assign(h,dragonDefaults,{x:airshipStops[0].x,z:airshipStops[0].z,airshipSeat:-1,moving:false});return true;}
 Object.assign(h,{x:p.x,z:p.z,flightY:p.y,heading:p.heading,moving:false,sprint:false,walkVX:0,walkVZ:0});return true;
}
export function airshipAction(h:AirshipPassenger,action:unknown,others:Iterable<AirshipPassenger>,now=Date.now()){
 if(action==='leave'){
  if(h.rideMode!=='airship')return {ok:false,message:'Board an airship first.'};
  const p=airshipPassenger(h.airshipSeat,now);if(!p)return {ok:false,message:'Your boarding pass is invalid.'};
  const ship=airshipAt(now,Math.floor(h.airshipSeat!/airshipCapacity));if(!ship.docked)return {ok:false,message:'Stay aboard until the next dock.'};
  const stop=airshipStops[ship.stop],exit=[{x:stop.x+4.5,z:stop.z},{x:stop.x-4.5,z:stop.z},{x:stop.x,z:stop.z+4.5},{x:stop.x,z:stop.z-4.5},stop].find(q=>walkable(q.x,q.z)&&Math.abs(standingHeight(q.x,q.z)-ship.y)<1.5);
  if(!exit)return {ok:false,message:'The gangway is not clear yet. Stay aboard.'};
  Object.assign(h,dragonDefaults,{x:exit.x,z:exit.z,airshipSeat:-1,moving:false,walkVX:0,walkVZ:0});return {ok:true,message:`Welcome to ${stop.name}.`};
 }
 if(action!=='board')return {ok:false,message:'Choose Board or Leave at the dock.'};
 if(h.rideMode!=='off'||(h.health??100)<=0||h.castAt||h.woodcutTree||transforming(h,now)||wolfForm(h,now)||(h.hitAt??0)>0&&now-h.hitAt!<3500)return {ok:false,message:'Finish your activity and approach the dock safely on foot.'};
 const stop=airshipStops.findIndex(p=>Math.hypot(h.x-p.x,h.z-p.z)<6);if(stop<0)return {ok:false,message:'Walk to a marked airship dock to board.'};
 const ship=nextAirship(now,stop);if(ship.eta>0)return {ok:false,message:`Next airship arrives in ${Math.ceil(ship.eta/1000)}s.`};
 const used=new Set(Array.from(others).filter(p=>p.rideMode==='airship').map(p=>p.airshipSeat));
 const seat=Array.from({length:airshipCapacity},(_,i)=>ship.vessel*airshipCapacity+i).find(i=>!used.has(i));if(seat===undefined)return {ok:false,message:'This airship is full. Another is on the circuit.'};
 const dragon=readCompanion(h);if(dragon){delete dragon.summoned;delete dragon.summonAt;setCompanion(h,dragon);}
 Object.assign(h,dragonDefaults,{rideMode:'airship',airshipSeat:seat,flightPhaseTime:seat,swordDrawn:false,castAt:0,woodcutTree:''});advanceAirship(h,now);
 return {ok:true,message:`Aboard ${airshipNames[ship.vessel]} · Next stop: ${airshipStops[airshipAt(now,ship.vessel).next].name}.`};
}
