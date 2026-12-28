import {ferryJourney} from './kingdom-map-model';
import {kingdomAt} from './kingdom-atlas';
import {ferryStops,ferryDeparture,findFerry,ferryAt,ferryName,ferryCapacity,type FerryNetwork} from './kingdom-ferries';
export function kingdomDirectoryJourney(network:FerryNetwork,h:{x:number;z:number;rideMode:string;health:number},target:string,at:number){
 const stops=ferryStops(network.routes),destination=stops.find(s=>s.id===target);if(!destination)return {stage:'unavailable' as const,text:'The route changed. Choose another kingdom.'};
 const passenger=network.passengers[network.selfId??''],vessel=passenger&&findFerry(network.routes,passenger.vesselId);
 if(passenger&&vessel){const pose=ferryAt(vessel.route,vessel.variant,at),arrived=pose.docked&&pose.stopId===passenger.to;return {stage:'aboard' as const,text:arrived?(passenger.to===target?'Get off here to visit '+destination.name+'.':'Get off at '+pose.from.name+' to change airships.'):'Flying to '+pose.to.name+' - '+Math.max(1,Math.ceil((pose.arrivalAt-at)/1000))+'s',vessel:ferryName(vessel.route,vessel.variant),leave:arrived};}
 const here=kingdomAt(h.x,h.z),stop=here?stops.find(s=>s.id===here.id):[...stops].sort((a,b)=>Math.hypot(h.x-a.x,h.z-a.z)-Math.hypot(h.x-b.x,h.z-b.z))[0];
 if(here?.id===target&&h.rideMode==='off')return {stage:'arrived' as const,text:'You arrived at '+destination.name+'. Explore and meet its ruler.'};
 if(!stop)return {stage:'unavailable' as const,text:'Waiting for public moorings.'};const departure=ferryDeparture(network.routes,stop.id,target,at);if(!departure)return {stage:'unavailable' as const,text:'There is no public airship connection yet.'};const next=stops.find(s=>s.id===departure.to),distance=Math.ceil(Math.hypot(h.x-stop.x,h.z-stop.z)),point={x:stop.x,z:stop.z};
 if(h.rideMode!=='off'||h.health<=0)return {stage:'walk' as const,text:'Land safely and approach the blue flag on foot.',point};
 if(distance>6)return {stage:'walk' as const,text:'Walk to '+stop.name+' blue flag - '+distance+'m',point};
 const full=Object.values(network.passengers).filter(p=>p.vesselId===departure.pose.id).length>=ferryCapacity;
 return {stage:departure.canBoard&&!full?'board' as const:'wait' as const,text:full?'This airship is full. Wait for the next one.':departure.canBoard?'Board for '+(next?.name??'the next stop')+' - departs '+Math.max(1,Math.ceil((departure.departureAt-at)/1000))+'s':'Wait for '+ferryName(departure.route,departure.variant)+' - arrives '+Math.max(1,Math.ceil((departure.arrivalAt-at)/1000))+'s',vessel:ferryName(departure.route,departure.variant),vesselId:departure.pose.id,next:next?.name,transfers:departure.transfers,point};
}

/** Timetable estimate includes ferry waits/transfers, but excludes walking and capacity delays. */
export function directoryTravelEstimate(network:FerryNetwork,h:{x:number;z:number},target:string,at:number){const stops=ferryStops(network.routes),here=kingdomAt(h.x,h.z),origin=here&&stops.find(s=>s.id===here.id)||[...stops].sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0];if(!origin)return;const trip=ferryJourney(network,origin.id,target,at);return trip?{minutes:Math.max(0,Math.ceil((trip.arrivalAt-at)/60000)),transfers:trip.transfers}:undefined;}
