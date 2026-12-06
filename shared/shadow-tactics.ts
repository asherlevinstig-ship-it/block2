import {clearFootpath} from './camp-footwork';
import {walkable} from './world';
import {segmentDistance} from './camp-layout';
import {attackRadius,type Goblin} from './combat';
type Point={x:number;z:number};
/** Only flank while the creature is visibly committed to facing the nearby owner. */
export function shadowFlank(owner:Point,shadow:Point,enemy:Goblin):Point|undefined {
 if(!['chase','circle','tell'].includes(enemy.phase))return;
 const dx=owner.x-enemy.x,dz=owner.z-enemy.z,d=Math.hypot(dx,dz),a=enemy.heading*Math.PI/180;
 if(d<1||d>6||(Math.sin(a)*dx+Math.cos(a)*dz)/d<.65)return;
 const ux=dx/d,uz=dz/d,side=(shadow.x-enemy.x)*uz-(shadow.z-enemy.z)*ux<-.2?-1:1;
 const spot={x:enemy.x+uz*1.65*side-ux*.35,z:enemy.z-ux*1.65*side-uz*.35};
 return walkable(spot.x,spot.z)&&clearFootpath(shadow,spot)?spot:undefined;
}
/** A shared nameplate warning follows the existing locked ground telegraphs. */
export function shadowInDanger(shadow:Point,enemies:readonly Goblin[]){return enemies.some(e=>{
 if(e.health<=0||e.phase!=='tell')return false;
 if(['charge','lunge','duel-lunge'].includes(e.strike))return segmentDistance(shadow.x,shadow.z,e,{x:e.aimX,z:e.aimZ})<=attackRadius(e)+.15;
 const point=e.strike==='sweep'?e:{x:e.aimX,z:e.aimZ},radius=attackRadius(e)+.15;
 return Math.hypot(shadow.x-point.x,shadow.z-point.z)<=radius;
});}
