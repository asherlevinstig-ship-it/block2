import {islandCottages,type IslandDevelopment} from './island-development';
import {residentName} from './resident-migration-model';
import {citizenFerryLegAt,type CitizenFerryLeg} from './citizen-ferry-journey';
import {ferryAt,ferryNpcSeat,type FerryRoute} from './kingdom-ferries';

/** One identity-based view for local specialists and the independent household population. */
export function worldCitizenTravellers(d:IslandDevelopment){return [
 ...d.residents.flatMap((w,i)=>w.travelShopping?[{id:w.citizen?.uid??w.id,name:residentName(d,i,islandCottages[i].resident),index:i,trip:w.travelShopping}]:[]),
 ...(d.population.citizens??[]).flatMap((c,i)=>c.mobility?.shopping?[{id:c.id,name:c.name,index:i+8,trip:c.mobility.shopping}]:[])
];}
export function worldCitizenMigrants(d:IslandDevelopment){return [
 ...d.residents.flatMap((w,i)=>w.citizen&&w.movePlan?.phase==='journey'?[{id:w.citizen.uid,name:w.citizen.name,index:i,move:w.movePlan}]:[]),
 ...(d.population.citizens??[]).flatMap((c,i)=>c.mobility?.move?.phase==='journey'?[{id:c.id,name:c.name,index:i+8,move:c.mobility.move}]:[])
];}
export function citizenFerryPosition(legs:CitizenFerryLeg[],routes:FerryRoute[],at:number,index:number){
 const leg=citizenFerryLegAt(legs,at),route=routes.find(r=>r.id===leg.id);if(!route)return;
 const pose=ferryAt(route,leg.variant,at),waiting=at<leg.departureAt,arrived=at>=leg.arrivalAt,stop=waiting?(route.a.id===leg.from?route.a:route.b):(route.a.id===leg.to?route.a:route.b);
 if(!waiting&&!arrived)return {...ferryNpcSeat(pose,index%16),waiting:false,arrived:false};
 return {x:stop.x+(index%4-1.5)*.7,z:stop.z+Math.floor(index%16/4)*.8,y:stop.id==='hearthgate'?0:8.1,heading:pose.heading,waiting,arrived};
}
