import {islandDevelopment,islandCottageSites,hallBuilt,type IslandDevelopment} from './island-development';
import {placementReason,islandProjectBox,islandProjectEntrance} from './island-planning';
import {constructionRoadRoute,queueConstructionRoad} from './construction-roads';
import {islandRoadKeys} from './island-paths';
import {readCombatLoot} from './combat-loot';
import {ownedLandEdge} from './kingdom-territory-model';
import {personalIslandRegion} from './personal-island';
import {protectedLandBox,protectedLandLimit,stewardLandReserved,type StewardSiting,type StewardSiteChoice} from './steward-siting-model';

export function stewardSitingState(d:IslandDevelopment):StewardSiting{return d.steward.siting??={automatic:true,sequence:0,protected:[]};}
export function stewardPlacementReason(d:IslandDevelopment,id:string,x:number,z:number,rotation:number){
 const cottage=id.startsWith('cottage:'),w=rotation%2?(cottage?7:8):(cottage?8:10),depth=rotation%2?(cottage?8:10):(cottage?7:8);
 if(stewardLandReserved(d,{x,z,w,d:depth},1))return 'Keep-clear area';
 const entrance=islandProjectEntrance({x,z,rotation});if(stewardLandReserved(d,{...entrance,w:3,d:3}))return 'Keep-clear entrance';
 const reason=placementReason(d,id,x,z,rotation);if(reason)return reason;
 return connectedSite(d,id,{x,z},rotation)?'':'No safe nearby path connection';
}
function connectedSite(d:IslandDevelopment,id:string,p:{x:number;z:number},rotation:number){
  const siteId=id==='home:new'?'home:'+((d.population.housing?.sequence??0)+1):id;
  const cottage=islandCottageSites(d).find(c=>'cottage:'+c.id===id);
  // Check the real road planner against a temporary blueprint, without mutating the save.
  const draft={...d,projects:id.startsWith('home:')||cottage?d.projects:[...d.projects.filter(v=>v.id!==id),{id:id as any,...p,rotation,wood:0,stone:0,builtAt:0,placedAt:1}],cottages:cottage?d.cottages.map(c=>c.id===cottage.id?{...c,layout:{...p,rotation}}:c):d.cottages,population:id.startsWith('home:')?{...d.population,housing:{sequence:d.population.housing?.sequence??0,homes:[...(d.population.housing?.homes??[]).filter(h=>h.id!==siteId),{id:siteId,...p,rotation,wood:0,stone:0,builtAt:0,placedAt:1}]}}:d.population} as IslandDevelopment;
  return d.constructionRoads?.enabled===false||constructionRoadRoute(draft,siteId)!==undefined;
}
/** Bounded road-first search. Existing placement validation protects shores,
 * resources, spacing, seating and routes to every entrance. */
export function findStewardSite(d:IslandDevelopment,id:string,preferred?:{x:number;z:number}){
 const roads=[...islandRoadKeys(d)].map(k=>{const [x,z]=k.split(',').map(Number);return {x,z};});
 const candidates:{x:number;z:number}[]=[];if(preferred)candidates.push(preferred);
 for(let x=-36;x<=36;x+=4)for(let z=662;z<=738;z+=4)candidates.push({x,z});
 const distance=(p:{x:number;z:number})=>Math.min(...roads.map(r=>Math.hypot(p.x-r.x,p.z-r.z)));
 candidates.sort((a,b)=>distance(a)-distance(b)+(preferred?(Math.hypot(a.x-preferred.x,a.z-preferred.z)-Math.hypot(b.x-preferred.x,b.z-preferred.z))*.08:0)||a.z-b.z||a.x-b.x);
 for(const p of candidates)for(const rotation of [0,1,2,3]){
  if(d.decor.some(v=>Math.abs(v.x-p.x)<7&&Math.abs(v.z-p.z)<7)||stewardPlacementReason(d,id,p.x,p.z,rotation))continue;
  return {...p,rotation};
 }
}
export function noteStewardSite(d:IslandDevelopment,id:string,p:{x:number;z:number;rotation:number},at:number,reason:StewardSiteChoice['reason']='values'){const state=stewardSitingState(d);state.last={id,...p,at,reason};state.sites=[...(state.sites??[]).filter(s=>s.id!==id),state.last].slice(-16);delete state.blocked;queueConstructionRoad(d,id,at);}
export function stewardSitingAction(h:{x:number;z:number;health?:number;rideMode?:string;castAt?:number;woodcutTree?:string;combatLoot?:string},payload:unknown,at=Date.now()){
 const p=payload as any,fail=(message:string)=>({ok:false,message});
 if(!personalIslandRegion(h.x,h.z)||(h.health??100)<=0||h.rideMode&&h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Return to your island on foot to plan land.');
 const d=islandDevelopment(h);if(!hallBuilt(d))return fail('Finish the Town Hall first.');
 if(p?.action==='siting-settings'){
  if(typeof p.automatic!=='boolean')return fail('Choose automatic or manual placement.');stewardSitingState(d).automatic=p.automatic;
 }else if(p?.action==='protect-land'){
  if(![p.from?.x,p.from?.z,p.to?.x,p.to?.z].every(v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1000))return fail('Choose two ground corners.');
  const box=protectedLandBox(p.from,p.to);if(box.w>40||box.d>40)return fail('Choose an area up to 40 metres wide.');
  if([-box.w/2,box.w/2].some(dx=>[-box.d/2,box.d/2].some(dz=>ownedLandEdge(d,box.x+dx,box.z+dz)>.95)))return fail('Keep the area on your owned land.');
  const state=stewardSitingState(d);if(state.protected.length>=protectedLandLimit||state.sequence>=1e9)return fail('Up to 12 keep-clear areas. Remove one first.');
  if(state.protected.some(v=>v.x===box.x&&v.z===box.z&&v.w===box.w&&v.d===box.d))return fail('That area is already protected.');
  state.protected.push({id:++state.sequence,...box});
 }else if(p?.action==='unprotect-land'){
  if(!Number.isSafeInteger(p.id)||!d.steward.siting?.protected.some(v=>v.id===p.id))return fail('Choose an existing keep-clear area.');
  d.steward.siting.protected=d.steward.siting.protected.filter(v=>v.id!==p.id);
 }else return fail('Choose a land planning action.');
 delete d.steward.siting?.blocked;if(d.steward.philosophyDevelopment?.proposal)d.steward.philosophyDevelopment.nextAt=at;d.steward.nextAt=at;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 return {ok:true,message:p.action==='protect-land'?'Area protected · Your Steward will keep it clear.':p.action==='unprotect-land'?'Area available to your Steward again.':p.automatic?'Your Steward will choose safe building sites.':'Manual placement · Choose building sites yourself.'};
}
