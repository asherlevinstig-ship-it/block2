import type {IslandDevelopment} from './island-development';
import {migrationDuration,residentPresent} from './kingdom';
import {builderSite,builderSites,type BuilderSite} from './resident-building';
import {residentRoutine} from './resident-schedules';
import {residentMealBreak} from './island-food';
import {residentShoppingNow} from './resident-economy';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {residentFurnishingNow} from './resident-furnishing';
import {islandDeposits} from './island-deposits';
import {islandStoneNodes,islandTrees} from './personal-island';
import {islandBuildingTypes} from './island-building-types';
import {townUpgradeTargets,upgradeQuarryOrder} from './town-upgrades';
import {townUpgradeComplete,townUpgradeKey,townUpgradeRecipe} from './town-upgrades-model';

export type UpgradeWayfinding={kind:'stone'}|{kind:'timber';index:number}|{kind:'site';key:string};
export type UpgradeStatus={reason:string;paused:boolean;action?:{label:string;destination:UpgradeWayfinding}};

export function upgradeStoneSource(d:IslandDevelopment){
 return islandDeposits(d.resources).find(site=>site.id==='quarry')??{...islandStoneNodes[0],name:'Stone outcrop'};
}

function supplied(site:BuilderSite,d:IslandDevelopment,wood:number){
 return site.wood>=site.needWood&&site.stone>=site.needStone||site.wood<site.needWood&&wood>0||site.stone<site.needStone&&d.stone>0;
}

function constructionCrewAt(d:IslandDevelopment,wood:number,at:number){
 const residentCrew=d.residents.flatMap((resident,i)=>{
  if(resident.job!=='build'||!residentPresent(d,i)||(resident.migration==='arriving'&&at-resident.migrationAt<migrationDuration))return [];
  const site=builderSite(d,i,wood);
  if(!site||!supplied(site,d,wood))return [];
  const routine=residentRoutine(d,i,at);
  const away=foreignShoppingAway(resident,at)||residentShoppingNow(d,i,at)||residentFurnishingNow(d,i,at)||residentMealBreak(d,i,at);
  return [{site,i,routine,working:routine.phase==='work'&&!away,blocked:resident.buildReason==='Route blocked · Clear a path to '+site.name}];
 });
 const activeCitizenSites=new Set((d.population.citizens??[]).flatMap(c=>{
  const task=c.work?.task;
  return task?.job==='build'&&task.startedAt<=at&&at<task.endsAt?[task.target]:[];
 }));
 const activeSites=new Set([...residentCrew.filter(c=>c.working&&!c.blocked).map(c=>c.site.key),...activeCitizenSites]);
 return {residentCrew,activeSites};
}

export function farmhouseBuildStatus(d:IslandDevelopment,wood:number,at:number):UpgradeStatus|undefined{
 const p=d.projects.find(p=>p.id==='farmhouse'&&!p.builtAt&&p.placedAt<=at);
 if(!p)return;
 const recipe=islandBuildingTypes.find(t=>t.id==='farmhouse')!;
 const progress=p.wood+'/'+recipe.wood+' timber · '+p.stone+'/'+recipe.stone+' stone';
 const missingStone=Math.max(0,recipe.stone-p.stone-d.stone);
 const missingTimber=Math.max(0,recipe.wood-p.wood-wood);
 const site={label:'Find Farmhouse',destination:{kind:'site' as const,key:p.id}};
 if(missingStone>0)return {reason:'Need '+missingStone+' stone · '+progress,paused:true,
  action:{label:'Find stone',destination:{kind:'stone'}}};
 if(missingTimber>0){
  const index=islandTrees.findIndex((_,i)=>d.trees[i]&&d.trees[i].regrowAt<=at);
  return {reason:'Need '+missingTimber+' timber · '+progress,paused:true,
   action:index>=0?{label:'Find timber',destination:{kind:'timber',index}}:site};
 }
 const {residentCrew,activeSites}=constructionCrewAt(d,wood,at);
 if(activeSites.has(p.id))return {reason:'Builders delivering supplies · '+progress,paused:false};
 const crew=residentCrew.filter(c=>c.site.key===p.id);
 if(crew.some(c=>c.blocked))return {reason:'The building route is blocked · '+progress,paused:true,action:site};
 if(crew.length)return {reason:'Waiting for the builders to return · '+progress,paused:true};
 if(activeSites.size)return {reason:'Builders are at another site · '+progress,paused:true};
 return {reason:'Waiting for a builder · '+progress,paused:true,action:site};
}

