import {islandDevelopment} from './island-development';
import type {WorldKingdomView,SatelliteView} from './kingdom-atlas';
import {satelliteName,satelliteResources,satelliteOrigin} from './kingdom-satellite-model';
export function realmSatelliteView(home:WorldKingdomView):SatelliteView|null{
 const d=islandDevelopment(home),e=d.steward.realmExpansion,island=d.territory.satellite??(e?{seed:e.seed,claimedAt:e.offeredAt}:undefined);if(!island)return null;
 const resources=satelliteResources(island),settled=e?.crew.filter(person=>d.population.citizens?.some(c=>c.id===person.id&&c.mobility?.colonyDuty==='settled')).length??0;
 return {id:home.id+'-isle',slot:-2-home.slot,...satelliteOrigin(home),name:satelliteName(resources),owner:e&&!e.claimedAt?'Unclaimed':home.owner,online:home.online,population:settled,housingCapacity:e?.completedAt?6:0,appeal:e?.completedAt?40:0,satelliteOf:home.id,outpost:!!island.nextAt||!!e?.completedAt,resources,...(e?{wild:!e.claimedAt,colony:{purpose:e.purpose,landing:e.landing,work:e.work,completedAt:e.completedAt,settled}}:{}),wood:0,combatLoot:e?JSON.stringify({version:1,island:{worldSlot:home.slot,steward:{enabled:d.steward.enabled,realmExpansion:e}}}):''};
}
