import {readCombatLoot} from './combat-loot';
import {islandCottageSites,readIslandDevelopment} from './island-development';
import {placementReason,islandBuildingTypes,projectComplete} from './island-planning';
/** Explicit test-town setup; never called for ordinary new characters. */
export function prebuildTown<T extends Record<string,any>>(profile:T,at:number){const b=readCombatLoot(profile.combatLoot),d=readIslandDevelopment(b.island);d.hall.wood=30;d.hall.builtAt||=at;d.hall.tier=Math.max(2,d.hall.tier);const added:string[]=[];
for(const c of d.cottages.slice(0,3)){if(!c.builtAt){c.wood=20;c.builtAt=at;delete c.cancelled;added.push('cottage:'+c.id);}}
for(const id of ['kitchen','vegetable-patch','lumberyard','stoneworks']){const type=islandBuildingTypes.find(t=>t.id===id)!;let p=d.projects.find(p=>p.id===id);if(p&&projectComplete(p))continue;if(!p){const positions=[{x:-9,z:675},{x:3,z:675},{x:15,z:675},{x:27,z:675},...Array.from({length:19},(_,i)=>-36+i*4).flatMap(x=>Array.from({length:20},(_,i)=>({x,z:662+i*4})))];const position=positions.find(q=>!placementReason(d,id,q.x,q.z,0));if(!position)throw Error('No safe space for preview building '+id);p={id:id as any,...position,rotation:0,wood:0,stone:0,builtAt:0,placedAt:at};d.projects.push(p);}p.wood=type.wood;p.stone=type.stone;p.builtAt=at;added.push(id);}
d.steward.enabled=true;d.economy.treasury=Math.max(200,d.economy.treasury);d.meals=Math.max(12,d.meals);d.vegetables=Math.max(20,d.vegetables);d.population.workforce??={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};d.population.workforce.enabled=true;b.island=d;return {profile:{...profile,combatLoot:JSON.stringify(b)},added};}

/** Prepare Levin Town's one-off demonstration without commissioning either upgrade. */
export function prepareFoodworksPreview<T extends Record<string,any>>(profile:T,at:number){
 const loot=readCombatLoot(profile.combatLoot),d=readIslandDevelopment(loot.island);
 d.hall.tier=Math.max(3,d.hall.tier);
 d.hall.upgradedAt=at;
 delete d.hall.preparation;
 const added:string[]=[];
 for(const id of ['mill','bakery'] as const){
  const type=islandBuildingTypes.find(t=>t.id===id)!;
  let project=d.projects.find(p=>p.id===id);
  if(project&&projectComplete(project))continue;
  if(!project){
   const points=Array.from({length:19},(_,i)=>-36+i*4).flatMap(x=>Array.from({length:20},(_,i)=>({x,z:662+i*4})));
   points.sort((a,b)=>Math.hypot(a.x-8,a.z-695)-Math.hypot(b.x-8,b.z-695));
   const site=points.flatMap(p=>[0,1].map(rotation=>({...p,rotation}))).find(p=>!placementReason(d,id,p.x,p.z,p.rotation));
   if(!site)throw Error('No safe plot for '+type.name);
   project={id,...site,wood:0,stone:0,builtAt:0,placedAt:at};
   d.projects.push(project);
  }
  Object.assign(project,{wood:type.wood,stone:type.stone,builtAt:at});
  added.push(id);
 }
 d.steward.enabled=true;
 d.steward.initializedAt||=at;
 d.steward.nextAt=at;
 d.steward.foodworksDemoAt=1;
 d.economy.treasury=Math.max(1200,d.economy.treasury);
 d.flour=Math.max(16,d.flour);
 d.bread=Math.max(32,d.bread);
 d.survey.grain=Math.max(64,d.survey.grain);
 d.vegetables=Math.max(24,d.vegetables);
 d.visitors.shelves.bakery.autoTarget=true;
 d.visitors.shelves.bakery.target=Math.max(5,d.visitors.shelves.bakery.target);
 loot.island=d;
 return {profile:{...profile,combatLoot:JSON.stringify(loot)},added};
}

export function startFoodworksPreview(hero:{wood:number;combatLoot?:string},at:number){
 const loot=readCombatLoot(hero.combatLoot),d=readIslandDevelopment(loot.island);
 if(d.steward.foodworksDemoAt!==1)return false;
 d.steward.foodworksDemoAt=at+120000;
 // Bring in construction supplies after normal offline catch-up has finished.
 hero.wood=Math.max(220,hero.wood);
 d.stone=Math.max(240,d.stone);
 loot.island=d;
 hero.combatLoot=JSON.stringify(loot);
 return true;
}

/** Settle a starter crew so a new test town can demonstrate ordinary paid construction. */
export function prepareStarterFoodworksPreview<T extends Record<string,any>>(profile:T,at:number){
 const loot=readCombatLoot(profile.combatLoot),d=readIslandDevelopment(loot.island);
 const added:string[]=[];
 d.hall.wood=30;
 d.hall.builtAt||=at;
 d.hall.tier=Math.max(3,d.hall.tier);
 for(const [i,cottage] of d.cottages.slice(0,3).entries()){
  const wasBuilt=!!cottage.builtAt;
  if(!wasBuilt){
   const preferred=islandCottageSites(d)[i];
   const plots=Array.from({length:19},(_,x)=>-36+x*4).flatMap(x=>Array.from({length:20},(_,z)=>({x,z:662+z*4})));
   plots.sort((a,b)=>Math.hypot(a.x-preferred.x,a.z-preferred.z)-Math.hypot(b.x-preferred.x,b.z-preferred.z));
   const site=[preferred,...plots].flatMap(p=>[0,1].map(rotation=>({x:p.x,z:p.z,rotation}))).find(p=>!placementReason(d,'cottage:'+cottage.id,p.x,p.z,p.rotation,true));
   if(!site)throw Error('No safe site for '+preferred.name);
   Object.assign(cottage,{layout:site,wood:20,builtAt:at});
   delete cottage.cancelled;
   added.push('cottage:'+cottage.id);
  }
  if(!wasBuilt||!d.residents[i].present){
   Object.assign(d.residents[i],{present:true,job:'rest',migration:'',migrationAt:0,hunger:100,rest:100,happiness:80,assignedAt:at,lastAt:at,foodAt:at,wageCursor:at});
   added.push('resident:'+cottage.id);
  }
 }
 if(d.kingdom.founding){
  d.kingdom.founding.paused=true;
  if(d.kingdom.founding.opening){
   d.kingdom.founding.opening.ack=true;
   delete d.kingdom.founding.opening.assignment;
  }
 }
 loot.island=d;
 const base=prebuildTown({...profile,combatLoot:JSON.stringify(loot)},at);
 const foodworks=prepareFoodworksPreview(base.profile,at);
 return {profile:foodworks.profile,added:[...added,...base.added,...foodworks.added]};
}
