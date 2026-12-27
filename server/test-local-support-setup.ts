import {snapshotProfile,type SavedProfile} from '../shared/profile';
import {islandDevelopment,islandHall,contributeIslandCottage,cottageBuilt} from '../shared/island-development';
import {planIslandBuilding,buildIslandProject,placementReason,hasIslandBuilding} from '../shared/island-planning';
/** Only test infrastructure: normal placement and material contribution. No jobs or people granted. */
export function prepareLocalSupportSites(profile:SavedProfile,at:number){
 const h={...snapshotProfile(profile),combatLoot:String(profile.combatLoot??''),wood:Number(profile.wood)||0,x:8,z:704,health:Number(profile.health)||100,rideMode:'off',castAt:0,woodcutTree:''};const added:string[]=[];
 const sites=Array.from({length:31},(_,i)=>-42+i*3).flatMap(x=>Array.from({length:29},(_,i)=>({x,z:658+i*3}))).flatMap(p=>[0,1,2,3].map(rotation=>({...p,rotation})));
 for(const id of ['guard-post','blacksmith','cottage:brook','cottage:cedar']){
  const home=id.split(':')[1],index=home==='cedar'?4:3;let d=islandDevelopment(h);if(id.startsWith('cottage:')?cottageBuilt(d.cottages[index]):hasIslandBuilding(d,id))continue;
  const old=id.startsWith('cottage:')?d.cottages[index]:d.projects.find(p=>p.id===id);
  if(!old||!('wood' in old)||!old.wood){const near=id==='guard-post'?{x:28,z:692}:id==='blacksmith'?{x:30,z:724}:{x:-30,z:742};const ordered=[...sites].sort((a,b)=>Math.hypot(a.x-near.x,a.z-near.z)-Math.hypot(b.x-near.x,b.z-near.z));const site=ordered.find(p=>!placementReason(d,id,p.x,p.z,p.rotation));if(!site)throw Error('No valid site for '+id);const r=planIslandBuilding(h,{id,...site},at);if(!r.ok)throw Error(r.message);}
  const result=id.startsWith('cottage:')?contributeIslandCottage(h,home as 'brook',at,false,true):buildIslandProject(h,id,at,false,true);if(!result.ok)throw Error(result.message);d=islandDevelopment(h);if(id.startsWith('cottage:')?!cottageBuilt(d.cottages[index]):!hasIslandBuilding(d,id))throw Error('Insufficient existing materials for '+id);added.push(id+' funded from existing timber and stone.');
 }
 return {profile:{...profile,wood:h.wood,combatLoot:h.combatLoot},added};
}
