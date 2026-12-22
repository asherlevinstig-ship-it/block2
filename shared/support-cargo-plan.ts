import {ferryAt,ferryNpcSeat,type FerryRoute} from './kingdom-ferries';
import type {SupportCargo} from './mutual-support-model';
/** A paid crate follows its saved booking, including transfer stops. */
export function supportCargoPose(c:SupportCargo,routes:FerryRoute[],at:number){
 if(at<c.startedAt)return;
 const leg=c.legs.find(l=>at<l.arrivalAt)??c.legs.at(-1);if(!leg)return;const route=routes.find(r=>r.id===leg.id);if(!route)return;
 if(at<leg.departureAt){const stop=route.a.id===leg.from?route.a:route.b;return {x:stop.x,y:8.25,z:stop.z,heading:0};}
 if(at<leg.arrivalAt)return ferryNpcSeat(ferryAt(route,leg.variant,at),12);
 const stop=route.a.id===leg.to?route.a:route.b;return {x:stop.x,y:8.25,z:stop.z,heading:0};
}
