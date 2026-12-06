import {inTallGrass} from './stealth-route-layout';
export type Observer={x:number;z:number;heading:number;health:number;phase:string;kind:string};
export type Sneaker={x:number;z:number;sneaking?:boolean;swordDrawn?:boolean;sprint?:boolean;rideMode?:string};
export const quietApproach=(hero:Sneaker)=>!!hero.sneaking&&!hero.swordDrawn&&!hero.sprint&&(!hero.rideMode||hero.rideMode==='off');
export function creatureSees(enemy:Observer,hero:Sneaker){
 if(enemy.kind==='deer'||enemy.health<=0||['down','return'].includes(enemy.phase))return false;
 const dx=hero.x-enemy.x,dz=hero.z-enemy.z,gap=Math.hypot(dx,dz),radius=enemy.kind==='lookout'?11:8.5;
 if(gap>radius)return false;if(gap<1.65||!quietApproach(hero))return true;
 if(['tell','chase','circle','retreat','recover','lunge'].includes(enemy.phase))return true;
 if(gap>=2.6&&inTallGrass(hero))return false;
 const angle=enemy.heading*Math.PI/180,dot=(Math.sin(angle)*dx+Math.cos(angle)*dz)/Math.max(.001,gap);return dot>.35;
}

export function concealed(hero:Sneaker,enemies:readonly Observer[]){return quietApproach(hero)&&inTallGrass(hero)&&!enemies.some(e=>creatureSees(e,hero));}
