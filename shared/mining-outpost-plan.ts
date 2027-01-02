import {convoyRepairPending} from './brightstone-convoy-model';
import {ferryAt,ferryNpcSeat,type FerryRoute} from './kingdom-ferries';
import {frontierCamp,frontierHeight,frontierJourneyPoint} from './frontier-model';
import {miningWalkMs,type MiningOutpost,type MiningTrip} from './mining-outpost-model';
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
function trail(o:MiningOutpost,t:number){const f=clamp(t);if(f<.85)return frontierJourneyPoint('stonevein',f/.85);const last=frontierJourneyPoint('stonevein',1),part=(f-.85)/.15;return {x:last.x+(o.x-last.x)*part,z:last.z+(o.z-last.z)*part,heading:Math.atan2(o.x-last.x,o.z-last.z)*180/Math.PI};}
export function miningTripPose(o:MiningOutpost,t:MiningTrip,routes:FerryRoute[],at:number,seat=0){
 const outward=t.kind==='crew'||t.kind==='supplies'||t.kind==='repair',last=t.legs.at(-1)!;
 if(outward&&at>=last.arrivalAt){const p=trail(o,(at-last.arrivalAt)/miningWalkMs);return {...p,y:frontierHeight(p.x,p.z),moving:at<t.readyAt};}
 if(!outward&&at<t.startedAt+miningWalkMs){const p=trail(o,1-(at-t.startedAt)/miningWalkMs);return {...p,y:frontierHeight(p.x,p.z),heading:p.heading+180,moving:true};}
 const leg=t.legs.find(l=>at<l.arrivalAt)??last,route=routes.find(r=>r.id===leg.id);if(!route)return {x:frontierCamp.x,z:frontierCamp.z,y:10,heading:0,moving:false};
 if(at>=leg.departureAt&&at<leg.arrivalAt)return {...ferryNpcSeat(ferryAt(route,leg.variant,at),seat),moving:false};
 const stop=at>=last.arrivalAt?(route.a.id===last.to?route.a:route.b):route.a.id===leg.from?route.a:route.b;
 return {x:stop.x+(seat%2?1:-1),z:stop.z,y:stop.y,heading:0,moving:false};
}
export function miningWorkerPose(o:MiningOutpost,index:number,routes:FerryRoute[],at:number){
 if(o.trip&&(o.trip.kind==='crew'||o.trip.kind==='recall'))return {...miningTripPose(o,o.trip,routes,at,index),working:false,building:false};
 const repairing=convoyRepairPending(o),working=!o.battleShelter&&o.enabled&&!repairing&&!o.threatAt&&!!o.builtAt&&!o.trip&&o.batchPaid&&o.mined<24,building=(!o.builtAt||repairing&&!!o.pack!.convoy!.repair.arrivedAt)&&!o.trip&&o.enabled&&!o.threatAt&&!o.battleShelter;
 const x=o.x+(index?2:-2),z=o.z+(working?-4:1);return {x,z,y:frontierHeight(x,z),heading:working?0:180,moving:false,working,building};
}
