import {townUpgradeActiveAt,townUpgradeComplete} from './town-upgrades-model';
import {recordHospitality} from './hospitality-finance';
import {shopReplenishment} from './shop-replenishment';
import type {IslandDevelopment} from './island-development';
import {hasIslandBuilding,islandProjectEntrance} from './island-planning';
import {kingdomPopulation} from './kingdom-population';
import {mealCapacity} from './island-food';
import {farmhouseReady} from './farmhouse';
import {discoveredDeposit} from './island-deposits';
export type BreadJob='miller'|'baker';
export const breadworksCapacity=(d:IslandDevelopment,good:'flour'|'bread')=>(good==='flour'?64:32)*(hasIslandBuilding(d,'granary')?2:1)+(townUpgradeComplete(d,good==='flour'?'mill':'bakery')&&hasIslandBuilding(d,good==='flour'?'mill':'bakery')?(good==='flour'?32:16):0);
export const breadReserve=(d:IslandDevelopment)=>hasIslandBuilding(d,'bakery')?Math.min(32,Math.max(8,kingdomPopulation(d).foodPerBreak*2)):0;
export const flourReserve=(d:IslandDevelopment)=>hasIslandBuilding(d,'bakery')?8:0;
/** Hold one milling batch when the Steward has a local harvest to replenish it. */
export function millGrainReserve(d:IslandDevelopment){
 return d.steward.enabled&&(farmhouseReady(d)||discoveredDeposit(d,'farmer')?.special)?2:0;
}
export const millableGrain=(d:IslandDevelopment)=>Math.max(0,d.survey.grain-millGrainReserve(d));
export function breadWorkPoint(d:IslandDevelopment,job:BreadJob){const id=job==='miller'?'mill':'bakery',p=d.projects.find(p=>p.id===id&&hasIslandBuilding(d,id));return p?{...islandProjectEntrance(p),id}:undefined;}
const canBake=(d:IslandDevelopment)=>d.flour>=2&&d.bread<=breadworksCapacity(d,'bread')-4;
export function breadWorkPossible(d:IslandDevelopment,job:BreadJob,at=Date.now()){
 if(!breadWorkPoint(d,job))return false;
 return job==='miller'?millableGrain(d)>=2&&d.flour<=breadworksCapacity(d,'flour')-2:bakeryRestockAmount(d,at)>0||canBake(d);
}

function bakeryRestockAmount(d:IslandDevelopment,at:number){
 if(!hasIslandBuilding(d,'bakery')||at<d.visitors.shelves.bakery.targetSetAt)return 0;
 const plan=shopReplenishment(d,'bakery',at);
 return plan.automatic?Math.min(plan.missing,Math.max(0,d.bread-breadReserve(d))):0;
}

/** Shelves hold real loaves transferred during paid work, never from rendering. */
export function restockBakery(d:IslandDevelopment,at:number){
 const qty=bakeryRestockAmount(d,at);
 if(!qty)return 0;
 const shelf=d.visitors.shelves.bakery;
 d.bread-=qty;shelf.stock+=qty;shelf.stockedAt=at;
 return qty;
}
export function bakeryProductionGoal(d:IslandDevelopment,at:number){return Math.min(breadworksCapacity(d,'bread'),breadReserve(d)+(hasIslandBuilding(d,'bakery')&&shopReplenishment(d,'bakery',at).automatic?shopReplenishment(d,'bakery',at).missing:0));}
export function bakeryWorkNeeded(d:IslandDevelopment,at:number){return bakeryRestockAmount(d,at)>0||d.bread<bakeryProductionGoal(d,at);}

/** Request enough flour for the next local/shelf batch without filling storage by default. */
export function bakeryFlourTarget(d:IslandDevelopment,at:number){return Math.min(flourReserve(d),Math.max(2,Math.ceil(Math.max(0,bakeryProductionGoal(d,at)-d.bread)/4)*2));}
export function millingWorkNeeded(d:IslandDevelopment,at:number){return bakeryWorkNeeded(d,at)&&d.flour<bakeryFlourTarget(d,at);}
export function bakeryGrainReserve(d:IslandDevelopment,at:number){
 return d.steward.enabled&&hasIslandBuilding(d,'mill')&&d.bread<bakeryProductionGoal(d,at)
  ?Math.max(0,Math.ceil((bakeryFlourTarget(d,at)-d.flour)/2)*2):0;
}

/** Existing surplus can be stocked in one work effort, even when baking is blocked. */
export function advanceBreadWork(d:IslandDevelopment,job:BreadJob,at:number){
 if(job==='baker'&&restockBakery(d,at)>0)return true;
 if(!breadWorkPossible(d,job,at))return false;
 const b=d.breadworks??={millWork:0,bakeWork:0,millAt:0,bakeAt:0,flourAt:0,breadAt:0,milled:0,baked:0};
 if(job==='miller'){
  b.millAt=at;
  if(b.millWork===0){b.millWork=1;return true;}
  const batches=townUpgradeComplete(d,'mill')&&millableGrain(d)>=4&&d.flour<=breadworksCapacity(d,'flour')-4?2:1;d.survey.grain-=2*batches;d.flour+=2*batches;b.millWork=0;b.flourAt=at;b.milled=Math.min(1000000000,b.milled+batches);
  if(batches>1&&townUpgradeActiveAt(d,'mill',at))recordHospitality(d,at,{millExtraFlour:2*(batches-1)});
 }else{
  b.bakeAt=at;
  if(b.bakeWork===0){b.bakeWork=1;return true;}
  const batches=townUpgradeComplete(d,'bakery')&&d.flour>=4&&d.bread<=breadworksCapacity(d,'bread')-8?2:1;d.flour-=2*batches;recordHospitality(d,at,{flour:2*batches,...(batches>1&&townUpgradeActiveAt(d,'bakery',at)?{bakeryExtraLoaves:4*(batches-1)}:{})});d.bread+=4*batches;b.bakeWork=0;b.breadAt=at;b.baked=Math.min(1000000000,b.baked+batches);
  restockBakery(d,at);
 }
 return true;
}
/** Loaves become two meal portions only when a real shared meal is needed, within pantry capacity. */
export function supplyBreadMeals(d:IslandDevelopment,needed:number){if(!Number.isFinite(needed)||needed<=d.meals||!d.bread)return 0;const loaves=Math.min(d.bread,Math.ceil((needed-d.meals)/2),Math.max(0,Math.floor((mealCapacity(d)-d.meals)/2)));if(loaves>0){d.bread-=loaves;d.meals+=loaves*2;}return loaves;}
export function breadWorkStatus(d:IslandDevelopment,job:BreadJob,at=Date.now()){if(!breadWorkPoint(d,job))return 'Waiting · Build a '+(job==='miller'?'Mill':'Bakery');if(job==='miller')return millableGrain(d)<2?(millGrainReserve(d)&&d.survey.grain>=2?'Waiting · Keeping 2 grain for the next harvest':'Waiting · Needs 2 grain'):d.flour>breadworksCapacity(d,'flour')-2?'Waiting · Flour store full':'Milling · '+(d.breadworks?.millWork??0)+'/2 efforts · 2 grain → 2 flour';if(bakeryRestockAmount(d,at)>0)return 'Restocking shelves from surplus bread';return d.flour<2?'Waiting · Needs 2 flour':d.bread>breadworksCapacity(d,'bread')-4?'Waiting · Bread store full':'Baking · '+(d.breadworks?.bakeWork??0)+'/2 efforts · 2 flour → 4 loaves';}
