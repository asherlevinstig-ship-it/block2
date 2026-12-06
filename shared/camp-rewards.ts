import {readCombatLoot,equippedWeapon} from './combat-loot';
import {equippedArmour} from './armour';
import {campComplete,type CampEncounter} from './camp-encounter';

export const campRewards=[
 {index:0,bit:1,name:'Shield Bearer',item:'Crownwood Guard Armour',id:'armour:guard',icon:'armour:guard',benefit:'22% hit protection',tradeoff:'10% slower on foot',lesson:'Flank the shield or punish a missed cleave.'},
 {index:1,bit:2,name:'Duelist',item:'Crownwood Sabre',id:'weapon:sabre',icon:'sabre',benefit:'36 creature damage',tradeoff:'Melee range · 22 damage against the Guardian',lesson:'Dodge the lunge, then counter during recovery.'},
 {index:2,bit:4,name:'Archer',item:'Crownwood Archer’s Jerkin',id:'armour:archer',icon:'armour:archer',benefit:'12% hit protection',tradeoff:'Normal movement speed',lesson:'Use timber cover and close the distance.'}
] as const;
export function campRewardView(hero:{combatLoot?:string;ironSword?:boolean;windglassSword?:boolean},state:CampEncounter){
 const b=readCombatLoot(hero.combatLoot),armour=equippedArmour(hero),weapon=equippedWeapon(hero);
 return campRewards.map(r=>{const id=r.index===0?'guard':'archer',owned=r.index===1?b.bag.sabre>0:b.armour.owned.includes(id),pending=b.drops.some(d=>r.index===1?d.sabre>0:d.armour===id);
  return {...r,defeated:!!(state.mask&r.bit),owned,pending,comparison:r.index===1?`${weapon.damage} → 36 creature damage (${36-weapon.damage>=0?'+':''}${36-weapon.damage})`:`${Math.round((armour?.reduction??0)*100)}% → ${r.index===0?22:12}% protection`,status:owned?'Owned · Compare in inventory':pending?'Earned · Collect your personal loot bag':'First contributing defeat guarantees this gear'};
 });
}
export function campClaimSummary(hero:{combatLoot?:string},state:CampEncounter){const b=readCombatLoot(hero.combatLoot);return !campComplete(state)?'Defeat all defenders to unlock the supply chest.':b.campClaimed===state.id?'Your chest share collected · +45 gold, +2 Iron Scrap, +1 Cured Leather.':b.campTicket===state.id?'Your chest share is ready · 45 gold, 2 Iron Scrap, 1 Cured Leather.':'Help defeat a defender or sabotage the alarm to earn a personal share.';}
