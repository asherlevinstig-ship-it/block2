export type SwordOutcome='hit'|'blocked'|'miss'|'out-of-range'|'interrupted'|'cancelled'|'target-gone'|'evaded'|'wrong-target';
export type SwordFeedback={at:number;swingAt:number;outcome:SwordOutcome;amount:number;strong:boolean};
export function readSwordFeedback(raw:any):SwordFeedback|undefined{if(!raw||!['hit','blocked','miss','out-of-range','interrupted','cancelled','target-gone','evaded','wrong-target'].includes(raw.outcome)||!['at','swingAt','amount'].every(k=>typeof raw[k]==='number'&&Number.isFinite(raw[k])&&raw[k]>=0)||raw.amount>65535)return;return {at:raw.at,swingAt:raw.swingAt,outcome:raw.outcome,amount:raw.amount,strong:raw.strong===true};}
export function swordOutcomeText(f:SwordFeedback){return f.outcome==='wrong-target'?'Riposte must target the attacker you dodged':f.outcome==='blocked'?'Shield deflected · Flank or break its guard':f.outcome==='out-of-range'?'Out of reach · Move closer':f.outcome==='interrupted'?'Attack interrupted':f.outcome==='cancelled'?'Swing cancelled':f.outcome==='target-gone'?'Target unavailable':f.outcome==='evaded'?'Target dodged':f.outcome==='miss'?'Miss · No target in reach':'';}
// Rendering only: never alters simulation time, cooldowns, damage or movement.
export class ImpactPosePause{
 private token='';private initialized=false;private until=0;private swing=0;private pose=0;
 sample(feedback:SwordFeedback|undefined,swingAt:number,impact:number,now:number,reduced:boolean,cancelled=false){
  const token=feedback?feedback.swingAt+':'+feedback.at+':'+feedback.outcome:'';
  if(!this.initialized){this.initialized=true;this.token=token;}
  else if(token!==this.token){this.token=token;if(feedback?.outcome==='hit'&&feedback.strong&&feedback.swingAt===swingAt&&now-feedback.at>=0&&now-feedback.at<220&&!reduced&&!cancelled){this.until=now+55;this.swing=swingAt;this.pose=impact;}}
  if(reduced||cancelled||this.swing!==swingAt)this.until=0;
  return now<this.until?this.pose:now-swingAt;
 }
}
