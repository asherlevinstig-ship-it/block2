import type {IslandDevelopment} from './island-development';
import {islandCottageSites,cottageBuilt,islandCottageDoor} from './island-development';
import {islandBuildingTypes,islandProjectEntrance,projectComplete} from './island-planning';
import {citizenHomeSites,citizenHomeBuilt} from './citizen-housing';
import {islandDeparture} from './personal-island';
import {kingdomFocusCards} from './kingdom-focus-model';

/** Saved layout and completion times, rather than camera distance, determine street growth. */
export function kingdomStreetDestinations(d:IslandDevelopment){
 const homes=citizenHomeSites(d).filter(h=>citizenHomeBuilt(d,h.id));
 const cottages=islandCottageSites(d).flatMap((p,i)=>cottageBuilt(d.cottages[i])?[{id:'cottage:'+p.id,name:p.name,at:d.cottages[i].builtAt,kind:'home' as const,...islandCottageDoor(p)}]:[]);
 const households=homes.filter(h=>h.id.startsWith('home:')).map(h=>({id:h.id,name:'Neighbourhood homes',at:d.population.housing!.homes.find(p=>p.id===h.id)!.builtAt,kind:'home' as const,...islandCottageDoor(h)}));
 const work=d.projects.filter(projectComplete).map(p=>({id:p.id,name:islandBuildingTypes.find(t=>t.id===p.id)!.name,at:p.builtAt,kind:p.id==='airship-dock'?'dock' as const:'work' as const,...islandProjectEntrance(p)}));
 return [...work,...households,...cottages,{id:'public-mooring',name:'Public mooring',at:d.hall.builtAt,kind:'dock' as const,x:islandDeparture.x,z:islandDeparture.z}].sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id));
}
export function streetPolicyBias(d:IslandDevelopment,action:string){return (d.steward.cards??[]).reduce((n,id)=>n+((kingdomFocusCards.find(c=>c.id===id)?.actions as Record<string,number>|undefined)?.[action]??0),0);}
export function streetCharacter(d:IslandDevelopment){const trade=streetPolicyBias(d,'shopkeeper'),care=Math.max(streetPolicyBias(d,'community'),streetPolicyBias(d,'garden'));return trade>care?'market':care>trade?'garden':'village';}
export function kingdomStreetSummary(d:IslandDevelopment){const s=d.steward.publicWorks;if(!s?.task&&!s?.events.length)return;
 return {character:streetCharacter(d),paths:d.paths.length,lamps:d.decor.filter(p=>p.kind==='lantern').length,seats:d.decor.filter(p=>['bench','village-square','residents-square'].includes(p.kind)).length,gardens:d.decor.filter(p=>p.kind==='garden').length,task:s.task,recent:s.events.at(-1)?.text};
}
