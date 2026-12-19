import {recordHospitality} from '../shared/hospitality-finance';
import {personalSpawn} from '../shared/personal-island';
import {buildIslandProject,islandBuildingTypes,placementReason,planIslandBuilding,projectComplete} from '../shared/island-planning';
import {readCombatLoot} from '../shared/combat-loot';
import {islandDevelopment,islandHall} from '../shared/island-development';
import {capitalTailorRoute,visitorCommerceAction} from '../shared/capital-visitors';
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


/** One-time setup for Test. The shop and stock then use normal commerce. */
export function prepareTestTailor(profile:SavedProfile,at:number){
 const hero={...personalSpawn,wood:Number(profile.wood)||0,combatLoot:typeof profile.combatLoot==='string'?profile.combatLoot:undefined};
 const original=islandDevelopment(hero);
 if(!['bakery','airship-dock'].every(id=>original.projects.some(p=>p.id===id&&projectComplete(p))))return {profile,added:[]};

 const added:string[]=[],recipe=islandBuildingTypes.find(b=>b.id==='tailor')!;
 let project=original.projects.find(p=>p.id==='tailor');
 if(!project){
  const plots=Array.from({length:39},(_,i)=>-38+i*2).flatMap(x=>Array.from({length:43},(_,i)=>({x,z:658+i*2})));
  const bakery=original.projects.find(p=>p.id==='bakery')!;
  plots.sort((a,b)=>Math.hypot(a.x-bakery.x,a.z-bakery.z)-Math.hypot(b.x-bakery.x,b.z-bakery.z));
  for(const point of plots){
   for(const rotation of [0,1,2,3]){
    if(placementReason(original,'tailor',point.x,point.z,rotation))continue;
    const candidate={id:'tailor' as const,...point,rotation,wood:recipe.wood,stone:recipe.stone,builtAt:at,placedAt:at};
    const layout={...original,projects:[...original.projects,candidate]};
    if(![0,1,2].every(id=>capitalTailorRoute(layout,id)))continue;
    const planned=planIslandBuilding(hero,candidate,at);
    if(planned.ok)project=islandDevelopment(hero).projects.find(p=>p.id==='tailor');
    if(project)break;
   }
   if(project)break;
  }
 }
 if(!project)return {profile,added:[]};
 if(!projectComplete(project)){
  const loot=readCombatLoot(hero.combatLoot),d=islandDevelopment(hero);
  const wood=Math.max(0,recipe.wood-project.wood-hero.wood);
  const stone=Math.max(0,recipe.stone-project.stone-d.stone);
  hero.wood+=wood;d.stone+=stone;
  loot.island=d;hero.combatLoot=JSON.stringify(loot);
  const worker={...hero,x:islandHall.board.x,z:islandHall.board.z};
  if(!buildIslandProject(worker,'tailor',at,false,true).ok)return {profile,added:[]};
  Object.assign(hero,worker);
  added.push('Tailor built at '+project.x+', '+project.z);
  if(wood||stone)added.push('Construction supplies: '+wood+' timber and '+stone+' stone');
 }

 const loot=readCombatLoot(hero.combatLoot),d=islandDevelopment(hero),shelf=d.visitors.shelves.tailor;
 const initial=Math.max(0,3-shelf.stock);
 const leather=Math.max(0,2*initial+30-(loot.bag.leather-loot.kept.leather));
 loot.bag.leather+=leather;
 d.steward.enabled=true;
 d.steward.initializedAt||=at;
 d.steward.reinvestShops=true;
 d.steward.nextAt=at;
 shelf.autoTarget=true;
 shelf.target=Math.max(5,shelf.target);
 if(d.visitors.nextWaveAt<at)d.visitors.nextWaveAt=at+60000;
 loot.island=d;hero.combatLoot=JSON.stringify(loot);
 const stocker={...hero,x:islandHall.board.x,z:islandHall.board.z,health:100,rideMode:'off',castAt:0,woodcutTree:''};
 if(initial&&!visitorCommerceAction(stocker,{action:'retail-stock',store:'tailor',quantity:initial},at).ok)return {profile,added:[]};
 if(initial)added.push(initial+' cloaks stocked');
 if(leather)added.push(leather+' cured leather supplied');
 added.push('Make more cloaks enabled');
 return {profile:{...profile,wood:hero.wood,combatLoot:stocker.combatLoot},added};
}


/** Reclassify Mara's already-paid demo shift. This never charges wages again. */
export function correctTestTailorWages(profile:SavedProfile,_at:number){
 const loot=readCombatLoot(typeof profile.combatLoot==='string'?profile.combatLoot:undefined);
 const d=islandDevelopment({combatLoot:typeof profile.combatLoot==='string'?profile.combatLoot:undefined});
 const startedAt=1797698722949,endedAt=1797699022949;
 const book=d.economy.hospitality;
 if(book?.tailorWagesAt&&book.tailorWagesAt<=startedAt)return {profile,added:[]};
 const begin=d.steward.events.find(e=>e.resident==='willow'&&e.at===startedAt&&e.reason==='Refill the empty Tailor shelves with delivered leather.');
 const end=d.steward.events.find(e=>e.resident==='willow'&&e.at===endedAt&&e.reason==='Stock kitchen shelves for visiting customers.');
 const paydays=[1797698872949,1797699172949];
 if(!begin||!end||!paydays.every(at=>d.economy.ledger.some(e=>e.resident==='willow'&&e.kind==='wages'&&e.at===at&&e.amount===3)))return {profile,added:[]};
 for(const at of paydays)recordHospitality(d,at,{tailorWages:1.5});
 d.economy.hospitality!.tailorWagesAt=startedAt;
 loot.island=d;
 return {profile:{...profile,combatLoot:JSON.stringify(loot)},added:['Reclassified 3 paid gold from Mara’s saved Tailor shift']};
}
