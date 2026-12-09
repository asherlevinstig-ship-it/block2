import {islandDevelopment,hallBuilt} from './island-development';
import {readCombatLoot} from './combat-loot';
import {safeHomeFloor} from './home-navigation';
import {personalSpawn} from './personal-island';
import {home,homeDoor,walkable,world} from './world';
import {furniture} from './housing';
import {readFishBook} from './fish-collection';
import {readKitchen} from './kitchen-book';

export const playerHomeSpawn={x:home.x,z:home.z+2,heading:180};
export const hasCharacterProfile=(profile:unknown)=>!!profile&&typeof profile==='object'&&(profile as {version?:unknown}).version===1;

// Starting a character is separate from defeat respawns and existing return visits.
export function characterStart(profile:unknown):{x:number;z:number;heading:number;wood?:number;fishCollection?:string}{
 if(hasCharacterProfile(profile))return {...personalSpawn};
 const bed=furniture.find(item=>item.id==='bed')!,book=readFishBook();
 book.kitchen=readKitchen({hide:bed.hide,homeSetup:'craft',adventure:'choose',oath:{required:true}});
 return {...playerHomeSpawn,wood:bed.wood+30,fishCollection:JSON.stringify(book)};
}

/** One-time migration also covers recently reset starter islands saved by the old outdoor spawn. */
export function startCharacterAtHome(h:{x:number;z:number;heading?:number;combatLoot?:string;homeItems?:string},at=Date.now()){const d=islandDevelopment(h);if(d.kingdom.homeArrivalAt||hallBuilt(d)||d.cottages.some(c=>c.builtAt>0)||d.projects.some(p=>p.builtAt>0))return false;const point=safeHomeFloor(home,h.homeItems,playerHomeSpawn,walkable);if(!point)return false;d.kingdom.homeArrivalAt=at;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);Object.assign(h,point,{heading:180});return true;}
