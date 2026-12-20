import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {readCombatLoot} from '../shared/combat-loot';
import {islandDevelopment,islandHall} from '../shared/island-development';
import {islandBuildingTypes} from '../shared/island-building-types';
import {hasIslandBuilding,placementReason} from '../shared/island-planning';
import {marketStock} from '../shared/kingdom-market';
import {startResidentEconomy} from '../shared/resident-economy';
import {startResidentProfiles} from '../shared/resident-profiles';
import type {SavedProfile} from '../shared/profile';
import {dataDirectory} from './data-directory';
import {kingdomProfiles,saveProfiles} from './profiles';

const supplierId='d8bc540cf2f4c679c95bf09c';
const migration='release-check-hunting-lodge-20261219';
const lodge=islandBuildingTypes.find(type=>type.id==='hunting-lodge')!;

/** Set up the internal demo supplier only. The world simulation does all hunting and trading. */
export function prepareHuntingLodgeDemo(saved:SavedProfile,at:number){
 const hero={...saved,...islandHall.board,wood:Number(saved.wood)||0,combatLoot:typeof saved.combatLoot==='string'?saved.combatLoot:undefined};
 const d=islandDevelopment(hero),loot=readCombatLoot(hero.combatLoot);
 if(hasIslandBuilding(d,lodge.id)||!hasIslandBuilding(d,'airship-dock')||marketStock(hero,d,'leather')>0)return;
 const points=[{x:-17,z:696},{x:19,z:698},...Array.from({length:19},(_,i)=>-36+i*4).flatMap(x=>Array.from({length:20},(_,i)=>({x,z:662+i*4})))];
 const point=points.flatMap(p=>[0,1,2,3].map(rotation=>({...p,rotation}))).find(p=>!placementReason(d,lodge.id,p.x,p.z,p.rotation));
 if(!point)return;
 d.projects.push({id:lodge.id,...point,wood:lodge.wood,stone:lodge.stone,builtAt:at,placedAt:at});
 const home=d.cottages[0],worker=d.residents[0];
 home.wood=20;
 home.builtAt||=at;
 delete home.cancelled;
 Object.assign(worker,{present:true,hunger:100,rest:100,happiness:80,assignedAt:at,lastAt:at,migration:'',migrationAt:0});
 d.steward.enabled=true;
 d.steward.initializedAt||=at; d.steward.nextAt=at;
 d.steward.enterprise={...(d.steward.enterprise??{kind:'natural',work:0,status:'',crafted:0,listed:0}),
  enabled:true,leatherExports:true,exportBatch:2,startedAt:d.steward.enterprise?.startedAt??at,nextAt:at};
 d.economy.treasury=Math.max(d.economy.treasury,d.steward.reserve+35);
 d.meals=Math.max(d.meals,8);
 d.huntingLodge={hides:0,leather:0,huntedAt:0,curedAt:0,produced:0};
 loot.island=d;
 hero.combatLoot=JSON.stringify(loot);
 startResidentProfiles(hero,at);
 startResidentEconomy(hero,at);
 return {...saved,combatLoot:hero.combatLoot};
}

export async function applyHuntingLodgeDemo(){
 const done=resolve(dataDirectory,migration+'.done.json');
 try{await readFile(done);return;}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
 const supplier=kingdomProfiles().find(([key])=>createHash('sha256').update('kingdom:'+key).digest('hex').slice(0,24)===supplierId);
 if(!supplier)return;
 const at=Date.now(),result=prepareHuntingLodgeDemo(supplier[1],at);
 if(!result){console.log('HUNTING_LODGE_DEMO_SKIPPED');return;}
 await mkdir(dataDirectory,{recursive:true});
 try{await writeFile(resolve(dataDirectory,migration+'.backup.json'),JSON.stringify(supplier),{flag:'wx'});}catch(error){if((error as NodeJS.ErrnoException).code!=='EEXIST')throw error;}
 await saveProfiles([[supplier[0],result]]);
 await writeFile(done,JSON.stringify({at,supplier:supplierId}));
 console.log('HUNTING_LODGE_DEMO_READY',at);
}


/** Enable the four-leather setting only on the established test supplier. */
export async function applyHuntingLodgeBatchDemo(){
 const name='release-check-leather-batches-20261220',done=resolve(dataDirectory,name+'.done.json');
 try{await readFile(done);return;}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
 const supplier=kingdomProfiles().find(([key])=>createHash('sha256').update('kingdom:'+key).digest('hex').slice(0,24)===supplierId);
 if(!supplier)return;
 const hero=supplier[1],loot=readCombatLoot(typeof hero.combatLoot==='string'?hero.combatLoot:undefined),d=loot.island;
 const enterprise=d?.steward.enterprise;
 if(!d||!enterprise?.leatherExports||!hasIslandBuilding(d,'hunting-lodge'))return;
 await mkdir(dataDirectory,{recursive:true});
 if(enterprise.leatherBatch!==4){
  try{await writeFile(resolve(dataDirectory,name+'.backup.json'),JSON.stringify(supplier),{flag:'wx'});}catch(error){if((error as NodeJS.ErrnoException).code!=='EEXIST')throw error;}
  enterprise.leatherBatch=4;
  await saveProfiles([[supplier[0],{...hero,combatLoot:JSON.stringify(loot)}]]);
 }
 await writeFile(done,JSON.stringify({at:Date.now(),supplier:supplierId}));
}
