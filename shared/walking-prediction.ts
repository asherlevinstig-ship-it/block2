import {smoothWalk,walkingMotion,type Walker} from './walking';
import type {Input} from './world';
/** Catch up a slow render frame in collision-checked steps, rather than losing its elapsed time. */
export function predictWalking(hero:Walker,input:Input,seconds:number,now:number,collision?:{combatLoot?:string}){
 const elapsed=Math.max(0,Math.min(.25,Number.isFinite(seconds)?seconds:0)),steps=Math.max(1,Math.ceil(elapsed/.05)),step=elapsed/steps,motion=walkingMotion(hero,input,now),copy={...hero};
 for(let i=0;i<steps;i++){const next=smoothWalk(copy,input,step,false,now,collision,motion);copy.x=next.x;copy.z=next.z;}
 hero.walkVX=copy.walkVX;hero.walkVZ=copy.walkVZ;return {x:copy.x,z:copy.z};
}
