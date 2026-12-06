import {clearFootpath} from './camp-footwork';
import type {CombatHero,Goblin} from './combat';import type {ShadowActive} from './shadow-model';
export const shadowRecoveryDelay=8000,shadowRecoveryRate=2;
const distance=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);
/** One bounded healing tick; no offline/catch-up healing and no resurrection. */
export class ShadowRecovery {
 private clocks=new Map<string,{combatAt:number;healAt:number}>();
 mark(id:string,now:number){this.clocks.set(id,{combatAt:now,healAt:now});}
 remove(id:string){this.clocks.delete(id);}
 reset(){this.clocks.clear();}
 update(id:string,a:ShadowActive,h:CombatHero,enemies:readonly Goblin[],maximum:number,now:number){
  const clock=this.clocks.get(id)??{combatAt:now,healAt:now};this.clocks.set(id,clock);a.recoverAt=0;
  const hostile=enemies.some(e=>e.health>0&&e.kind!=='deer'&&!['down','return','reserve'].includes(e.phase)&&(distance(e,h)<10||distance(e,a)<10));
  const recent=Math.max(h.hitAt||0,h.swingAt||0,h.pvpAt||0,a.strikeAt||0);
  if(a.health<=0||h.health<=0||a.mode==='attack'||a.danger||hostile||h.castAt||h.rideMode!=='off'){
   clock.combatAt=now;clock.healAt=now;a.recovery='combat';return;
  }
  clock.combatAt=Math.max(clock.combatAt,recent);
  if(a.mode!=='follow'||distance(a,h)>3||!clearFootpath(a,h)){clock.healAt=now;a.recovery='regroup';return;}
  if(a.health>=maximum){clock.healAt=now;a.recovery='full';return;}
  const ready=clock.combatAt+shadowRecoveryDelay;
  if(now<ready){clock.healAt=now;a.recovery='waiting';a.recoverAt=ready;return;}
  a.recovery='healing';if(now-Math.max(clock.healAt,ready)>=1000){a.health=Math.min(maximum,a.health+shadowRecoveryRate);clock.healAt=now;if(a.health>=maximum)a.recovery='full';}
 }
}
