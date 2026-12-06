import {personalSpawn} from './personal-island';
import {home,world} from './world';
import {furniture} from './housing';
import {readFishBook} from './fish-collection';
import {readKitchen} from './kitchen-book';

export const hasCharacterProfile=(profile:unknown)=>!!profile&&typeof profile==='object'&&(profile as {version?:unknown}).version===1;

// Starting a character is separate from defeat respawns and existing return visits.
export function characterStart(profile:unknown):{x:number;z:number;heading:number;wood?:number;fishCollection?:string}{
 if(hasCharacterProfile(profile))return {...personalSpawn};
 const bed=furniture.find(item=>item.id==='bed')!,book=readFishBook();
 book.kitchen=readKitchen({hide:bed.hide,homeSetup:'craft',adventure:'choose',oath:{required:true}});
 return {...personalSpawn,wood:bed.wood,fishCollection:JSON.stringify(book)};
}
