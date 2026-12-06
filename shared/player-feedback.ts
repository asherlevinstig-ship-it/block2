import {type CombatEvent} from './combat-events';
const hp=(value:number)=>Math.max(0,Math.min(100,Number.isFinite(value)?value:0));
export class HealthLossTrail {
 private identity='';private health=100;private trail=100;private until=0;private last=0;
 update(value:number,now:number,identity:string,reduced=false){value=hp(value);if(identity!==this.identity||!this.last||now-this.last>2000||now<this.last){this.identity=identity;this.trail=value;this.health=value;this.until=0;}
  const dt=Math.max(0,now-this.last);if(value<this.health)this.until=now+450;else if(value>this.health){this.trail=value;this.until=0;}
  this.health=value;if(reduced)this.trail=value;else if(now>this.until)this.trail=value+(this.trail-value)*Math.exp(-dt/230);
  if(Math.abs(this.trail-value)<.15)this.trail=value;this.trail=Math.max(value,this.trail);this.last=now;return this.trail;
 }
}
export class LowHealthWarning {
 private low=false;
 update(value:number){if(value<=0||value>=35)this.low=false;else if(value<=25)this.low=true;return this.low;}
}
export function heavyPlayerHit(e:CombatEvent){return e.amount>0&&(e.amount>=27||['cleave','charge','ground'].includes(e.strike));}
export function playerHitDuration(e:CombatEvent|undefined,hitAt:number){return e?.kind==='hurt'&&e.at===hitAt?(e.defeated||e.amount<=0?0:heavyPlayerHit(e)?420:260):280;}
export function playerHitRecoil(e:CombatEvent|undefined,hitAt:number,now:number,heading:number,reduced=false,mounted=false){
 const duration=playerHitDuration(e,hitAt),age=now-hitAt;
 if(!e||e.kind!=='hurt'||e.at!==hitAt||e.defeated||age<0||age>=duration||reduced||mounted)return {pitch:0,roll:0};
 const dx=e.fromX-e.x,dz=e.fromZ-e.z,d=Math.hypot(dx,dz);if(d<.01)return {pitch:0,roll:0};const a=heading*Math.PI/180,weight=Math.sin(age/duration*Math.PI)*(1-age/duration*.45)*(heavyPlayerHit(e)?12:4);
 return {pitch:-(dx*Math.sin(a)+dz*Math.cos(a))/d*weight,roll:(dx*Math.cos(a)-dz*Math.sin(a))/d*weight};
}
export function incomingBearing(e:CombatEvent,right:{x:number;z:number},forward:{x:number;z:number}){const dx=e.fromX-e.x,dz=e.fromZ-e.z;if(Math.hypot(dx,dz)<.01)return undefined;const rl=Math.hypot(right.x,right.z)||1,fl=Math.hypot(forward.x,forward.z)||1;return Math.atan2((dx*right.x+dz*right.z)/rl,(dx*forward.x+dz*forward.z)/fl)*180/Math.PI;}
export function incomingHitText(e:CombatEvent){const names:Record<string,string>={'duel-lunge':'Lunge',thrust:'Thrust',sweep:'Sweep',cleave:'Heavy cleave',arrow:'Arrow',sword:'Sword hit',charge:'Charge',lunge:'Lunge',bite:'Bite'};return `${names[e.strike]??'Hit'} · −${e.amount} HP`;}
