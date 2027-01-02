import {personalIslandWalkable} from './personal-island';
import {waterContains} from './island-resources';
import {residentName} from './resident-migration-model';
import {islandCottages,islandCottageSites,islandCottageDoor,cottageBuilt,type IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {islandDeparture} from './personal-island';
export const settlerDisembark=4000,settlerUnpack=10000,settlerWelcomeDuration=18000;
export function settlerJourney(d:IslandDevelopment,i:number,now:number){const w=d.residents[i],site=islandCottageSites(d)[i],home=islandCottageDoor(site),age=now-w.migrationAt,arriving=residentPresent(d,i)&&w.migration==='arriving'&&w.migrationAt>0&&age>=0;
 const phase=!residentPresent(d,i)?'vacant':!arriving||age>=migrationDuration?'settled':age<settlerDisembark?'disembarking':age<migrationDuration-settlerUnpack?'walking':'unpacking';
 return {phase,origin:{x:islandDeparture.x,z:islandDeparture.z},home,progress:Math.max(0,Math.min(1,(age-settlerDisembark)/(migrationDuration-settlerUnpack-settlerDisembark))),age,settled:phase==='settled',unpacking:phase==='unpacking',built:cottageBuilt(d.cottages[i]),name:residentName(d,i,islandCottages[i].resident),mooring:settlerMooringSpot(d,i),cottage:site.name};
}
export function recentSettlerWelcome(d:IslandDevelopment,now:number,duration=settlerWelcomeDuration):{id:string;key:string;name:string;cottage:string;finishedAt:number}|undefined{return [...d.kingdom.events].reverse().flatMap(e=>{if(e.kind!=='arrival')return [];const i=islandCottages.findIndex(c=>c.id===e.id),w=d.residents[i];if(i<0||!residentPresent(d,i)||w.migration!=='arriving'||w.migrationAt!==e.at)return [];const finishedAt=e.at+migrationDuration;if(now<finishedAt||now>=finishedAt+duration)return [];return [{id:e.id,key:'settler:'+(d.worldSlot??'solo')+':'+e.id+':'+e.at,name:residentName(d,i,islandCottages[i].resident),cottage:islandCottages[i].name,finishedAt}];})[0];}

export function settlerMooringSpot(d:IslandDevelopment,i:number){const point={x:islandDeparture.x+(i%4-1.5)*.7,z:islandDeparture.z+Math.floor(i/4)*.8};return personalIslandWalkable(point.x,point.z,d.resources??null)&&!waterContains(d.resources,point.x,point.z,.5)?point:{x:islandDeparture.x,z:islandDeparture.z};}
export function settlerUnpackPose(d:IslandDevelopment,i:number,now:number){const w=d.residents[i],age=now-w.migrationAt-(migrationDuration-settlerUnpack);if(w.migration!=='arriving'||age<0||age>=settlerUnpack)return;return age<3000?{motion:'PickUp' as const,elapsed:age/1000}:age<8000?{motion:'Interact' as const,elapsed:(age-3000)/1000}:{motion:'Cheer' as const,elapsed:(age-8000)/1000};}

/** Named arrivals disembark at a docked ship, which then departs on the same saved clock. */
export function namedSettlerAirship(d:IslandDevelopment,now:number){const incoming=d.residents.filter((w,i)=>residentPresent(d,i)&&w.migration==='arriving'&&w.migrationAt>0&&now>=w.migrationAt&&now<w.migrationAt+24000).sort((a,b)=>a.migrationAt-b.migrationAt)[0];if(!incoming)return;const age=now-incoming.migrationAt,progress=Math.max(0,(age-settlerDisembark)/20000);return {offset:progress*75,height:progress*24,departing:age>=settlerDisembark};}
