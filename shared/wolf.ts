import {groundCombatTarget} from './combat-presence';
import type {Goblin,CombatHero} from './combat';
import {wolfHealth} from './hunting-layout';
import {quietApproach} from './mob-awareness';
import {segmentDistance} from './camp-layout';
import {walkable} from './world';
type Point={x:number;z:number};
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export const wolfWindup=950,wolfRecovery=1700;
export function wolfNotices(e:Goblin,h:CombatHero,now:number){
 if(h.health<=0||!groundCombatTarget(h))return false;
 const d=gap(e,h);if(h.sprint||(h.swingAt>0&&now-h.swingAt<1800))return d<14;
 if(!quietApproach(h))return d<9;if(d<2.5)return true;
 const a=e.heading*Math.PI/180;return d<6&&(Math.sin(a)*(h.x-e.x)+Math.cos(a)*(h.z-e.z))/d>.4;
}
/** One server-owned predator. Locks its lunge, then exposes a real recovery window. */
export class WolfBrain{
 private threatened=new Map<string,Point>();private lungeFrom:Point={x:0,z:0};private waypoint=0;private pauseUntil=0;private quarryUntil=0;private targetId='';private hits=new Set<string>();private preyHit=false;private prey?:Goblin;
 update(e:Goblin,home:Point,players:ReadonlyMap<string,CombatHero>,animals:readonly Goblin[],now:number,dt:number,step:(p:Point,speed:number)=>void,hurt:(id:string,h:CombatHero)=>void,dodging:(h:CombatHero)=>boolean,dodged:(h:CombatHero)=>void,attack:()=>void,bite:(prey:Goblin)=>void,preferredId?:string){
  const phase=(p:string)=>{e.phase=p;e.changedAt=now;if(p!=='tell'&&p!=='lunge')e.strike='';};
  const returning=()=>{this.targetId='';this.prey=undefined;this.quarryUntil=0;phase('return');};
  if(e.phase==='down'){if(now-e.changedAt>=45000){Object.assign(e,home,{health:wolfHealth,strike:'',phase:'sniff',changedAt:now});this.targetId='';this.prey=undefined;this.pauseUntil=now+2400;}return;}
  if(e.phase==='return'){if(gap(e,home)<.4){e.health=wolfHealth;phase('sniff');this.pauseUntil=now+3500;}else step(home,3.1);return;}
  if(gap(e,home)>18){returning();return;}
  const preferred=preferredId&&!['tell','lunge','recover'].includes(e.phase)?players.get(preferredId):undefined;
  let target=preferred&&preferred.health>0&&gap(preferred,home)<=20&&gap(e,preferred)<=10?preferred:this.targetId?players.get(this.targetId):undefined;if(target===preferred&&preferred)this.prey=undefined;
  if(target&&(target.health<=0||gap(target,home)>20||gap(e,target)>15)){returning();return;}
  if(!target){let best=Infinity;for(const [id,h] of players){const d=gap(e,h);if(gap(h,home)<=20&&wolfNotices(e,h,now)&&d<best){best=d;target=h;this.targetId=id;}}
   if(target&&!['tell','lunge','recover'].includes(e.phase)){this.prey=undefined;phase('circle');}
  }
  if(e.phase==='lunge'){
   const before={x:e.x,z:e.z};step({x:e.aimX,z:e.aimZ},9.5);
   for(const [id,h] of players){if(h.health<=0||this.hits.has(id)||gap(h,home)>20||segmentDistance(h.x,h.z,before,e)>.95)continue;this.hits.add(id);if(dodging(h))dodged(h);else hurt(id,h);}
   if(this.prey?.health&&!this.preyHit&&segmentDistance(this.prey.x,this.prey.z,before,e)<1){this.preyHit=true;bite(this.prey);}
   if(gap(e,{x:e.aimX,z:e.aimZ})<.35||now-e.changedAt>=750){for(const [id,was]of this.threatened){const h=players.get(id);if(!h||h.health<=0||!groundCombatTarget(h)||this.hits.has(id)||gap(h,home)>20||gap(h,was)<.8||segmentDistance(h.x,h.z,this.lungeFrom,{x:e.aimX,z:e.aimZ})<=.95||gap(this.lungeFrom,was)>gap(this.lungeFrom,e)+.95)continue;this.hits.add(id);dodged(h);}phase('recover');}return;
  }
  if(e.phase==='tell'){if(now-e.changedAt>=wolfWindup){phase('lunge');this.hits.clear();this.preyHit=false;attack();}return;}
  if(e.phase==='recover'){if(now-e.changedAt<wolfRecovery)return;if(target)phase('circle');else returning();return;}
  const pounce=(p:Point)=>{const dx=p.x-e.x,dz=p.z-e.z,d=Math.max(.01,Math.hypot(dx,dz)),length=Math.min(6.5,d+.7),end={x:e.x+dx/d*length,z:e.z+dz/d*length};
   if(gap(end,home)>18||![.25,.5,.75,1].every(t=>walkable(e.x+(end.x-e.x)*t,e.z+(end.z-e.z)*t))){returning();return;}
   this.lungeFrom={x:e.x,z:e.z};this.threatened.clear();for(const [id,h]of players)if(h.health>0&&groundCombatTarget(h)&&gap(h,home)<=20&&segmentDistance(h.x,h.z,e,end)<=.95)this.threatened.set(id,{x:h.x,z:h.z});e.heading=Math.atan2(dx,dz)*180/Math.PI;e.aimX=end.x;e.aimZ=end.z;e.strike='lunge';phase('tell');};
  if(target){
   const d=gap(e,target);if(d>5){if(e.phase!=='chase')phase('chase');step(target,3.8);return;}
   if(e.phase!=='circle')phase('circle');
   if(now-e.changedAt>=1400){pounce(target);return;}
   const a=Math.atan2(e.x-target.x,e.z-target.z)+.36,side={x:target.x+Math.sin(a)*3.3,z:target.z+Math.cos(a)*3.3};
   if(gap(side,home)<17&&walkable(side.x,side.z))step(side,2.1);e.heading=Math.atan2(target.x-e.x,target.z-e.z)*180/Math.PI;return;
  }
  if(this.targetId){returning();return;}
  if(this.prey){if(this.prey.health<=0||gap(this.prey,home)>20||now>this.quarryUntil){returning();return;}
   const d=gap(e,this.prey);if(d<4){pounce(this.prey);return;}
   const hunting=this.prey.phase==='flee';if(e.phase!==(hunting?'hunt':'stalk'))phase(hunting?'hunt':'stalk');step(this.prey,hunting?4.1:1.35);return;
  }
  // Resting and sniffing after each route leg avoids constant attacks on the same deer.
  if(now<this.pauseUntil){if(e.phase!=='sniff')phase('sniff');return;}
  const prey=animals.find(a=>a.kind==='deer'&&a.health>0&&gap(a,home)<20&&gap(e,a)<14);
  if(prey){this.prey=prey;this.quarryUntil=now+6500;phase('stalk');return;}
  const route=[home,{x:home.x+1,z:home.z+6},{x:home.x+6,z:home.z+5},{x:home.x+4,z:home.z-2}],p=route[this.waypoint%route.length];
  if(gap(e,p)<.4){this.waypoint++;this.pauseUntil=now+2200;if(e.phase!=='sniff')phase('sniff');}
  else{if(e.phase!=='patrol')phase('patrol');step(p,1.5);}
 }
}
