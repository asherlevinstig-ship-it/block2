import {dungeonWeapons,isDungeonWeapon,type DungeonWeaponId} from './dungeon-loot-model';
export const adventurerWeaponPowers={
 galeedge:{id:'wind-arc',name:'Wind Arc',summary:'Hits a second nearby enemy.',icon:'🌪️',description:'Every 8 seconds, a landed sword hit sends 6 wind damage into a second nearby enemy.',color:'#72ddeb'},
 stonecleaver:{id:'stone-ward',name:'Stone Ward',summary:'Gains a small shield when striking.',icon:'🛡️',description:'Every 8 seconds, a landed sword hit grants up to 8 shield. Cannot stack above 18 shield.',color:'#e8bc69'},
 riftblade:{id:'rift-finish',name:'Rift Finish',summary:'Finishes badly hurt enemies.',icon:'💜',description:'Every 8 seconds, a sword hit on an enemy below 35% health deals 10 extra damage.',color:'#bc87f5'}
} as const;
export type WeaponPowerUse={weapon:DungeonWeaponId;uses:number;damage:number;blocked:number;defeats:number};
/** Only actual local-combat events increment these counters. Simulated trips use odds text. */
export function readWeaponPowerUse(v:any):WeaponPowerUse|undefined {if(!v||!isDungeonWeapon(v.weapon)||!['uses','damage','blocked','defeats'].every(k=>Number.isSafeInteger(v[k])&&v[k]>=0&&v[k]<=10000))return;return {weapon:v.weapon,uses:v.uses,damage:v.damage,blocked:v.blocked,defeats:v.defeats};}
export function weaponPowerLine(v:WeaponPowerUse){const w=dungeonWeapons.find(w=>w.id===v.weapon)!;return w.name+' · '+adventurerWeaponPowers[v.weapon].name+': '+v.uses+' activation'+(v.uses===1?'':'s')+(v.damage?' · '+v.damage+' extra damage':'')+(v.blocked?' · '+v.blocked+' damage blocked':'')+(v.defeats?' · '+v.defeats+' enemies finished':'');}
export function simulatedWeaponLine(id:unknown){return isDungeonWeapon(id)?dungeonWeapons.find(w=>w.id===id)!.name+' · '+adventurerWeaponPowers[id].name+' · Equipment improves expedition odds; combat is simulated.':'';}
