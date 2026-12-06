import {readPowers,type PowerBook} from './powers';
import {perceptionLevel,trainPerception,type PerceptionSource} from './perception-model';
type Observer={powers?:string;x?:number;z?:number;moving?:boolean;hitAt?:number;health?:number;rideMode?:string};
export function awardPerception(h:Observer,source:PerceptionSource,token:string,now:number){if(h.powers===undefined)return false;const b=readPowers(h.powers);if(!trainPerception(b.perception,source,token,now))return false;h.powers=JSON.stringify(b);return true;}
const cache=new WeakMap<object,{text:string|undefined;book:PowerBook}>();
function bookFor(h:Observer){const previous=cache.get(h);if(previous&&previous.text===h.powers)return previous.book;const book=readPowers(h.powers??'');cache.set(h,{text:h.powers,book});return book;}
export function perceptionView(h:Observer,now:number){const b=bookFor(h),level=perceptionLevel(b.perception.xp),s=b.stillwater,f=s.focus;
 const undisturbed=!!f&&b.learned.includes('stillwater')&&s.learned.includes('perfect')&&s.active==='perfect'&&(b.effects.stillwater??0)>now&&now>=f.at&&!h.moving&&(h.health??100)>0&&(!h.rideMode||h.rideMode==='off')&&(h.hitAt??0)<=f.hitAt&&Math.hypot((h.x??Infinity)-f.x,(h.z??Infinity)-f.z)<=.15;
 const charging=undisturbed?Math.max(0,2000-(now-f!.at)):0,bonus=undisturbed&&!charging?Math.min(8,4+Math.floor(s.perfectCatches/10)):0,effective=Math.min(108,level+bonus);
 return {level,xp:b.perception.xp,next:level>=100?40000:4*(level+1)**2,sources:b.perception.sources,bonus,effective,charging,focused:bonus>0,range:effective>0?Math.min(20,8+effective*.4):0,insight:b.perception.insight,insightAt:b.perception.insightAt,reading:b.perception.reading,readings:b.perception.readings,insightCounters:b.perception.insightCounters,insightFocus:b.perception.insightFocus,insightFocusAt:b.perception.insightFocusAt};
}
export function refreshPerceptionFocus(h:Observer,now:number,enemies?:ReadonlyArray<{health:number;phase:string;changedAt:number}>){
 if(h.powers===undefined)return;const b=bookFor(h);if(!b.stillwater.focus&&!b.perception.reading)return;let changed=false;
 if(b.stillwater.focus){const v=perceptionView(h,now);if(!v.focused&&!v.charging){delete b.stillwater.focus;changed=true;}}
 const p=b.perception,readings=p.insightFocus==='battlefield'?p.readings??[]:p.reading?[p.reading]:[];
 const valid=readings.filter(r=>{const e=enemies?.[r.target];return !(now>=r.until||now<r.at||(h.health??100)<=0||h.rideMode&&h.rideMode!=='off'||enemies&&(!e||e.health<=0||['down','return','reserve'].includes(e.phase)||['tell','charge','lunge'].includes(e.phase)&&e.changedAt>r.at));});
 if(valid.length!==readings.length){if(p.insightFocus==='battlefield')p.readings=valid;if(valid[0])p.reading=valid[0];else delete p.reading;changed=true;}
 if(changed)h.powers=JSON.stringify(b);
}
