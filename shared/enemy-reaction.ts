import {type CombatEvent} from './combat-events';
export type EnemyReaction='light'|'block'|'heavy'|'stagger'|'defeat';
type Enemy={kind:string;phase:string;changedAt:number;hitEvent?:string};
export class EnemyPoise {
 private resistance=new Map<number,{until:number;at:number;duration:number}>();
 ready(index:number,e:Enemy,now:number){return e.phase!=='stagger'&&now>=(this.resistance.get(index)?.until??0);}
 begin(index:number,e:Enemy,now:number,breaker:boolean){
  if(!this.ready(index,e,now))return 0;
  // Ordinary upgraded hits can briefly stop lighter foes. Armoured foes need a guard break.
  if(!breaker&&(e.kind!=='goblin'&&e.kind!=='lookout'&&e.kind!=='trial-hunter'||['lunge','charge','return','down'].includes(e.phase)))return 0;
  const duration=breaker?2250:600;
  this.resistance.set(index,{at:now,duration,until:now+duration+(e.kind==='guardian'?5000:e.kind==='patrol'?4000:3000)});
  return duration;
 }
 moonfang(index:number,e:Enemy,now:number){
  if(!['trial-beast','trial-hunter','boar','wolf','deer','goblin','lookout','patrol'].includes(e.kind)||!this.ready(index,e,now))return 0;
  this.resistance.set(index,{at:now,duration:600,until:now+3600});return 600;
 }
 duration(index:number,e:Enemy){const r=this.resistance.get(index);return r?.at===e.changedAt?r.duration:2250;}
 clear(index:number){this.resistance.delete(index);}
}

export function impactReaction(e:CombatEvent):EnemyReaction{return e.defeated?'defeat':e.armoured?'block':e.reaction??(e.amount>=34?'heavy':'light');}
export function hitRecoil(e:CombatEvent|undefined,now:number,reduced=false){
 if(!e||e.kind!=='impact'||e.strike==='decay'||e.defeated)return {lean:0,kick:0};
 const reaction=impactReaction(e),duration=reaction==='block'?130:reaction==='light'?180:320,age=now-e.at;
 if(age<0||age>=duration||reduced)return {lean:0,kick:0};
 const pulse=Math.sin(age/duration*Math.PI)*(1-age/duration*.45),weight=reaction==='block'?.18:reaction==='light'?.5:reaction==='heavy'?1:1.3;
 return {lean:-14*pulse*weight,kick:.14*pulse*weight};
}
