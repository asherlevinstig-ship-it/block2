import {personalSpawn} from '../shared/personal-island';
import {placementReason,planIslandBuilding} from '../shared/island-planning';
import {readCombatLoot} from '../shared/combat-loot';
import {islandDevelopment} from '../shared/island-development';
import type {SavedProfile} from '../shared/profile';
import {townUpgradeRecipe} from '../shared/town-upgrades-model';
import {advanceTownUpgrade,commissionTownUpgrade} from '../shared/town-upgrades';

export const testTownhouseIsland='218c61e66f18a5b0788f24f6';

export function startTestTownhouse(id:string,owner:{wood:number;combatLoot?:string;health:number;rideMode:string},at:number){
 if(id!==testTownhouseIsland||owner.rideMode!=='off'||owner.health<=0)return {ok:false,message:'Visit your Steward on foot on Test.'};
 const d=islandDevelopment(owner);
 if(!d.steward.enabled)return {ok:false,message:'Enable your Steward before starting the upgrade.'};
 const existing=d.townUpgrades?.find(u=>u.target==='willow');
 if(existing&&!existing.completedAt)return {ok:true,message:'Builders already have the Willow Cottage project.'};
 const result=commissionTownUpgrade(d,'willow',at);
 if(!result.ok)return result;
 d.townUpgrades!.find(u=>u.target==='willow')!.stewardReason='housing';
 // Keep the existing Meadow project supplied as well as the new Willow project.
 owner.wood=Math.max(owner.wood,65);
 d.stone=Math.max(d.stone,40);
 d.steward.nextAt=at;
 const loot=readCombatLoot(owner.combatLoot);
 loot.island=d;
 owner.combatLoot=JSON.stringify(loot);
 return {ok:true,message:'Willow Cottage upgrade started.'};
}

export function supplyTestMeadow(profile:SavedProfile,at:number){
 return supplyCottage(profile,at,'meadow',6);
}

export function supplyTestWillow(profile:SavedProfile,at:number){
 return supplyCottage(profile,at,'willow',16);
}

function supplyCottage(profile:SavedProfile,at:number,target:'meadow'|'willow',limit:number){
 const combatLoot=typeof profile.combatLoot==='string'?profile.combatLoot:undefined;
 const d=islandDevelopment({combatLoot}),cottage=d.townUpgrades?.find(u=>u.target===target);
 const recipe=townUpgradeRecipe(cottage?.kind);
 if(!cottage||!recipe||cottage.completedAt||cottage.stone>=recipe.stone)return {profile,added:[]};
 const stone=Math.min(limit,recipe.stone-cottage.stone);
 d.stone+=stone;
 // Deliver this supply directly to the cottage so another project cannot claim it.
 const hero={wood:Number(profile.wood)||0};
 if(!advanceTownUpgrade(hero,d,'town:'+target,at,{wood:0,stone}))return {profile,added:[]};
 if(target==='willow')cottage.watchFinish=true;
 d.steward.nextAt=at;
 const loot=readCombatLoot(combatLoot);
 loot.island=d;
 return {profile:{...profile,combatLoot:JSON.stringify(loot)},added:['town:'+target+' +'+stone+' stone']};
}

export function prepareTestCookhouse(profile:SavedProfile,at:number){
 const combatLoot=typeof profile.combatLoot==='string'?profile.combatLoot:undefined;
 const d=islandDevelopment({combatLoot});
 if(d.stone!==0||!d.townUpgrades?.some(u=>u.target==='willow'))return {profile,added:[]};
 const result=commissionTownUpgrade(d,'kitchen',at);
 if(!result.ok)return {profile,added:[]};
 d.steward.nextAt=at;
 const loot=readCombatLoot(combatLoot);
 loot.island=d;
 return {profile:{...profile,combatLoot:JSON.stringify(loot)},added:['town:kitchen · 0 stone at commissioning']};
}

/** Give the zero-flour rehearsal a real grain source, built and staffed by normal workers. */
export function prepareTestGrainRecovery(profile:SavedProfile,at:number){
 const combatLoot=typeof profile.combatLoot==='string'?profile.combatLoot:undefined;
 const d=islandDevelopment({combatLoot});
 if(d.flour!==0||d.survey.grain!==0||d.projects.some(p=>p.id==='farmhouse'))return {profile,added:[]};
 const hero={...personalSpawn,combatLoot};
 const points=[{x:22,z:675},{x:-24,z:674}];
 for(let x=-34;x<=34;x+=6)for(let z=670;z<=730;z+=6)points.push({x,z});
 for(const p of points)for(const rotation of [0,1]){
  if(placementReason(d,'farmhouse',p.x,p.z,rotation))continue;
  const planned=planIslandBuilding(hero,{id:'farmhouse',...p,rotation},at);
  if(planned.ok)return {profile:{...profile,combatLoot:hero.combatLoot},added:['farmhouse blueprint · 0 grain and 0 flour']};
 }
 return {profile,added:[]};
}
