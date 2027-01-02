import {automaticStewardPlacement} from './steward-siting-model';
import {recordRaidBuildingWork} from './raid-recovery-model';
import {mealCapacity} from './island-food';
import {kingdomPopulation} from './kingdom-population';
import {visitorDemand} from './capital-visitors';
import {cardWorkFocus,directionFromCards,directionDetails} from './kingdom-direction';
import {hallBuilt,cottageBuilt,cottageUnlocked,islandCottageSites,islandCottages,type IslandDevelopment} from './island-development';
import {hasIslandBuilding,islandBuildingTypes} from './island-planning';
import {builderSites,builderSite} from './resident-building';
import {citizenHouseComplete} from './citizen-housing-model';
import {homeOccupants} from './citizen-residence';
import {residentName} from './resident-migration-model';
import {kingdomCashPosition} from './kingdom-finance';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {stewardBuildSuggestion} from './steward-build-suggestion';

/** Observe saved work only. This never places, funds or completes a building. */
export function advanceDirectionProject(h:{wood?:number},d:IslandDevelopment,at:number){
 const direction=directionFromCards(d.steward.cards);
 if(d.steward.cards?.some(Boolean))d.steward.focus=cardWorkFocus(d.steward.cards);
 if(d.steward.direction!==direction){if(!direction&&!d.steward.cards?.some(Boolean))d.steward.focus='balanced';d.steward.direction=direction;}
 if(!direction){if(d.steward.directionProject){delete d.steward.directionProject;return true;}return false;}
 if(!hallBuilt(d))return false;
 let p=d.steward.directionProject,changed=false;
 if(!p||p.direction!==direction){
  let target=direction==='military'?'guard-post':direction==='trade'?'airship-dock':direction==='industry'&&d.resources&&d.resources.stone>d.resources.timber?'stoneworks':'lumberyard';
  if(direction==='village'){
   const vacantHome=d.population.housing?.homes.find(h=>citizenHouseComplete(h)&&homeOccupants(d,h.id)===0);
   const vacant=d.cottages.findIndex(c=>cottageBuilt(c)&&homeOccupants(d,c.id)===0);
   const planned=stewardBuildSuggestion(h,d,at),unbuilt=d.cottages.findIndex((c,i)=>cottageUnlocked(d,i)&&!c.cancelled&&!cottageBuilt(c));
   target=vacantHome?vacantHome.id:vacant>=0?'cottage:'+d.cottages[vacant].id:planned?.id.startsWith('cottage:')||planned?.id==='home:new'?planned.id:unbuilt>=0?'cottage:'+d.cottages[unbuilt].id:'home:new';
  }
  p=d.steward.directionProject={direction,target,startedAt:at,readyAt:0,completedAt:0,amount:0,sales:d.visitors.sales,workers:[]};changed=true;
 }
 if(p.completedAt||at<p.startedAt)return changed;
 if(p.target==='home:new'){
  const home=d.population.housing?.homes.find(c=>c.placedAt>=p!.startedAt);
  if(home){p.target=home.id;changed=true;}
 }
 if(direction==='trade'&&p.target==='airship-dock'&&hasIslandBuilding(d,'airship-dock')&&!hasIslandBuilding(d,'granary')&&d.hall.tier>=2&&mealCapacity(d)<=kingdomPopulation(d).foodPerBreak*2&&!['tailor','potions','blacksmith','bakery'].some(id=>hasIslandBuilding(d,id))){
  p.target='granary';p.readyAt=0;changed=true;
 }
 const ready=directionProjectReady(d,p.target);
 if(ready&&!p.readyAt){p.readyAt=at;p.sales=d.visitors.sales;changed=true;}
 if(!ready||!p.readyAt)return changed;
 if(direction==='trade'){
  const amount=Math.max(p.amount,d.visitors.sales-p.sales);
  if(amount!==p.amount){p.amount=amount;changed=true;}
 }else if(direction==='village'){
  const amount=homeOccupants(d,p.target.replace('cottage:',''));
  if(amount!==p.amount){p.amount=amount;changed=true;}
 }
 if(direction==='military'){
  const guards=d.residents.flatMap((w,i)=>w.present&&cottageBuilt(d.cottages[i])&&w.migration!=='departing'&&w.job==='guard'&&w.guard&&w.guard.health>0?[residentName(d,i,islandCottages[i].resident)]:[]);
  if(p.amount!==guards.length){p.amount=guards.length;changed=true;}
  if(p.workers.join('|')!==guards.join('|')){p.workers=guards;changed=true;}
 }
 if(p.amount>=directionProjectGoal(direction)){p.completedAt=at;changed=true;}
 return changed;
}
export const directionProjectGoal=(direction:string)=>direction==='military'?2:direction==='industry'?12:direction==='trade'?3:1;
export function directionProjectReady(d:IslandDevelopment,target:string){
 if(target.startsWith('cottage:'))return !!d.cottages.find(c=>c.id===target.slice(8)&&cottageBuilt(c));
 if(target.startsWith('home:'))return !!d.population.housing?.homes.some(c=>c.id===target&&citizenHouseComplete(c));
 return hasIslandBuilding(d,target);
}
/** Called after a paid worker successfully extracts actual material. */
export function recordDirectionProduction(d:IslandDevelopment,job:string,amount:number,name:string,at:number){
 const p=d.steward.directionProject;
 if(!p||p.direction!==directionFromCards(d.steward.cards)||p.direction!=='industry'||p.completedAt||!p.readyAt||at<p.readyAt||!directionProjectReady(d,p.target)||job!==(p.target==='stoneworks'?'stone':'wood')||!Number.isFinite(amount)||amount<=0)return;
 p.amount=Math.min(1e12,p.amount+amount);
 p.workers=[...p.workers.filter(w=>w!==name),name].slice(-6);
 if(p.amount>=12)p.completedAt=at;
}
/** Keep credit on the authoritative work clock, independent of client polling. */
export function recordDirectionWorker(d:IslandDevelopment,job:string,target:string,name:string,at:number){
 recordRaidBuildingWork(d,job,target,at);
 const p=d.steward.directionProject;
 if(!p||p.direction!==directionFromCards(d.steward.cards)||p.completedAt||at<p.startedAt)return;
 if(job==='build'&&(target===p.target||'cottage:'+target===p.target)||job==='shopkeeper'&&p.direction==='trade'&&p.readyAt){
  p.workers=[...p.workers.filter(w=>w!==name),name].slice(-6);
 }
}
export function directionProjectWork(d:IslandDevelopment){
 const p=d.steward.directionProject;
 if(!p||p.direction!==directionFromCards(d.steward.cards)||p.completedAt||!p.readyAt||!directionProjectReady(d,p.target))return;
 return p.direction==='industry'?(p.target==='stoneworks'?'stone':'wood'):p.direction==='trade'?'shopkeeper':undefined;
}
export function directionProjectView(h:{wood?:number},d:IslandDevelopment,at:number){
 const p=d.steward.directionProject;
 if(!p||p.direction!==directionFromCards(d.steward.cards))return;
 const direction=directionDetails(p.direction)!,goal=directionProjectGoal(p.direction),site=builderSites(d).find(s=>s.key===p.target),ready=directionProjectReady(d,p.target);
 const name=p.target.startsWith('cottage:')?islandCottageSites(d)[d.cottages.findIndex(c=>c.id===p.target.slice(8))]?.name??'Cottage':p.target.startsWith('home:')?'Neighbourhood Cottage':islandBuildingTypes.find(t=>t.id===p.target)?.name??p.target;
 const workers=directionProjectWorkers(h,d,p.target,ready);
 const cash=kingdomCashPosition(d),food=kingdomFoodPlan(d),supplies=site?[Math.max(0,site.needWood-site.wood-(h.wood??0)),Math.max(0,site.needStone-site.stone-d.stone)]:[];
 const title=p.direction==='military'?'Prepare our guard watch':p.direction==='trade'?'Welcome 3 customers':p.direction==='village'?'Welcome new neighbours':'First workshop delivery';
 const outcome=p.direction==='military'?p.amount+' equipped guards recruited':p.direction==='trade'?p.amount+' customers served':p.direction==='village'?p.amount+' neighbours living in '+name:p.amount+' '+(p.target==='stoneworks'?'stone':'timber')+' gathered';
 const blocked=!d.steward.enabled?'Steward paused':cash.arrears||cash.available<Math.max(2,cash.payroll)?'Waiting for funded wages':d.meals+d.bread*2<food.meals?'Restoring meals first':undefined;
 const detail=p.completedAt?outcome:blocked??(!ready?!site?automaticStewardPlacement(d)?d.steward.siting?.blocked?.id===p.target?'No safe site · Clear some land or place it yourself':'Steward choosing a safe site':'Choose where '+name+' goes':supplies.some(Boolean)?'Gathering '+[supplies[0]?supplies[0]+' timber':'',supplies[1]?supplies[1]+' stone':''].filter(Boolean).join(' + '):'Builders delivering materials':p.direction==='trade'?visitorDemand(d,at).reason||'Residents stock shops; visitors choose what to buy':p.direction==='village'?'Waiting for a household to arrive and settle':p.direction==='military'?!hasIslandBuilding(d,'blacksmith')?automaticStewardPlacement(d)?'Steward arranging a Blacksmith site':'Choose a Blacksmith site to make guard equipment':d.survey.iron<3?'Waiting for iron for guard equipment':'The Steward recruits idle adults; two residents keep everyday jobs.':'Residents gathering '+(p.target==='stoneworks'?'stone':'timber'));
 const benefit=p.direction==='military'?'Equipped guards patrol near the Guard Post.':p.direction==='trade'?'Shops earn gold from visiting customers.':p.direction==='village'?'New neighbours can live and work here.':'Local materials supply your next buildings.';
 const prerequisite=p.direction==='military'&&ready&&!p.completedAt&&!hasIslandBuilding(d,'blacksmith')&&!d.projects.some(b=>b.id==='blacksmith');
 return {actionTarget:prerequisite?'blacksmith':p.target,actionName:prerequisite?'Blacksmith':name,benefit,title,direction:direction.name,target:p.target,name,detail,completed:!!p.completedAt,place:prerequisite||!ready&&!site,workers:[...new Set(p.completedAt?p.workers:workers)].slice(0,4),value:p.completedAt?1:!ready?site?(site.wood+site.stone)/(site.needWood+site.needStone)*.6:0:.6+Math.min(1,p.amount/goal)*.4,progress:!ready?site?(site.wood+site.stone)+' / '+(site.needWood+site.needStone)+' materials delivered':automaticStewardPlacement(d)?'Steward choosing a site':'Choose a building site':Math.min(p.amount,goal)+' / '+goal+(p.direction==='military'?' equipped guards':p.direction==='trade'?' customers':p.direction==='village'?' neighbour settled':' materials gathered')};
}

function directionProjectWorkers(h:{wood?:number},d:IslandDevelopment,target:string,ready:boolean){
 const project=d.steward.directionProject,job=ready?project?.direction==='industry'?(target==='stoneworks'?'stone':'wood'):project?.direction==='trade'?'shopkeeper':project?.direction==='military'?'guard':undefined:'build';
 const workers=d.residents.flatMap((w,i)=>w.present&&w.migration!=='arriving'&&w.migration!=='departing'&&w.job===job&&(ready||builderSite(d,i,h.wood)?.key===target)?[residentName(d,i,islandCottages[i].resident)]:[]);
 for(const c of d.population.citizens??[])if(c.work?.task?.job===job&&(ready||c.work?.task?.target===target))workers.push(c.name);
 return [...new Set(workers)].slice(0,4);
}
