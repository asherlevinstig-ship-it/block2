import {generateIslandResources,type IslandResources} from './island-resources';
import {islandCottageSites,islandHall,type IslandDevelopment} from './island-development';
import {islandProjectBox} from './island-planning';
import {islandRoadKeys} from './island-paths';
import {islandHouse,islandTrees,islandStoneNodes,islandDoor,islandDeparture,personalSpawn} from './personal-island';
/** Migration only chooses vacant ground; no existing structures or progress are moved. */
export function seedIslandResources(d:IslandDevelopment,seed:number){
 const roads=islandRoadKeys(d),boxes=[islandHouse,islandHall,...islandCottageSites(d),...d.projects.map(islandProjectBox)],points=[...islandTrees,...islandStoneNodes,islandDoor,islandDeparture,personalSpawn,...d.decor];
 return generateIslandResources(seed,(w:IslandResources['water'])=>!boxes.some(b=>Math.abs(w.x-b.x)<b.w/2+w.rx+2&&Math.abs(w.z-b.z)<b.d/2+w.rz+2)&&!points.some(p=>Math.hypot((p.x-w.x)/(w.rx+3),(p.z-w.z)/(w.rz+3))<1)&&![...roads].some(key=>{const [x,z]=key.split(',').map(Number);return Math.hypot((x-w.x)/(w.rx+2),(z-w.z)/(w.rz+2))<1;}));
}
