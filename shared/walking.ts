import {viewCombatLoot as readCombatLoot} from './combat-loot';
import {carriesRescueCargo} from './sky-rescue-model';
import {ridgeCloakSpeed} from './twinfang-loot-model';
import {transforming} from './transformation-model';
import {wolfForm} from './familiar-model';
import {armourSpeed} from './armour';
import {bracing} from './dread-warden';
import {move,type Input} from './world';
export const walkingDefaults={walkVX:0,walkVZ:0};
export type Walker={x:number;z:number;walkVX:number;walkVZ:number;combatLoot?:string;outfitSet?:string;homeItems?:string;sneaking?:boolean;powers?:string};
/** Movement modifiers are constant across catch-up substeps at the same input/time. */
export function walkingMotion(hero:Walker,input:Input,now:number){
 if(transforming(hero,now))return {locked:true,beast:false,speed:0};
 const beast=wolfForm(hero,now),speed=(beast?(input.sprint?10.5:6.5):bracing(hero,now)?4.8*.35:hero.sneaking?2.0:input.sprint?8.5:4.8)*(beast?1:armourSpeed(hero)*ridgeCloakSpeed(hero,now))*((carriesRescueCargo(hero)||readCombatLoot(hero.combatLoot).guildCargo)?.72:1);
 return {locked:false,beast,speed};
}
export function smoothWalk(hero:Walker,input:Input,dt:number,enterDoors=true,now=Date.now(),collision?:{combatLoot?:string},motion=walkingMotion(hero,input,now)){
 if(motion.locked){hero.walkVX=hero.walkVZ=0;return {x:hero.x,z:hero.z};}
 dt=Math.max(0,Math.min(.065,dt));const {beast,speed}=motion,moving=!!(input.x||input.z),blend=1-Math.exp(-dt*(moving?11:19));
 hero.walkVX+=(input.x*speed-hero.walkVX)*blend;hero.walkVZ+=(input.z*speed-hero.walkVZ)*blend;
 if(!moving&&Math.hypot(hero.walkVX,hero.walkVZ)<.05){hero.walkVX=0;hero.walkVZ=0;}
 const next=move(collision?{x:hero.x,z:hero.z,outfitSet:hero.outfitSet,homeItems:hero.homeItems,combatLoot:collision.combatLoot}:hero,{x:hero.walkVX/8.5,z:hero.walkVZ/8.5,sprint:true},dt,enterDoors&&!beast);
 if(Math.hypot(next.x-hero.x,next.z-hero.z)>20){hero.walkVX=0;hero.walkVZ=0;}
 else {if(next.x===hero.x)hero.walkVX=0;if(next.z===hero.z)hero.walkVZ=0;}
 return next;
}

export function steerWalking(hero:{heading:number},input:Input,dt:number){
 const moving=!!(input.x||input.z);
 if(input.facing===undefined&&!moving)return;
 const wanted=input.facing??Math.atan2(input.x,input.z)*180/Math.PI;
 const delta=(wanted-hero.heading+540)%360-180,step=(moving?540:220)*Math.max(0,Math.min(.065,dt));
 hero.heading=(hero.heading+Math.max(-step,Math.min(step,delta))+360)%360;
}
