import {deerHealth} from './hunting-layout';
import {quietApproach} from './mob-awareness';
import {walkable} from './world';
import type {Goblin,CombatHero} from './combat';
type Point={x:number;z:number};
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);

export function deerNotices(deer:Goblin,hero:CombatHero,now:number){
 if(hero.health<=0)return false;
 const distance=gap(deer,hero),noisy=(hero.swingAt>0&&now-hero.swingAt<1800)||hero.sprint;
 if(hero.rideMode&&hero.rideMode!=='off')return distance<19;
 if(noisy)return distance<16;
 if(!quietApproach(hero))return distance<11;
 if(distance<2.5)return true;
 const a=deer.heading*Math.PI/180;
 return distance<5&&(Math.sin(a)*(hero.x-deer.x)+Math.cos(a)*(hero.z-deer.z))/distance>.25;
}

/** Non-aggressive wildlife. Flee destinations stay on land and inside the meadow. */
export class DeerBrain{
 private waypoint=0;private pauseUntil=0;private safeAt=0;private chooseAt=0;
 update(e:Goblin,home:Point,players:ReadonlyMap<string,CombatHero>,now:number,dt:number,step:(p:Point,speed:number)=>void,predators:readonly Goblin[]=[]){
  const phase=(p:string)=>{if(e.phase!==p){e.phase=p;e.changedAt=now;}e.strike='';};
  if(e.phase==='down'){if(now-e.changedAt>=45000){Object.assign(e,home,{health:deerHealth,phase:'idle',changedAt:now,strike:''});this.safeAt=0;this.pauseUntil=now+2000;}return;}
  let threat:Point|undefined,best=Infinity;
  for(const h of players.values()){const d=gap(h,e);if(deerNotices(e,h,now)&&d<best){best=d;threat=h;}}
  for(const predator of predators){const d=gap(e,predator);if(predator.health>0&&predator.phase!=='down'&&d<10&&d<best){best=d;threat=predator;}}
  // Damage is also frightening even if the attacker is now outside its sight cone.
  if(e.phase==='flee'&&now-e.changedAt<1000&&!threat)for(const h of players.values())if(h.swingAt>0&&now-h.swingAt<1800&&gap(e,h)<16){threat=h;break;}
  if(threat){this.safeAt=now+4500;if(!['alert','flee'].includes(e.phase)){phase('alert');e.heading=Math.atan2(threat.x-e.x,threat.z-e.z)*180/Math.PI;return;}}
  if(e.phase==='alert'){if(now-e.changedAt<650&&best>3)return;phase('flee');this.chooseAt=0;}
  if(e.phase==='flee'){
   if(now>=this.safeAt&&!threat){phase('idle');this.pauseUntil=now+1800;return;}
   if(now>=this.chooseAt||gap(e,{x:e.aimX,z:e.aimZ})<.8){
    this.chooseAt=now+650;
    const away=threat?Math.atan2(e.x-threat.x,e.z-threat.z):e.heading*Math.PI/180;
    let chosen:Point|undefined,score=-Infinity;
    for(const turn of [0,.55,-.55,1.1,-1.1,1.8,-1.8,Math.PI]){
     const a=away+turn,p={x:e.x+Math.sin(a)*4,z:e.z+Math.cos(a)*4};
     if(gap(p,home)>13||![.25,.5,.75,1].every(t=>walkable(e.x+(p.x-e.x)*t,e.z+(p.z-e.z)*t)))continue;
     const value=(threat?gap(p,threat):4)-Math.abs(turn)*.3;
     if(value>score){score=value;chosen=p;}
    }
    if(chosen){e.aimX=chosen.x;e.aimZ=chosen.z;}
   }
   step({x:e.aimX,z:e.aimZ},5.8);return;
  }
  if(this.pauseUntil>now){phase('graze');return;}
  const route=[{x:home.x,z:home.z},{x:home.x-4,z:home.z+2},{x:home.x+1,z:home.z+5},{x:home.x+4,z:home.z-3}];
  const p=route[this.waypoint%route.length];
  if(gap(e,p)<.4){this.waypoint++;this.pauseUntil=now+3200+(this.waypoint%3)*900;phase('graze');}
  else{phase('patrol');step(p,1.15);}
 }
}
