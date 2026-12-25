import type {IslandDevelopment} from './island-development';
import {islandHall} from './island-development';
import {projectComplete,islandProjectEntrance} from './island-planning';
import {islandBuildingTypes} from './island-building-types';
import {residentOnDuty} from './resident-schedules';
import {deployedGuard} from './kingdom-reinforcements-model';
import {guardHealth,guardMedicineReserve,inGuardPatrol,guardPatrolRange} from './kingdom-guards-model';
import {recoveredGuardHealth} from './kingdom-guards-model';

export function defencePost(d:IslandDevelopment){const p=d.projects.find(p=>p.id==='guard-post'&&projectComplete(p));return p?islandProjectEntrance(p):undefined;}
export function defenceStores(d:IslandDevelopment,post=defencePost(d)){
 const stores=[{id:'hall',name:'Town Hall supplies',...islandHall.board},...d.projects.filter(p=>projectComplete(p)&&['lumberyard','warehouse','stoneworks','blacksmith','tailor','potions','bakery','mill','kitchen','granary'].includes(p.id)).map(p=>({id:p.id,name:islandBuildingTypes.find(t=>t.id===p.id)!.name,...islandProjectEntrance(p)}))];
 return stores.map(s=>({...s,covered:!!post&&inGuardPatrol(post,s,guardPatrolRange(d))}));
}
export function defenceReadiness(d:IslandDevelopment,at:number){
 const guards=d.residents.filter((w,i)=>w.present&&d.cottages[i]?.builtAt>0&&w.job==='guard'&&w.guard),ready=guards.filter(w=>w.missedPaydays<2&&w.hunger>=20&&w.rest>=20&&w.guard!.recoverAt<=at&&recoveredGuardHealth(w.guard!,at)>=guardHealth*.6&&residentOnDuty(d,d.residents.indexOf(w),at)&&!deployedGuard(d,w.id,at));
 return {guards:guards.length,ready:defencePost(d)?ready.length:0,day:guards.filter(w=>w.shift==='day').length,night:guards.filter(w=>w.shift==='night').length,medicine:Math.min(d.potions,guardMedicineReserve(d)),medicineTarget:guardMedicineReserve(d)};
}
export function defenceReadinessLine(d:IslandDevelopment,at:number){
 if(!defencePost(d))return 'Build a Guard Post beside the stores you want to protect.';
 const r=defenceReadiness(d,at);
 if(!r.guards)return 'Guard Post needs staff. The Steward can equip rested residents with a Blacksmith, iron and treasury gold.';
 if(!r.ready)return 'No patrol ready now. Guards need their shift, rest, meals and pay.';
 if(!r.day||!r.night)return 'A watch is missing. The Steward will arrange a second shift when resources and unlocked residents are available.';
 if(r.medicine<r.medicineTarget){const stock=`Guard medicine: ${r.medicine}/${r.medicineTarget}. `;if(!defenceStores(d).some(s=>s.id==='potions'))return stock+'Build a Potion Shop to brew replacements.';if(d.potionTarget===0)return stock+'Production is paused. Enable it at the Potion Shop.';if(d.herbs<2&&!d.projects.some(p=>p.id==='herb-garden'&&projectComplete(p)))return stock+'Supply 2 herbs per potion or build Herb Beds.';return stock+'The Steward will assign herb gathering and brewing as workers become available.';}
 return `${r.ready} guard ready · Day and night watches arranged · ${r.medicine} medicine reserved.`;
}
