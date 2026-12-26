import {availableKitTimber} from './kit-impact';
import {townUpgradeRecipe} from './town-upgrades-model';
import {hallPreparationCost} from './hall-preparation';
import type {IslandDevelopment} from './island-development';
import {islandProjectEntrance,projectComplete} from './island-planning';
import {islandHall} from './island-development';
import {builderSites,builderSite} from './resident-building';
/** Reservation on the existing stock, not a second inventory or a material grant. */
export function constructionSupplyReserve(d:IslandDevelopment){
 if(!d.steward.enabled)return {wood:0,stone:0};
 const sites=builderSites(d).filter(s=>s.key!=='hall-upgrade'),preparation=hallPreparationCost(d);
 const queued=d.steward.foodworksDemoAt?(['mill','bakery'] as const).filter(id=>!d.townUpgrades?.some(u=>u.target===id)).map(id=>townUpgradeRecipe(id==='mill'?'grain-house':'bakehouse')!):[];
 return {
  wood:Math.max(preparation?.wood??0,Math.min(80,sites.reduce((n,s)=>n+Math.max(0,s.needWood-s.wood),0)))+queued.reduce((n,r)=>n+r.wood,0),
  stone:Math.max(preparation?.stone??0,Math.min(40,sites.reduce((n,s)=>n+Math.max(0,s.needStone-s.stone),0)))+queued.reduce((n,r)=>n+r.stone,0)
 };
}
export function constructionSupplyHandoff(d:IslandDevelopment,i:number,wood:number,nextJob:string){const w=d.residents[i],sites=builderSites(d);if(nextJob==='build'&&['wood','stone'].includes(w.job))return sites.some(s=>wood+availableKitTimber(d,s.key)>=s.needWood-s.wood&&d.stone>=s.needStone-s.stone);if(w.job!=='build'||!['wood','stone'].includes(nextJob))return false;const s=builderSite(d,i,wood);if(!s)return false;const needWood=Math.max(0,s.needWood-s.wood),needStone=Math.max(0,s.needStone-s.stone),stalled=!(needWood>0&&wood>0)&&!(needStone>0&&d.stone>0);return stalled&&(nextJob==='wood'?needWood>0:needStone>0);}

export function timberStorage(d:IslandDevelopment){const p=d.projects.find(p=>p.id==='warehouse'&&projectComplete(p))??d.projects.find(p=>p.id==='lumberyard'&&projectComplete(p));return p?{...islandProjectEntrance(p),name:p.id==='warehouse'?'Warehouse':'Lumberyard',id:p.id}:{...islandHall.board,name:'Town Hall',id:'hall'};}
