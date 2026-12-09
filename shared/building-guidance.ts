import {citizenHomeSites} from './citizen-housing';
import {cottageAvailableSites,islandHall,islandCottages,type IslandDevelopment} from './island-development';
import {islandProjectBox} from './island-planning';
import {islandHouse,islandTrees,islandStoneNodes} from './personal-island';
import {ownedLandEdge} from './kingdom-territory-model';
import {waterContains} from './island-resources';
import {islandRoadKeys} from './island-paths';
import {builderSite} from './resident-building';
import {residentPresent} from './kingdom';
import {residentName} from './resident-migration-model';
type Point={x:number;z:number};
/** Advisory only: bounded search to existing roads; never places or charges for a path. */
export function buildingAccess(d:IslandDevelopment,id:string,x:number,z:number,rotation:number,findRoute=true){
 const cottage=id.startsWith('cottage:'),base=cottage?{w:8,d:7}:{w:10,d:8},box={x,z,w:rotation%2?base.d:base.w,d:rotation%2?base.w:base.d},r=rotation*Math.PI/2;
 const entrance={x:x-Math.sin(r)*(base.d/2+(cottage?1.6:1.5)),z:z+Math.cos(r)*(base.d/2+(cottage?1.6:1.5))};
 const clearance={x:entrance.x,z:entrance.z,w:rotation%2?3:3.4,d:rotation%2?3.4:3};
 if(!findRoute||![x,z,rotation].every(Number.isFinite)||!Number.isInteger(rotation)||rotation<0||rotation>3)return {entrance,clearance,route:[] as Point[]};
 const boxes=[...citizenHomeSites(d).filter(h=>h.id.startsWith('home:')&&h.id!==id),islandHall,islandHouse,...cottageAvailableSites(d).filter(c=>'cottage:'+c.id!==id),...d.projects.filter(p=>p.id!==id).map(islandProjectBox),box];
 const open=(p:Point)=>ownedLandEdge(d,p.x,p.z)<.86&&!waterContains(d.resources,p.x,p.z,.6)&&!boxes.some(b=>Math.abs(p.x-b.x)<b.w/2+.6&&Math.abs(p.z-b.z)<b.d/2+.6)&&!d.shields.pillars.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<1.4)&&!islandTrees.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<1)&&!islandStoneNodes.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<1.5);
 const start={x:Math.round(entrance.x),z:Math.round(entrance.z)},key=(p:Point)=>p.x+','+p.z,roads=islandRoadKeys(d),queue=[start],previous=new Map<string,Point|null>([[key(start),null]]);let end:Point|undefined;
 if(!open(start))return {entrance,clearance,route:[] as Point[]};
 for(let i=0;i<queue.length&&i<1600;i++){const p=queue[i];if(roads.has(key(p))){end=p;break;}for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const next={x:p.x+dx,z:p.z+dz};if(Math.hypot(next.x-start.x,next.z-start.z)>24||previous.has(key(next))||!open(next))continue;previous.set(key(next),p);queue.push(next);}}
 const route:Point[]=[];for(let p=end;p;p=previous.get(key(p))??undefined)route.push(p);route.reverse();return {entrance,clearance,route:route.length?[entrance,...route]:route};
}
export function constructionCrew(d:IslandDevelopment,id:string,wood:number){
 const names=d.residents.flatMap((w,i)=>residentPresent(d,i)&&w.job==='build'&&(w.buildSite===id||builderSite(d,i,wood)?.key===id)?[residentName(d,i,islandCottages[i].resident)]:[]).concat((d.population.citizens??[]).filter(c=>c.work?.task?.job==='build'&&c.work.task.target===id).map(c=>c.name));
 return names.length?'Builder'+(names.length>1?'s':'')+': '+names.join(', '):'No builder assigned · Assign at the site board';
}