export function townUpgradeStatus(d:IslandDevelopment,wood:number,at:number){
 const targets=townUpgradeTargets(d);
 const upgrades=(d.townUpgrades??[]).filter(u=>u.startedAt<=at&&!townUpgradeComplete(d,u.target));
 if(!upgrades.length)return [];
 const sites=builderSites(d),quarry=upgradeQuarryOrder(d);
 const quarryWorker=d.residents.some((w,i)=>w.job==='stone'&&residentPresent(d,i))
  ||(d.population.citizens??[]).some(c=>c.work?.task?.job==='stone'&&c.work.task.startedAt<=at&&at<c.work.task.endsAt);
 const {residentCrew,activeSites}=constructionCrewAt(d,wood,at);
 return upgrades.flatMap(upgrade=>{
  const target=targets.find(t=>t.target===upgrade.target),recipe=townUpgradeRecipe(upgrade.kind);
  const key=townUpgradeKey(upgrade.target),site=sites.find(s=>s.key===key);
  if(!target||!recipe||!site)return [];
  const stone=Math.max(0,recipe.stone-upgrade.stone),timber=Math.max(0,recipe.wood-upgrade.wood);
  const localCrew=residentCrew.filter(c=>c.site.key===key);
  const elsewhere=sites.find(s=>s.key!==key&&activeSites.has(s.key));
  const showSite=(s:BuilderSite,label:string)=>({label,destination:{kind:'site' as const,key:s.key}});
  let status:UpgradeStatus;
  if(quarry?.key===key){
   const surveyed=!d.resources||d.survey.found.includes('quarry');
   const reason=quarryWorker?(surveyed?'Quarrying stone':'Surveying the quarry')+' · '+upgrade.stone+'/'+recipe.stone+' reserved':'Need '+(stone-d.stone)+' stone';
   status={paused:true,reason,action:{label:'Find stone',destination:{kind:'stone'}}};
  }else if(upgrade.watchFinish){
   status={paused:true,reason:'Finishing is ready when you visit',action:showSite(site,'Show site')};
  }else if(!supplied(site,d,wood)){
   const needs=[stone?Math.max(0,stone-d.stone)+' stone':'',timber?Math.max(0,timber-wood)+' timber':''].filter(Boolean);
   status={paused:true,reason:'Need '+needs.join(' and '),action:stone?{label:'Find stone',destination:{kind:'stone'}}:undefined};
  }else if(activeSites.has(key)){
   status={paused:false,reason:stone||timber?'Builders delivering supplies':'Builders finishing the upgrade',action:showSite(site,'Show builders')};
  }else if(elsewhere){
   const otherName=targets.find(t=>townUpgradeKey(t.target)===elsewhere.key)?.name??elsewhere.name;
   status={paused:true,reason:'Builders at '+otherName,action:showSite(elsewhere,'Show builders')};
  }else if(localCrew.some(c=>c.working&&c.blocked)){
   status={paused:true,reason:'Builder route blocked',action:showSite(site,'Show site')};
  }else if(localCrew.length){
   const nextShift=Math.min(...localCrew.map(c=>{
    let next=c.routine;
    for(let step=0;step<4&&next.phase!=='work';step++)next=residentRoutine(d,c.i,Math.ceil(next.next)+1);
    return next.phase==='work'?next.since:Infinity;
   }));
   const offShift=localCrew.every(c=>c.routine.phase!=='work');
   const minutes=Math.ceil((nextShift-at)/60000);
   const reason=!offShift?'Builder taking a break':Number.isFinite(minutes)&&minutes>0?'Builder shift in '+minutes+' min':'Waiting for the next builder shift';
   status={paused:true,reason,action:showSite(site,'Show site')};
  }else {
   status={paused:true,reason:'Waiting for a builder',action:showSite(site,'Show site')};
  }
  return [{target:upgrade.target,name:target.name,status}];
 });
}
