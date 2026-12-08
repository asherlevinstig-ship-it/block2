import {ferryDeparture,nextFerryHop,type FerryRoute} from './kingdom-ferries';

import {maxCitizenFerryLegs,type CitizenFerryLeg} from './citizen-ferry-journey-model';
export {readCitizenFerryJourney,type CitizenFerryLeg} from './citizen-ferry-journey-model';

/** Every connection uses a real scheduled departure, with time to change ships. */
export function planCitizenFerryJourney(routes:FerryRoute[],from:string,to:string,at:number):CitizenFerryLeg[]|undefined{
 const legs:CitizenFerryLeg[]=[];let stop=from,ready=at;
 while(stop!==to&&legs.length<maxCitizenFerryLegs){
  const hop=nextFerryHop(routes,stop,to);if(!hop)return;
  const trip=ferryDeparture([hop.route],stop,hop.to,ready);if(!trip)return;
  const arrivalAt=trip.departureAt+trip.route.legMs;
  legs.push({id:trip.route.id,variant:trip.variant,from:stop,to:hop.to,departureAt:trip.departureAt,arrivalAt});
  stop=hop.to;ready=arrivalAt+5000;
 }
 return stop===to&&legs.length?legs:undefined;
}

/** A waiting passenger stands at the transfer stop, never on the next ship early. */
export function citizenFerryLegAt(legs:CitizenFerryLeg[],at:number){return legs.find(l=>at<l.arrivalAt)??legs.at(-1)!;}

export function reachableCitizenKingdoms(routes:FerryRoute[],from:string){
 const stops=new Set([from]),queue=[from];
 for(let i=0;i<queue.length;i++)for(const r of routes){const to=r.a.id===queue[i]?r.b.id:r.b.id===queue[i]?r.a.id:undefined;if(to&&!stops.has(to)){stops.add(to);queue.push(to);}}
 stops.delete(from);return stops;
}
