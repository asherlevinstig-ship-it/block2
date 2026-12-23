import {residentPath} from './resident-navigation';
import type {IslandDevelopment} from './island-development';
import {publicCraftSpeciality} from './kingdom-craft-specialities';
import {craftInfo,craftSpecialityIds,type CraftSpecialityId} from './kingdom-craft-specialities-model';
import {islandProjectEntrance,projectComplete} from './island-planning';
export const districtCost={gold:20,wood:8,stone:4};
export function districtAnchor(d:IslandDevelopment,id:CraftSpecialityId){const p=d.projects.find(p=>p.id===craftInfo[id].building&&projectComplete(p));return p?p.id+':'+p.x+':'+p.z+':'+p.rotation:undefined;}
/** One paid display per kingdom, after actual recognition and regular service. */
export function specialityDistrictCandidate(d:IslandDevelopment,at:number,clear:(x:number,z:number,rotation:number)=>boolean){
 if(d.decor.some(p=>p.district)||d.steward.publicWorks?.done.some(k=>k.startsWith('district:')))return;
 const earned=publicCraftSpeciality(d,at);if(!earned?.open)return;const p=d.projects.find(p=>p.id===craftInfo[earned.id].building&&projectComplete(p)&&p.builtAt<=at);if(!p)return;const q=islandProjectEntrance(p);
 for(const radius of [6,8,10])for(let n=0;n<12;n++){const a=n*Math.PI/6,x=Math.round(q.x+Math.cos(a)*radius),z=Math.round(q.z+Math.sin(a)*radius);if(!clear(x,z,p.rotation))continue;const path=residentPath(d,q,{x,z});if(path.length<2||Math.hypot(path.at(-1)!.x-x,path.at(-1)!.z-z)>1.5)continue;return {key:'district:'+earned.id,kind:'statue' as const,district:earned.id,districtAnchor:districtAnchor(d,earned.id)!,x,z,rotation:p.rotation,tiles:[],...districtCost,reason:'Celebrate our earned '+earned.name+' speciality with a workshop display.'};}
}
export function readDistrict(raw:unknown):CraftSpecialityId|undefined{return craftSpecialityIds.includes(raw as CraftSpecialityId)?raw as CraftSpecialityId:undefined;}
