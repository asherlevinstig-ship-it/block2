import {perceptionView} from './perception';
import {enemyRecoveryRemaining,type Goblin} from './combat';
import {clearFootpath} from './camp-footwork';
type Reader={powers?:string;x:number;z:number;health:number;rideMode?:string};
export function battleInsightTargets(h:Reader,enemies:readonly Goblin[],now:number){
 const v=perceptionView(h,now);if(!v.insight||h.health<=0||h.rideMode&&h.rideMode!=='off')return [];
 const readings=v.insightFocus==='battlefield'?v.readings??[]:v.reading?[v.reading]:[];
 return readings.flatMap(r=>{if(now<r.at||now>=r.until)return [];const e=enemies[r.target];if(!e||e.health<=0||e.changedAt<r.at||Math.hypot(e.x-h.x,e.z-h.z)>v.range||!clearFootpath(h,e))return [];const remaining=Math.min(enemyRecoveryRemaining(e,now),r.until-now);return remaining>0?[{index:r.target,remaining,enemy:e,readingAt:r.at,credited:!!r.credited,strike:r.strike,next:r.next}]:[];});
}
export function battleInsightTarget(h:Reader,enemies:readonly Goblin[],now:number){return battleInsightTargets(h,enemies,now)[0];}
