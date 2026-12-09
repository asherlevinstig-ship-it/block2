import {awakeningEvent,citizenClasses,type CitizenClass} from './citizen-awakening-model';
import type {CitizenLife} from './citizen-life-model';

/** Presentation only: every timestamp comes from a committed citizen or guard view. */
export type CitizenPowerSignal={id:string;class:CitizenClass;awakenedAt:number;lastUsedAt:number;activeUntil:number};
export function citizenPowerSignal(life:CitizenLife|undefined):CitizenPowerSignal|undefined{
 const a=life?.awakening;return life&&a?.class?{id:life.id,class:a.class,awakenedAt:a.awakenedAt,lastUsedAt:a.lastUsedAt,activeUntil:a.activeUntil}:undefined;
}
export function citizenPowerActive(s:CitizenPowerSignal,job:string,working:boolean,now:number){
 if(now<s.awakenedAt||!s.lastUsedAt||now<s.lastUsedAt)return false;
 return s.class==='warrior'?working&&now-s.lastUsedAt<1200:working&&awakeningEvent(job)===citizenClasses[s.class].event&&now<s.activeUntil;
}
/** No saved awakenings replay on join, after tab suspension or after leaving the scene. */
export class CitizenAwakeningWitness{
 private seen=new Map<string,number>();
 constructor(private since:number){}
 suspend(now:number){this.since=Math.max(this.since,now);}
 observe(s:CitizenPowerSignal,now:number){
  if(s.awakenedAt<this.since||s.awakenedAt>now||now-s.awakenedAt>=4800||this.seen.get(s.id)===s.awakenedAt)return false;
  this.seen.delete(s.id);this.seen.set(s.id,s.awakenedAt);
  if(this.seen.size>512)this.seen.delete(this.seen.keys().next().value!);
  return true;
 }
}
