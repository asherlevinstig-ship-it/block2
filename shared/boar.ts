import {boarHealth} from './hunting-layout';import {segmentDistance} from './camp-layout';import {creatureSees} from './mob-awareness';import type {Goblin,CombatHero} from './combat';
export const boarRecoveryMs=1700;
export const boarExposed=(e:Goblin,now:number)=>e.kind==='boar'&&e.phase==='recover'&&now>=e.changedAt&&now-e.changedAt<boarRecoveryMs;
type Point={x:number;z:number};export class BoarBrain{
 focus:CombatHero|undefined;private hits=new Set<string>();private waypoint=0;private pause=0;constructor(private seed=0){this.waypoint=seed%4;}
 update(e:Goblin,home:Point,players:ReadonlyMap<string,CombatHero>,now:number,dt:number,step:(p:Point,speed:number)=>void,hurt:(id:string,h:CombatHero)=>void,dodging:(h:CombatHero)=>boolean,dodged:(h:CombatHero)=>void,attack:()=>void,preferred?:CombatHero,canCommit:(h:CombatHero)=>boolean=()=>true){
 const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z),set=(phase:string)=>{e.phase=phase;e.changedAt=now;};
 if(!['tell','charge'].includes(e.phase)&&!(e.phase==='recover'&&now-e.changedAt<900))this.focus=undefined;
 if(e.phase==='down'){if(now-e.changedAt>=30000){Object.assign(e,home,{health:boarHealth,phase:'idle',changedAt:now,strike:''});this.hits.clear();this.waypoint=this.seed%4;this.pause=0;}return;}
 if(e.phase==='return'){if(gap(e,home)<.4){Object.assign(e,{health:boarHealth,strike:''});set('idle');}else step(home,3);return;}
 if(gap(e,home)>15){set('return');return;}
 if(e.phase==='charge'){const before={x:e.x,z:e.z};step({x:e.aimX,z:e.aimZ},8.5);for(const [id,h] of players){if(this.hits.has(id)||gap(h,home)>19||segmentDistance(h.x,h.z,before,e)>1.2)continue;this.hits.add(id);if(dodging(h))dodged(h);else hurt(id,h);}if(gap(e,{x:e.aimX,z:e.aimZ})<.5||now-e.changedAt>=1400)set('recover');return;}
 if(e.phase==='tell'){if(now-e.changedAt>=1100){set('charge');this.hits.clear();attack();}return;}
 if(e.phase==='recover'&&now-e.changedAt<boarRecoveryMs)return;
 let target:CombatHero|undefined,best=Infinity;for(const h of players.values()){const d=gap(e,h);if(h.health<=0||gap(h,home)>18||d>10)continue;if(['idle','patrol','graze'].includes(e.phase)&&(d>5.5||!creatureSees(e,h)))continue;if(d<best){target=h;best=d;}}
 if(preferred&&[...players.values()].includes(preferred)&&preferred.health>0&&gap(preferred,home)<=18&&gap(e,preferred)<=10){target=preferred;best=gap(e,preferred);}
 if(target){if(!canCommit(target)){if(e.phase!=='watch')set('watch');return;}if(best>6){set('chase');step(target,2.3);return;}const dx=target.x-e.x,dz=target.z-e.z,d=Math.max(.001,Math.hypot(dx,dz)),length=Math.min(10,d+2);e.heading=Math.atan2(dx,dz)*180/Math.PI;e.aimX=e.x+dx/d*length;e.aimZ=e.z+dz/d*length;this.focus=target;e.strike='charge';set('tell');return;}
 if(['chase','recover','watch'].includes(e.phase)){set('return');return;}
 const route=[{x:home.x,z:home.z},{x:home.x-3,z:home.z-2},{x:home.x+2,z:home.z-4},{x:home.x+3,z:home.z+2}],p=route[this.waypoint%route.length];
 if(gap(e,p)<.35){if(!this.pause)this.pause=now+2200+(this.seed%3)*450;if(now>=this.pause){this.waypoint++;this.pause=0;}if(e.phase!=='graze')set('graze');}else{if(e.phase!=='patrol')set('patrol');step(p,1.1);}
 }
}
