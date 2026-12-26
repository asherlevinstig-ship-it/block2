import {islandHall,type IslandDevelopment} from './island-development';
import {hallUpgrades} from './island-hall-upgrades';
import {hallFinishingWork,unlockHallCards} from './hall-growth-model';
export const hallConstructionKey='hall-upgrade';
export function hallConstructionSite(d:IslandDevelopment,includeComplete=false){
 const u=d.hall.construction,r=u&&hallUpgrades.find(r=>r.tier===u.tier);
 if(!u||!r||u.completedAt&&!includeComplete)return;
 return {...islandHall,id:hallConstructionKey,key:hallConstructionKey,name:r.name,rotation:0,entrance:islandHall.board,wood:u.wood,stone:u.stone,needWood:r.wood,needStone:r.stone,finishing:u.work/hallFinishingWork,builtAt:u.completedAt,ready:'Town Hall Tier '+r.tier+' ready · New buildings unlocked.'};
}
/** Approved supplies are held at the depot. Each paid builder effort carries a real batch. */
export function advanceHallConstruction(d:IslandDevelopment,at:number,allowance={wood:3,stone:1}){
 const u=d.hall.construction,s=hallConstructionSite(d);
 if(!u||!s||at<u.startedAt)return false;
 if(u.wood<s.needWood||u.stone<s.needStone){const wood=Number.isFinite(allowance.wood)&&allowance.wood>0?Math.max(Math.floor(allowance.wood),30):0,stone=Number.isFinite(allowance.stone)&&allowance.stone>0?Math.max(Math.floor(allowance.stone),u.tier===2?15:18):0;if(!wood&&!stone)return false;u.wood+=Math.min(wood,s.needWood-u.wood);u.stone+=Math.min(stone,s.needStone-u.stone);return true;}
 u.work=Math.min(hallFinishingWork,u.work+(u.tier===2?2:1));
 if(u.work===hallFinishingWork){u.completedAt=at;d.hall.tier=u.tier;d.hall.upgradedAt=at;unlockHallCards(d);d.steward.nextAt=at;}
 return true;
}
