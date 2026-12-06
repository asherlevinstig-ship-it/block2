import type {IslandDevelopment} from './island-development';
import type {StreetPoint} from './resident-street-life-model';
import {residentPath} from './resident-navigation';
const routes=new Map<string,boolean>();
/** Same relative layouts share validation; supplies/time never trigger another path search. */
export function residentStreetReachable(d:IslandDevelopment,from:StreetPoint,to:StreetPoint){const geometry=JSON.stringify([d.resources?.water,d.cottages.map(c=>[c.layout,c.wood>=20&&c.builtAt>0]),d.projects.map(p=>[p.id,p.x,p.z,p.rotation]),d.shields.pillars.map(p=>[p.x,p.z]),d.paths]),key=geometry+':'+from.x+'/'+from.z+'>'+to.x+'/'+to.z;const cached=routes.get(key);if(cached!==undefined)return cached;const path=residentPath(d,from,to),last=path.at(-1)!,reachable=Math.hypot(last.x-to.x,last.z-to.z)<2;if(routes.size>=512)routes.delete(routes.keys().next().value!);routes.set(key,reachable);return reachable;}
