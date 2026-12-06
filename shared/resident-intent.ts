import {islandCottageSites,type IslandDevelopment} from './island-development';
import {residentLifePlan} from './resident-life';
import {residentPath} from './resident-navigation';
import {residentPresent} from './kingdom';
import {rememberNpcFailure} from './npc-decisions';
const routes=new Map<string,boolean>();
/** Server-only coarse decisions. Route cache is bounded and shared by offline/live simulation. */
export function advanceResidentIntent(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(!residentPresent(d,i)||w.migration==='departing'||w.migration==='arriving'&&at-w.migrationAt<60000)return;
 w.mind??={failures:[]};w.mind.failures=w.mind.failures.filter(f=>f.until>at);
 let graph:string|undefined;
 for(let tries=0;tries<8;tries++){
  const plan=residentLifePlan(d,i,at);if(!plan||!('choice'in plan)||!plan.choice)return;
  if(w.mind.leisure?.key===plan.choice.key&&at<w.mind.leisure.until)return;
  graph??=JSON.stringify([d.resources,islandCottageSites(d).map((c,j)=>[c.x,c.z,c.rotation,d.cottages[j].builtAt>0]),d.projects.map(p=>[p.id,p.x,p.z,p.rotation]),d.shields.pillars.map(p=>[p.x,p.z]),d.paths]);
  const key=graph+':'+plan.origin.x+'/'+plan.origin.z+'>'+plan.target.x+'/'+plan.target.z;let reachable=routes.get(key);
  if(reachable===undefined){const path=residentPath(d,plan.origin,plan.target);reachable=Math.hypot(path.at(-1)!.x-plan.target.x,path.at(-1)!.z-plan.target.z)<2;if(routes.size>=512)routes.delete(routes.keys().next().value!);routes.set(key,reachable);}
  if(!reachable){rememberNpcFailure(w.mind,plan.choice.key,at);continue;}
  w.mind.leisure=plan.choice;return;
 }
}
