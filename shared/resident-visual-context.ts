import {residentPresent,migrationDuration} from './kingdom';
import {islandCottageSites,cottageUnlocked,cottagePlaced,cottageBuilt,type IslandDevelopment} from './island-development';
import {citizenHomeSites} from './citizen-housing';
import {residentHomeId} from './citizen-residence';
/** Read-only visual inputs, rebuilt when the client's saved island snapshot changes. */
export function residentVisualContext(d:IslandDevelopment){
 const sites=islandCottageSites(d),homes=new Map(citizenHomeSites(d).map(h=>[h.id,h]));
 return {sites,navigationKey:JSON.stringify([d.resources,d.shields.pillars,sites,d.population.housing?.homes,d.projects,d.paths]),livingSites:d.residents.map((_,i)=>homes.get(residentHomeId(d,i))??sites[i]),
  firstPlot:d.cottages.findIndex((v,j)=>cottageUnlocked(d,j)&&cottagePlaced(d,j)&&!cottageBuilt(v)),
  routeGeometry:d.cottages.map(v=>v.builtAt).join(',')+':'+d.projects.map(v=>[v.id,v.x,v.z,v.rotation,v.builtAt].join('/')).join(',')+':'+d.paths.map(p=>p.x+'/'+p.z).join(','),
  squares:d.decor.filter(v=>v.kind==='village-square')};
}

export function residentVisualPresent(d:IslandDevelopment,i:number,now:number){const work=d.residents[i];return !!work&&work.job!=='guard'&&(residentPresent(d,i)||!!work.migration&&now>=work.migrationAt&&now-work.migrationAt<migrationDuration);}
