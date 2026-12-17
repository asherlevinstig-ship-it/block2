import type {IslandDevelopment} from './island-development';
import {visitorDemand} from './capital-visitors';
import {migrationPoint} from './kingdom';
export const visitorShuttleTravel=12000,visitorShuttleBoarding=12000;
/** Presentation of the actual capital visit clock, never another population or
 * transport simulation. Empty/rejected demand does not create an incoming ship. */
export function visitorShuttlePose(d:IslandDevelopment,at:number){
 const visitors=d.visitors,point=migrationPoint(d),dock=d.projects.find(p=>p.id==='airship-dock');if(!dock||!visitors.startedAt||dock.builtAt<=0||dock.builtAt>at)return;
 const scheduled=Math.min(Infinity,...visitors.active.filter(v=>v.hospitality&&v.arrivalAt>at).map(v=>v.arrivalAt));
 const future=visitors.nextWaveAt,active=visitors.active.some(v=>v.arrivalAt<=at&&at<v.endAt),departed=visitors.completed?.at??0;let phase:'arriving'|'docked'|'departing',fraction=0;
 if(active){phase='docked';}else if(departed>0&&at>=departed&&at<departed+visitorShuttleBoarding+visitorShuttleTravel){phase=at<departed+visitorShuttleBoarding?'docked':'departing';fraction=Math.max(0,(at-departed-visitorShuttleBoarding)/visitorShuttleTravel);}
 else if(scheduled-at<=visitorShuttleTravel){phase='arriving';fraction=1-(scheduled-at)/visitorShuttleTravel;}
 else if(future>at&&future-at<=visitorShuttleTravel&&visitorDemand(d,at).size>0){phase='arriving';fraction=1-(future-at)/visitorShuttleTravel;}else return;
 const r=(dock.rotation??0)*Math.PI/2,flight=phase==='arriving'?1-fraction:phase==='departing'?fraction:0;
 return {phase,x:point.x+Math.cos(r)*8+Math.sin(r)*flight*32,z:point.z-Math.sin(r)*8-Math.cos(r)*flight*32,y:9+flight*11,heading:-dock.rotation*90+90,scale:.45};
}
