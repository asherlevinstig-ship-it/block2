import type {Goblin,CombatHero} from './combat';
import {inChamber} from './vault-chambers';import {dungeonWalkable} from './dungeon-layout';import {segmentDistance} from './camp-layout';
type Point={x:number;z:number};
export const cryptWindup=(e:{strike:string})=>e.strike==='duel-lunge'?1150:1900;
export const cryptRecovery=(e:{strike:string})=>e.strike==='duel-lunge'?1800:2600;
export const cryptRadius=(e:{strike:string})=>e.strike==='duel-lunge'?.85:2.8;
export const cryptExposed=(e:{health:number;phase:string;changedAt:number;strike:string},now:number)=>e.health>0&&(e.phase==='stagger'||e.phase==='recover'&&now-e.changedAt>=250&&now-e.changedAt<cryptRecovery(e));
export const cryptArmour=(e:Goblin,now:number)=>e.kind==='vault-revenant'&&!cryptExposed(e,now)?.45:1;
export const cryptOpeningBonus=(e:Goblin,now:number)=>e.kind==='vault-revenant'&&cryptExposed(e,now)?1.35:1;
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
/** A committed thrust and overhead chop: aim locks once, so positioning has a reliable answer. */
export class CryptDuel{
 private count=0;private origins=new Map<string,Point>();private contacts=new Set<string>();
 reset(){this.count=0;this.origins.clear();this.contacts.clear();}
 update(e:Goblin,players:ReadonlyMap<string,CombatHero>,active:boolean,home:Point,now:number,dt:number,move:(p:Point,speed:number)=>void,hurt:(id:string,h:CombatHero,amount:number)=>void,dodged:(id:string,h:CombatHero)=>void,isDodging:(h:CombatHero)=>boolean,attack:(p:Point,blocked:boolean)=>void){
  if(!e.health||e.phase==='down')return;const eligible=[...players].filter(([,h])=>h.health>0&&(!h.rideMode||h.rideMode==='off')&&inChamber('crypt',h)),target=eligible.sort((a,b)=>distance(e,a[1])-distance(e,b[1]))[0]?.[1];const phase=(p:string)=>{e.phase=p;e.changedAt=now;};
  const steer=(to:Point,speed:number)=>{const a=Math.atan2(to.x-e.x,to.z-e.z);for(const turn of [0,.6,-.6,1.2,-1.2]){const p={x:e.x+Math.sin(a+turn)*.6,z:e.z+Math.cos(a+turn)*.6};if(inChamber('crypt',p)&&dungeonWalkable(p.x,p.z)){move(p,speed);return;}}};
  if(!active||!target){this.origins.clear();this.contacts.clear();if(distance(e,home)>.2){if(e.phase!=='return')phase('return');steer(home,3);}else if(e.phase!=='idle')phase('idle');return;}
  const evadeClear=()=>{for(const [id,h] of eligible){const origin=this.origins.get(id);if(origin&&!this.contacts.has(id)&&distance(origin,h)>.7){this.contacts.add(id);dodged(id,h);}}};
  if(e.phase==='lunge'){const before={x:e.x,z:e.z},goal={x:e.aimX,z:e.aimZ},gap=distance(e,goal),step=Math.min(gap,13*dt),next={x:e.x+(goal.x-e.x)*step/Math.max(.001,gap),z:e.z+(goal.z-e.z)*step/Math.max(.001,gap)};if(!inChamber('crypt',next)){evadeClear();this.origins.clear();phase('recover');return;}move(goal,13);for(const [id,h] of eligible)if(!this.contacts.has(id)&&segmentDistance(h.x,h.z,before,e)<=.85){this.contacts.add(id);if(isDodging(h))dodged(id,h);else hurt(id,h,27);}if(distance(e,{x:e.aimX,z:e.aimZ})<.25||now-e.changedAt>=650||distance(before,e)<.01){evadeClear();phase('recover');this.origins.clear();}return;}
  if(e.phase==='tell'){if(now-e.changedAt<cryptWindup(e))return;if(e.strike==='duel-lunge'){attack({x:e.aimX,z:e.aimZ},false);phase('lunge');return;}const hit={x:e.aimX,z:e.aimZ};attack(hit,false);for(const [id,h] of eligible)if(distance(h,hit)<=cryptRadius(e)){this.contacts.add(id);if(isDodging(h))dodged(id,h);else hurt(id,h,34);}evadeClear();this.origins.clear();phase('recover');return;}
  if(e.phase==='stagger'||e.phase==='recover'&&now-e.changedAt<cryptRecovery(e))return;
  const next=this.count%2?'cleave':'duel-lunge',gap=distance(e,target);if(gap>(next==='duel-lunge'?6.5:3.5)){if(e.phase!=='chase')phase('chase');steer(target,3);e.heading=Math.atan2(target.x-e.x,target.z-e.z)*180/Math.PI;return;}
  phase('tell');this.count++;e.strike=next;e.heading=Math.atan2(target.x-e.x,target.z-e.z)*180/Math.PI;const a=e.heading*Math.PI/180;e.aimX=target.x+(next==='duel-lunge'?Math.sin(a)*1.6:0);e.aimZ=target.z+(next==='duel-lunge'?Math.cos(a)*1.6:0);this.contacts.clear();this.origins.clear();for(const [id,h] of eligible)if(next==='duel-lunge'?segmentDistance(h.x,h.z,e,{x:e.aimX,z:e.aimZ})<=.85:distance(h,{x:e.aimX,z:e.aimZ})<=2.8)this.origins.set(id,{x:h.x,z:h.z});
 }
}
