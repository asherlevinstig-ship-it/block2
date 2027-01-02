import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from '../shared/island-development';
import {kingdomOrigin} from '../shared/kingdom-atlas';
import {islandBuildingTypes} from '../shared/island-planning';
import {applySiegeAction,type SiegeParty} from '../shared/kingdom-siege';
import {invasionAction} from '../shared/kingdom-invasion';
export const invasionStart=1000000;
const save=async(_e:[string,any][])=>{};
export function invasionParty(n:number,defend=false):SiegeParty{
 const o=kingdomOrigin(n),d=readIslandDevelopment();d.worldSlot=n;d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.economy.treasury=1000;d.economy.startedAt=invasionStart;d.economy.nextPayAt=invasionStart+300000;
 d.projects=['guard-post','airship-dock'].map((id,i)=>{const t=islandBuildingTypes.find(t=>t.id===id)!;return {id:t.id,x:20+i*15,z:700,rotation:0,wood:t.wood,stone:t.stone,builtAt:1,placedAt:1};});
 d.territory.claims=[{id:'west',claimedAt:1,gold:0,wood:0,stone:0}];d.shields.pillars=[{id:1,x:-65,z:700,tier:1,builtAt:1},{id:2,x:-43,z:686,tier:1,builtAt:1},{id:3,x:-43,z:714,tier:1,builtAt:1}];d.shields.nextId=4;
 for(const [i,w]of d.residents.entries()){w.present=i<2;w.job=i<2&&(n===1||defend)?'guard':'rest';w.assignedAt=1;w.hunger=w.rest=w.happiness=100;w.lastAt=invasionStart;if(i<2){d.cottages[i].wood=20;d.cottages[i].builtAt=1;if(w.job==='guard')w.guard={health:120,hurtAt:0,recoverAt:0};}}
 return {id:n.toString(16).padStart(24,'0'),key:'invasion-'+n,slot:n,hero:{name:'Ruler '+n,x:o.x+8,z:o.z+4,health:100,rideMode:'off',castAt:0,woodcutTree:'',swordDrawn:true,swingAt:0,wood:100,gold:77,combatLoot:JSON.stringify({version:1,island:d})}};
}
export async function launched(defend=false){const a=invasionParty(1),b=invasionParty(2,defend),locks=new Set<string>();assert(applySiegeAction(a,b,{action:'declare',parcel:'west'},invasionStart).ok);const r=await invasionAction(a,b,{action:'send-invasion',guards:['willow','meadow']},locks,save,invasionStart+1);assert(r.ok,r.message);return {a,b,locks,parties:[a,b]};}
