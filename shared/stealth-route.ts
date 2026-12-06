import {quietRoute,quietRouteDistance} from './stealth-route-layout';
import {creatureSees,quietApproach,type Observer,type Sneaker} from './mob-awareness';
import {syncStealthPath} from './powers';
export const routeDefaults={exploration:0,quietRouteFound:false,quietRouteCleared:false};
export type RouteHero=Sneaker&{health:number;hitAt:number;swingAt:number;dodgeAt:number;castAt:number;woodcutTree:string;stealth:number;powers:string;exploration:number;quietRouteFound:boolean;quietRouteCleared:boolean};
export class QuietRoute{
 private attempts=new Map<string,{next:number;at:number;x:number;z:number;hitAt:number}>();
 remove(id:string){this.attempts.delete(id);}
 update(players:ReadonlyMap<string,RouteHero>,enemies:readonly Observer[],now:number){const events:{id:string;message:string}[]=[];
  for(const id of this.attempts.keys())if(!players.has(id))this.remove(id);
  for(const [id,h] of players){
   const entry=quietRoute[0],nearEntry=Math.hypot(h.x-entry.x,h.z-entry.z)<3;
   if(nearEntry&&h.health>0&&(!h.rideMode||h.rideMode==='off')&&!h.quietRouteFound){h.quietRouteFound=true;h.exploration=Math.min(4294967295,h.exploration+1);events.push({id,message:'Hidden approach discovered · +1 Exploration. Crouch through the grass to reach the camp rear.'});}
   if(h.quietRouteCleared){this.remove(id);continue;}
   const eligible=quietApproach(h)&&h.health>0&&!h.castAt&&!h.woodcutTree&&!enemies.some(e=>creatureSees(e,h));
   let attempt=this.attempts.get(id);
   if(attempt&&(!eligible||quietRouteDistance(h.x,h.z)>4.2||Math.hypot(h.x-attempt.x,h.z-attempt.z)>1.1||h.hitAt>attempt.hitAt||h.swingAt>attempt.at||h.dodgeAt>attempt.at)){
    this.remove(id);events.push({id,message:'Quiet approach interrupted. Return to the trail entrance to try again.'});attempt=undefined;
   }
   if(!attempt&&nearEntry&&eligible){attempt={next:1,at:now,x:h.x,z:h.z,hitAt:h.hitAt};this.attempts.set(id,attempt);}
   if(!attempt)continue;
   attempt.x=h.x;attempt.z=h.z;
   const next=quietRoute[attempt.next];if(Math.hypot(h.x-next.x,h.z-next.z)>2.4)continue;
   attempt.next++;
   if(attempt.next<quietRoute.length)continue;
   this.remove(id);
   if(now-attempt.at<10000)continue;
   // A cleared camp cannot train a stealth bypass; rewards are once per character.
   if(enemies.slice(0,3).filter(e=>e.kind!=='guardian'&&e.health>0&&!['down','return'].includes(e.phase)).length<3)continue;
   h.quietRouteCleared=true;h.stealth=Math.min(4294967295,h.stealth+1);syncStealthPath(h,now);events.push({id,message:'Camp bypassed unseen · +1 Stealth. Rear entrance discovered!'});
  }return events;
 }
}
