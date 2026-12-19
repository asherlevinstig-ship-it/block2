import type {IslandDevelopment} from './island-development';
import {enterpriseActive} from './kingdom-enterprise-model';
import {hasIslandBuilding,islandProjectEntrance,projectComplete} from './island-planning';
import {lodgeLeatherLimit,readHuntingLodge} from './hunting-lodge-model';
import {residentPresent} from './kingdom';

const effortInterval=60000;

export function huntingLodgeTarget(d:IslandDevelopment){
 const shop=hasIslandBuilding(d,'tailor')&&d.visitors.shelves.tailor.target>0;
 const exporting=enterpriseActive(d)&&d.steward.enterprise?.leatherExports&&hasIslandBuilding(d,'airship-dock');
 return exporting?lodgeLeatherLimit:shop?6:0;
}

export function huntingLodgeNeedsWorker(d:IslandDevelopment){
 return hasIslandBuilding(d,'hunting-lodge')&&(d.huntingLodge?.leather??0)+2<=huntingLodgeTarget(d);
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
 const target=d.steward.locks.includes(d.residents[i].id)||!d.steward.enabled?lodgeLeatherLimit:huntingLodgeTarget(d);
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
