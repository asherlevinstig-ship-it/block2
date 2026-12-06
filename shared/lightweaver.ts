import {lightweaverLectern,weaverStudyMs,weaverReady,weaverScore,wardHeld,bladeHeld,prismHeld,weaverState} from './lightweaver-progression';
import {readPowers,type PowerOwner} from './powers';
import {allegiance} from './allegiance';
import {lightweaverForms,lightweaverCooldownMs,type LightweaverForm} from './lightweaver-model';
import {standingHeight,walkable,indoors,inDungeon} from './world';
import {transforming} from './transformation-model';import {wolfForm} from './familiar-model';
/** A shared visual study. No ability is learned, no stats are granted and no combat effects are applied. */
export function manifestLightweaver(h:PowerOwner,kind:unknown,now=Date.now()){
 if(typeof kind!=='string'||!lightweaverForms.includes(kind as LightweaverForm)||!Number.isSafeInteger(now)||now<=0)return {ok:false,message:'Choose a blade, shield or construct.'};
 if(allegiance(h).side!=='light')return {ok:false,message:'Lightweaver belongs to the Light oath.'};
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||indoors(h.x,h.z)||inDungeon(h.x,h.z)||transforming(h,now)||wolfForm(h,now))return {ok:false,message:'Stand safely outdoors, dismount and finish your activity to manifest light.'};
 if([h.hitAt,h.swingAt,h.pvpAt].some(t=>!!t&&now-t!<3000))return {ok:false,message:'Finish fighting before studying a manifestation.'};
 const b=readPowers(h.powers);if(prismHeld(b.weaver,now))return {ok:false,message:'Release Prismatic Construct before studying or practising.'};if(bladeHeld(b.weaver,now))return {ok:false,message:'Release Luminous Blade before studying or practising.'};if(wardHeld(b.weaver,now))return {ok:false,message:'Release Floating Ward before casting another manifestation.'};if(b.lightweaver&&now-b.lightweaver.at<lightweaverCooldownMs)return {ok:false,message:'Let the current light settle before manifesting again.'};
 const heading=(h.heading??0)*Math.PI/180,x=h.x+Math.sin(heading)*1.9,z=h.z+Math.cos(heading)*1.9;
 if(!walkable(h.x,h.z)||!walkable(x,z)||indoors(x,z)||Math.abs(standingHeight(x,z)-standingHeight(h.x,h.z))>1.1)return {ok:false,message:'Face an open patch of ground to give the pattern room to form.'};
 delete b.weaver.studyWork;if(Math.hypot(h.x-lightweaverLectern.x,h.z-lightweaverLectern.z)<=4.5)b.weaver.practiceWork={at:now,x:h.x,z:h.z,hitAt:h.hitAt??0,kind:kind as LightweaverForm};b.lightweaver={kind:kind as LightweaverForm,at:now,x,z,heading:h.heading??0};h.powers=JSON.stringify(b);h.swordDrawn=false;h.moving=false;h.walkVX=h.walkVZ=0;
 return {ok:true,message:'Light is taking shape · '+(kind==='blade'?'Luminous Blade':kind==='shield'?'Floating Ward':'Prismatic Construct')+'.'};
}

export function studyLightweaver(h:PowerOwner,now=Date.now()){
 const b=readPowers(h.powers);if(allegiance(h).side!=='light')return {ok:false,message:'These lessons require the Light oath.'};
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||transforming(h,now)||wolfForm(h,now)||[h.hitAt,h.swingAt,h.pvpAt].some(t=>!!t&&now-t!<3000)||Math.hypot(h.x-lightweaverLectern.x,h.z-lightweaverLectern.z)>3.2)return {ok:false,message:'Visit the Lightweaver lectern beside Hearthgate’s entrance and finish your activity.'};
 if(prismHeld(b.weaver,now))return {ok:false,message:'Release Prismatic Construct before studying or practising.'};if(bladeHeld(b.weaver,now))return {ok:false,message:'Release Luminous Blade before studying or practising.'};if(wardHeld(b.weaver,now))return {ok:false,message:'Release Floating Ward before studying.'};if(b.weaver.study===3)return {ok:false,message:'All three lessons are learned. Practise stable manifestations beside the lectern.'};if(b.weaver.studyWork)return {ok:false,message:'You are already studying. Stay still until the lesson is complete.'};delete b.weaver.practiceWork;b.weaver.studyWork={at:now,x:h.x,z:h.z,hitAt:h.hitAt??0};h.powers=JSON.stringify(b);h.swordDrawn=false;h.moving=false;h.walkVX=h.walkVZ=0;return {ok:true,message:'Studying for 8 seconds · Stay still. Movement or damage interrupts the lesson.'};
}
export function advanceLightweaver(h:Pick<PowerOwner,'x'|'z'|'health'>&Partial<PowerOwner>,now:number){
 const current=weaverState(h);if(!current.studyWork&&!current.practiceWork&&!current.ward&&!current.blade&&!current.prism)return;const b=readPowers(h.powers??''),w=b.weaver;let changed=false;
 const steady=(p:{x:number;z:number;hitAt:number})=>h.health>0&&h.rideMode==='off'&&!h.castAt&&!h.woodcutTree&&!h.swordDrawn&&!h.moving&&(h.hitAt??0)===p.hitAt&&Math.hypot(h.x-p.x,h.z-p.z)<=.5&&allegiance(h).side==='light'&&!transforming(h,now)&&!wolfForm(h,now);
 if(w.studyWork){if(!steady(w.studyWork)){delete w.studyWork;changed=true;}else if(now-w.studyWork.at>=weaverStudyMs){w.study=Math.min(3,w.study+1);delete w.studyWork;changed=true;}}
 if(w.practiceWork){if(!steady(w.practiceWork)){delete w.practiceWork;changed=true;}else if(now-w.practiceWork.at>=2600){w.practice=Math.min(1e8,w.practice+1);if(!w.forms.includes(w.practiceWork.kind))w.forms.push(w.practiceWork.kind);delete w.practiceWork;changed=true;}}
 if(w.ward&&(h.health<=0||h.rideMode!=='off'||allegiance(h).side!=='light'||w.ward.until<=now||w.ward.capacity<=0||now-w.ward.at<2600&&(h.hitAt??0)>=w.ward.at)){delete w.ward;changed=true;}
 if(w.blade&&(h.health<=0||h.rideMode!=='off'||allegiance(h).side!=='light'||w.blade.until<=now||transforming(h,now)||wolfForm(h,now)||now-w.blade.at<2600&&(h.hitAt??0)>=w.blade.at)){delete w.blade;changed=true;}
 if(w.prism&&(h.health<=0||h.rideMode!=='off'||allegiance(h).side!=='light'||w.prism.until<=now||w.prism.health<=0||Math.hypot(h.x-w.prism.x,h.z-w.prism.z)>18||transforming(h,now)||wolfForm(h,now)||now-w.prism.at<2600&&(h.hitAt??0)>=w.prism.at)){delete w.prism;changed=true;}
 const score=weaverScore(w);if(b.counts.lightweaver!==score){b.counts.lightweaver=score;changed=true;if(weaverReady(w)&&!b.learned.includes('lightweaver'))b.event={id:'lightweaver',kind:'offered',at:now};}
 if(changed)h.powers=JSON.stringify(b);
}
