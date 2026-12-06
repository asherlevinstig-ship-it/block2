import {readFishBook} from './fish-collection';
import {readKitchen} from './kitchen-book';
import {readCombatLoot} from './combat-loot';
import {readFamiliars,wolfForm} from './familiar-model';
import {transforming} from './transformation-model';
import {wildheartCache,wildheartWalkable,wildheartOverlook} from './wildheart-layout';

export type WildheartExplorer={x:number;z:number;gold:number;health:number;rideMode:string;castAt?:number;woodcutTree?:string;fishCollection?:string;combatLoot?:string;powers?:string;hitAt?:number;swingAt?:number;pvpAt?:number};
export const wildheartCacheClaimed=(h:{fishCollection?:string})=>readFishBook(h.fishCollection).kitchen?.wildheartCache===true;
export function claimWildheartCache(h:WildheartExplorer,action:unknown,now=Date.now()){
 if(action!=='claim')return {ok:false,message:'Choose the Whisperleaf supply cache.'};
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||transforming(h,now)||wolfForm(h,now)||[h.hitAt,h.swingAt,h.pvpAt].some(t=>!!t&&now-t!<3000))return {ok:false,message:'Land, dismount and finish your activity before opening the cache.'};
 if(!wildheartWalkable(h.x,h.z)||Math.hypot(h.x-wildheartOverlook.x,h.z-wildheartOverlook.z)>=2.95||Math.hypot(h.x-wildheartCache.x,h.z-wildheartCache.z)>2.8)return {ok:false,message:'Land on the hidden overlook and approach the supply cache.'};
 if(wildheartCacheClaimed(h))return {ok:false,message:'Whisperleaf Overlook discovered · You have already collected these supplies.'};
 const fish=readFishBook(h.fishCollection),k=fish.kitchen??=readKitchen(),loot=readCombatLoot(h.combatLoot),fam=readFamiliars(loot.familiars);
 if(h.gold>65523||k.meals.roast>65533||fam.treats>65531)return {ok:false,message:'Make room for 12 gold, 2 Trail Roasts and 4 bonding treats before opening the cache.'};
 h.gold+=12;k.meals.roast+=2;fam.treats+=4;loot.familiars=fam;k.wildheartCache=true;h.fishCollection=JSON.stringify(fish);h.combatLoot=JSON.stringify(loot);
 return {ok:true,message:'Whisperleaf Overlook discovered · +12 gold · +2 Trail Roasts · +4 bonding treats. Supplies are yours to keep.'};
}
