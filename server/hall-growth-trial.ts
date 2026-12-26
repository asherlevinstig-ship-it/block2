import type {SavedProfile} from '../shared/profile';
import {islandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';
import {islandBuildingTypes,placementReason} from '../shared/island-planning';
import {readFocusCards} from '../shared/kingdom-focus-model';
import {readSupplyContracts} from '../shared/kingdom-contracts-model';
import {marketOwnerAction} from '../shared/kingdom-market';

export const hallGrowthTrialId='07d908ab7a0505f06a6b5d0b';
/** Disposable live trial only. Prerequisites are seeded; upgrade supplies and jobs are not. */
export function prepareHallGrowthTrial(profile:SavedProfile,at:number){
 const h={...profile,wood:0,combatLoot:typeof profile.combatLoot==='string'?profile.combatLoot:''},d=islandDevelopment(h);
 if(d.hall.builtAt||d.projects.length)return {profile,added:[]};
 Object.assign(d.hall,{wood:30,builtAt:at,tier:1,upgradedAt:0});
 Object.assign(d.kingdom,{startedAt:at,lastAt:at,homeArrivalAt:at,publicName:'Hall Growth Trial',namedAt:at,reputation:60});
 d.visitorAccess.name='Hall Growth Trial';d.stone=0;d.meals=12;d.vegetables=30;d.survey.found=[];
 d.cottages.forEach((c,i)=>{if(i<3){c.wood=20;c.builtAt=at;delete c.cancelled;}else c.cancelled=true;});
 d.residents.forEach((w,i)=>Object.assign(w,{job:'rest',present:i<3,assignedAt:at,lastAt:at,wageCursor:at,hunger:100,rest:100,happiness:80,arrears:0,workCredit:0,migration:'',migrationAt:0}));
 Object.assign(d.economy,{startedAt:at,nextPayAt:at+300000,treasury:1400});
 Object.assign(d.steward,{enabled:true,initializedAt:at,nextAt:at,focus:'growth',reserve:30,locks:[],cards:readFocusCards(['knowledge-is-wealth','trade-builds-bridges']),events:[],philosophyDevelopment:{nextAt:at+7200000,declined:[],plans:[]}});
 d.steward.contracts=readSupplyContracts({enabled:true,hourlyBudget:60,pricePercent:100,nextAt:at});
 d.steward.enterprise={enabled:true,kind:'natural',startedAt:at,nextAt:at,work:0,status:'',crafted:0,listed:0};
 const preferred=[{x:-9,z:675},{x:3,z:675},{x:15,z:675},{x:-28,z:701},{x:-34,z:710}];
 const grid=Array.from({length:10},(_,i)=>-36+i*8).flatMap(x=>Array.from({length:10},(_,i)=>({x,z:662+i*8})));
 for(const id of ['lumberyard','stoneworks','kitchen','vegetable-patch','airship-dock']){
  const type=islandBuildingTypes.find(t=>t.id===id)!;
  const point=[...preferred,...grid].flatMap(p=>[0,1].map(rotation=>({...p,rotation}))).find(p=>!placementReason(d,id,p.x,p.z,p.rotation));
  if(!point)throw Error('No valid trial prerequisite position for '+id);
  d.projects.push({id:type.id,...point,wood:type.wood,stone:type.stone,placedAt:at,builtAt:at});
 }
 const b=readCombatLoot(h.combatLoot);b.island=d;
 return {profile:{...profile,wood:0,woodcutting:200,health:100,combatLoot:JSON.stringify(b)},added:['Hall Growth Trial prerequisites only; all residents resting; zero timber/stone; no quarry discovery']};
}

export const hallGrowthSupplierId='850e012b3164b906d9b458c8';
/** Finite seller fixture. Normal listing escrow, prices and contracts handle all transfers. */
export function prepareHallGrowthSupplier(profile:SavedProfile,at:number){
 const h={...profile,x:3,z:706,gold:Number(profile.gold)||0,wood:0,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:typeof profile.combatLoot==='string'?profile.combatLoot:''},d=islandDevelopment(h);
 if(d.hall.builtAt||d.projects.length)return {profile,added:[]};
 Object.assign(d.hall,{wood:30,builtAt:at,tier:1,upgradedAt:0});
 Object.assign(d.kingdom,{startedAt:at,lastAt:at,homeArrivalAt:at,publicName:'Hall Trial Quarry',namedAt:at});d.visitorAccess.name='Hall Trial Quarry';
 d.stone=110;d.trade.reserves.stone=30;d.steward.enabled=false;d.steward.initializedAt=at;
 if(d.steward.enterprise)d.steward.enterprise.enabled=false;
 Object.assign(d.economy,{startedAt:at,nextPayAt:at+300000,treasury:0});
 const type=islandBuildingTypes.find(t=>t.id==='airship-dock')!;
 const points=[{x:-28,z:701},...Array.from({length:10},(_,i)=>-36+i*8).flatMap(x=>Array.from({length:10},(_,i)=>({x,z:662+i*8})))];
 const point=points.flatMap(p=>[0,1].map(rotation=>({...p,rotation}))).find(p=>!placementReason(d,type.id,p.x,p.z,p.rotation));if(!point)throw Error('No safe supplier Dock location');
 d.projects.push({id:type.id,...point,wood:type.wood,stone:type.stone,placedAt:at,builtAt:at});
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);
 const listed=marketOwnerAction(h,{action:'post',good:'stone',quantity:64,price:2},at);if(!listed.ok)throw Error(listed.message);
 return {profile:{...profile,wood:0,health:100,combatLoot:h.combatLoot},added:['Finite 110-stone seller fixture: 64 listed through normal escrow at 2 gold; 46 retained; no assigned jobs']};
}
