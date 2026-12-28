import {snapshotProfile,type SavedProfile} from '../shared/profile';
import {islandDevelopment,islandHall} from '../shared/island-development';
import {defenceStores,defencePost} from '../shared/kingdom-defence';
import {inGuardPatrol,guardPatrolRange} from '../shared/kingdom-guards-model';
import {placementReason,islandProjectEntrance} from '../shared/island-planning';
import {buildingLayoutAction,layoutToken} from '../shared/building-layout';
import {residentPath} from '../shared/resident-jobs';
/** Bounded live test layout correction, using the ordinary relocation validator. */
export function prepareDefenceCoverage(profile:SavedProfile,at:number){
 const h={...snapshotProfile(profile),combatLoot:String(profile.combatLoot??''),x:islandHall.board.x,z:islandHall.board.z,health:100,rideMode:'off',castAt:0,woodcutTree:''},d=islandDevelopment(h),stores=defenceStores(d).filter(s=>['hall','lumberyard','stoneworks','warehouse'].includes(s.id)),post=defencePost(d);
 if(!post||stores.every(s=>s.covered))return {profile,changed:false};
 const sites=Array.from({length:31},(_,i)=>-42+i*3).flatMap(x=>Array.from({length:27},(_,i)=>({x,z:660+i*3}))).flatMap(p=>[0,1,2,3].map(rotation=>({...p,rotation}))).sort((a,b)=>Math.hypot(a.x-8,a.z-690)-Math.hypot(b.x-8,b.z-690));
 for(const site of sites){const door=islandProjectEntrance(site);if(stores.some(s=>!inGuardPatrol(door,s,guardPatrolRange(d)))||placementReason(d,'guard-post',site.x,site.z,site.rotation,true))continue;
  const candidate={...h},r=buildingLayoutAction(candidate,{action:'relocate',id:'guard-post',...site,expected:layoutToken(d,'guard-post')},at);if(!r.ok)continue;const next=islandDevelopment(candidate),start=defencePost(next)!;if(stores.some(s=>{const route=residentPath(next,start,s);return !route.length||Math.hypot(route.at(-1)!.x-s.x,route.at(-1)!.z-s.z)>2;}))continue;
  return {profile:{...profile,combatLoot:candidate.combatLoot} as SavedProfile,changed:true,site};
 }
 throw Error('No legal Guard Post relocation covers all resource stores.');
}
