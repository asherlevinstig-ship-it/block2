import {seededNpcPersonality} from './npc-decisions';
import {chooseAdventurerWeapon,type WeaponPreference} from './dungeon-loot-model';
import type {IslandDevelopment} from './island-development';
import type {HouseholdCitizen} from './household-citizens-model';
import {dungeonWeapons,isDungeonWeapon,type DungeonWeaponId} from './dungeon-loot-model';
export type GuildLoadout={citizen:string;weapon:'none'|'iron-blade'|DungeonWeaponId;name:string;bonus:number};
export function readGuildLoadout(r:any):GuildLoadout[]|undefined{if(!Array.isArray(r)||r.length>3)return;const seen=new Set<string>();return r.flatMap(v=>{if(typeof v?.citizen!=='string'||!v.citizen||v.citizen.length>96||seen.has(v.citizen)||!(v.weapon==='none'||v.weapon==='iron-blade'||isDungeonWeapon(v.weapon)))return [];seen.add(v.citizen);const rare=dungeonWeapons.find(w=>w.id===v.weapon);return [{citizen:v.citizen,weapon:v.weapon,name:rare?.name??(v.weapon==='iron-blade'?'Iron blade':'No issued weapon'),bonus:rare?(rare.id==='riftblade'?.06:.04):v.weapon==='iron-blade'?.02:0}];});}
export const adventurerBladePrice=15;
export function adventurerWeaponPreference(c:HouseholdCitizen):WeaponPreference {const p=c.personalityProfile??seededNpcPersonality(c.id),cls=c.life?.awakening?.class;return cls==='druid'||p.caution>=65||p.generosity>=75?'protective':cls==='artificer'||p.curiosity>=65?'swift':'finisher';}
export function equipAdventurerWeapon(c:HouseholdCitizen){const a=c.life?.adventurer;if(a)chooseAdventurerWeapon(a,adventurerWeaponPreference(c));}
export function adventurerWeapon(c:HouseholdCitizen){const a=c.life?.adventurer,w=dungeonWeapons.find(w=>w.id===a?.dungeonWeapon);return w?{id:w.id,name:w.name,bonus:w.id==='riftblade'?.06:.04}:a?.equipment?{id:'iron-blade' as const,name:'Iron blade',bonus:.02}:{id:'none' as const,name:'No issued weapon',bonus:0};}
/** Actual accepted personal orders only. The Steward supplies labour, never the buyer's gold. */
export function pendingAdventurerBlades(d:IslandDevelopment,at:number){return (d.population.citizens??[]).filter(c=>{const a=c.life?.adventurer,t=a?.town?.trip;return d.adventurersGuild?.members.includes(c.id)&&a?.duty==='guild-member'&&!a.equipment&&!a.dungeonWeapon&&t?.kind==='blade'&&t.outcome==='pending'&&at<t.endAt;});}
