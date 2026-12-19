import type {IslandDevelopment} from './island-development';
import {enterpriseActive} from './kingdom-enterprise-model';
import {hasIslandBuilding,islandProjectEntrance,projectComplete} from './island-planning';
import {lodgeLeatherLimit,readHuntingLodge} from './hunting-lodge-model';
import {residentPresent} from './kingdom';

const effortInterval=60000;

const demandLifetime=90000;

export function lodgeExportsEnabled(d:IslandDevelopment){
 return enterpriseActive(d)&&!!d.steward.enterprise?.leatherExports&&hasIslandBuilding(d,'airship-dock');
}

export function synchronizeLodgeDemand(d:IslandDevelopment,quantity:number,at:number){
 if(!hasIslandBuilding(d,'hunting-lodge'))return false;
 const stock=d.huntingLodge??=readHuntingLodge({})!,previous=stock.demand;
 const funded=lodgeExportsEnabled(d)?quantity:0;
 if(previous?.quantity===funded&&(!funded||at-previous.seenAt<60000))return false;
 stock.demand={quantity:funded,at:previous?.quantity===funded?previous.at:at,seenAt:at};
 return true;
}

export function huntingLodgePlan(d:IslandDevelopment,at:number){
 const shop=hasIslandBuilding(d,'tailor')&&d.visitors.shelves.tailor.target>0;
 const demand=d.huntingLodge?.demand;
 const exporting=lodgeExportsEnabled(d);
 const orders=exporting&&demand&&demand.at<=at&&at-demand.seenAt<demandLifetime?demand.quantity:0;
 const localTarget=shop?6:0;
 const exportTarget=orders?Math.ceil(orders/2)*2:0;
 const reserve=hasIslandBuilding(d,'tailor')?4:0;
 const target=Math.min(lodgeLeatherLimit,Math.max(localTarget,exportTarget?reserve+exportTarget:0));
 const stocked=d.huntingLodge?.leather??0;
 const work=hasIslandBuilding(d,'hunting-lodge')&&stocked+2<=target;
 const message=!d.steward.enabled?'Steward paused.':
  work&&stocked<localTarget?'I’m keeping leather ready for our Tailor.':
  work&&orders?'I’m sending a Hunter out for funded leather orders.':
  orders?'We have leather ready for the next collection.':
  stocked?'I’ll free the Hunter while we have enough leather on hand.':
  'I’m waiting for a funded leather order.';
 return {orders,target,work,message};
}

export function huntingLodgeNeedsWorker(d:IslandDevelopment,at:number){
 return huntingLodgePlan(d,at).work;
}

export function huntingLodgePoint(d:IslandDevelopment){
 const lodge=d.projects.find(p=>p.id==='hunting-lodge'&&projectComplete(p));
 if(!lodge)return;
 const door=islandProjectEntrance(lodge),angle=lodge.rotation*Math.PI/2;
 const side=(d.huntingLodge?.hides??0)>=2?1.15:-1.15;
 return {id:lodge.id,x:door.x+Math.cos(angle)*side,z:door.z+Math.sin(angle)*side};
}

export function advanceHuntingLodge(d:IslandDevelopment,i:number,at:number){
 if(!residentPresent(d,i)||d.residents[i].job!=='hunter'||
    d.residents.findIndex((worker,index)=>worker.job==='hunter'&&residentPresent(d,index))!==i||
    !hasIslandBuilding(d,'hunting-lodge'))return false;
 // Explicit assignments still work when the Steward is paused, within the same storage cap.
 const target=d.steward.locks.includes(d.residents[i].id)||!d.steward.enabled?lodgeLeatherLimit:huntingLodgePlan(d,at).target;
 if((d.huntingLodge?.leather??0)+2>target)return false;
 const stock=d.huntingLodge??=readHuntingLodge({})!;
 if(at-Math.max(stock.huntedAt,stock.curedAt)<effortInterval)return false;
 stock.worker=d.residents[i].id;
 if(stock.hides<2){
  stock.hides++;
  stock.huntedAt=at;
 }else{
  stock.hides-=2;
  stock.leather+=2;
  stock.produced=Math.min(Number.MAX_SAFE_INTEGER,stock.produced+2);
  stock.curedAt=at;
 }
 return true;
}

export function huntingLodgeStatus(d:IslandDevelopment){
 if(!hasIslandBuilding(d,'hunting-lodge'))return 'Waiting for the Hunting Lodge';
 const stock=d.huntingLodge,hides=stock?.hides??0,leather=stock?.leather??0;
 return (hides>=2?'Curing hides':'Hunting for hides')+' · '+hides+'/2 hides · '+leather+' cured leather';
}
