import {noteBondMend} from './bond-evolution';
import {familiarBook,bondSide,bondingLevel,kindredStatus,kindredBlock,type FamiliarKind} from './familiar-model';
import {dawnGrove,newKindred} from './kindred-model';
import {saveFamiliarProgress} from './wolf-awakening';
import {walkable} from './world';
import {transforming} from './transformation-model';
export {dawnGrove} from './kindred-model';
export const kindredApproachMs=7000;
export type KindredHero={combatLoot?:string;powers?:string;fishCollection?:string;x:number;z:number;health:number;rideMode?:string;swordDrawn?:boolean;castAt?:number;woodcutTree?:string;combatEvent?:string;hitAt?:number;swingAt?:number;dodgeAt?:number;sprint?:boolean};
function learned(h:KindredHero){try{return JSON.parse(h.powers??'null')?.learned?.includes('kindred')===true;}catch{return false;}}
export function kindredTarget(h:{x:number;z:number;heading?:number;combatLoot?:string},now:number){
 const b=familiarBook(h),r=b.kindred?.ritual;
 if(r&&['waiting','choice'].includes(r.stage)&&!b.kindred?.lesson&&b.active===r.kind&&Math.hypot(h.x-dawnGrove.x,h.z-dawnGrove.z)<9){const t=Math.max(0,Math.min(1,(now-r.at)/5500)),ease=t*t*(3-2*t),dx=r.x-dawnGrove.x,dz=r.z-dawnGrove.z,d=Math.max(.01,Math.hypot(dx,dz));return {x:dawnGrove.x+dx/d*Math.max(0,d-1.3)*ease,z:dawnGrove.z+dz/d*Math.max(0,d-1.3)*ease};}
 const c=b.kindred?.command;if(c?.mode==='stay'&&c.kind===b.active&&Math.hypot(h.x-c.x,h.z-c.z)<=32)return {x:c.x,z:c.z};
 const a=(h.heading??0)*Math.PI/180,target={x:h.x-Math.sin(a)*1.8+Math.cos(a)*.7,z:h.z-Math.cos(a)*1.8-Math.sin(a)*.7};return walkable(target.x,target.z)?target:{x:h.x,z:h.z};
}
export function kindredAcceptBlock(h:KindredHero,now:number){if(bondSide(h)!=='light')return 'Kindred Keeper requires the Light oath.';const reason=kindredBlock(h);if(reason)return reason;if(h.health<=0||h.rideMode&&h.rideMode!=='off'||h.castAt||h.woodcutTree||h.swordDrawn||transforming(h,now))return 'Meet your companion calmly, on foot with your weapon sheathed.';if(Math.hypot(h.x-dawnGrove.x,h.z-dawnGrove.z)>dawnGrove.radius)return 'Return to the Dawn Grove to accept Kindred Keeper.';const b=familiarBook(h);if(!b.kindred?.ritual||b.kindred.ritual.stage!=='choice'||!b.owned[b.kindred.ritual.kind])return 'Let your companion approach and choose you first.';return '';}
export function acceptKindred(h:KindredHero,now:number){const b=familiarBook(h),k=b.kindred??=newKindred();b.active=k.ritual!.kind;k.acceptedAt=now;k.command={mode:'follow',kind:b.active,x:h.x,z:h.z,at:now};k.lesson={stage:'follow',followAt:0,stayAt:0,helpAt:0,completedAt:0};saveFamiliarProgress(h,b);}
/** Same cost, healing and cooldown as the hotbar. Help mode never heals while away or mounted. */
export function kindredMend(h:KindredHero,now:number){const b=familiarBook(h);if(!learned(h)||bondSide(h)!=='light'||!b.active||!b.owned[b.active]||h.health<=0||h.health>=100||h.rideMode&&h.rideMode!=='off'||transforming(h,now))return 0;const target=kindredTarget(h,now);if(Math.hypot(target.x-h.x,target.z-h.z)>6)return 0;
 let p:any;try{p=JSON.parse(h.powers!);}catch{return 0;}if((p.cooldowns?.kindred??0)>now)return 0;const amount=Math.min(100-h.health,12+Math.min(16,(bondingLevel(b.xp)-1)*4));h.health+=amount;b.xp=Math.min(1000000,b.xp+2);saveFamiliarProgress(h,b);p.effects??={};p.cooldowns??={};p.uses??={};p.effects.kindred=now+1500;p.cooldowns.kindred=now+30000;p.uses.kindred=(p.uses.kindred??0)+1;h.powers=JSON.stringify(p);noteBondMend(h,amount,now);return amount;}
export function kindredAction(h:KindredHero,p:{action?:unknown;command?:unknown},now:number):{ok:boolean;message:string}|undefined{
 if(p.action!=='begin-kindred'&&p.action!=='familiar-command')return;
 const fail=(message:string)=>({ok:false,message});
 if(bondSide(h)!=='light')return fail('Companion commands and Kindred Keeper require the Light oath.');
 if(h.health<=0||h.rideMode&&h.rideMode!=='off'||h.castAt||h.woodcutTree||transforming(h,now))return fail('Finish your activity and approach your companion on foot.');
 const b=familiarBook(h);
 if(p.action==='begin-kindred'){
  if(learned(h))return fail('Kindred Keeper is already yours. Use Follow, Stay or Help.');
  if(!kindredStatus(h).baseReady)return fail(kindredBlock(h));
  const gap=Math.hypot(h.x-dawnGrove.x,h.z-dawnGrove.z);if(gap>6.5||gap<2.8||h.swordDrawn)return fail('Stand on an outer Dawn Grove stone with your sword sheathed.');
  const k=b.kindred??=newKindred();if(k.ritual?.stage==='waiting')return fail('Wait calmly. Your companion is choosing you.');
  const kind=b.active??Object.keys(b.owned)[0] as FamiliarKind;if(!kind||!b.owned[kind])return fail('Call one of your bonded familiars first.');b.active=kind;k.ritual={stage:'waiting',kind,at:now,x:h.x,z:h.z,hitAt:h.hitAt??0};saveFamiliarProgress(h,b);return {ok:true,message:'Give your companion space. Stay still and let it come to you.'};
 }
 if(!learned(h)||!b.active||!b.owned[b.active])return fail('Accept Kindred Keeper and call your familiar before giving commands.');
 if(!['follow','stay','help'].includes(String(p.command)))return fail('Choose Follow, Stay or Help.');
 const k=b.kindred??=newKindred();if(k.command&&now-k.command.at<500)return fail('Give your companion a moment to respond.');
 if(p.command==='stay'){const at=kindredTarget(h,now);if(Math.hypot(at.x-h.x,at.z-h.z)>6)return fail('Come closer to your companion before asking it to stay.');k.command={mode:'stay',kind:b.active,x:at.x,z:at.z,at:now};}else k.command={mode:p.command as 'follow'|'help',kind:b.active,x:h.x,z:h.z,at:now};
 const lesson=k.lesson;if(lesson&&lesson.stage===p.command){if(p.command==='follow'){lesson.followAt=now;lesson.stage='stay';}else if(p.command==='stay'){lesson.stayAt=now;lesson.stage='help';}else{lesson.helpAt=lesson.completedAt=now;lesson.stage='done';}}
 saveFamiliarProgress(h,b);const amount=p.command==='help'?kindredMend(h,now):0;
 return {ok:true,message:p.command==='follow'?'Your companion follows you.':p.command==='stay'?'Your companion stays here. It will rejoin if you travel far away.':amount?'Companion Mend · +'+amount+' HP · +2 Bonding XP':'Help enabled · Your companion follows and uses Mend when you are hurt. Mend shares the hotbar’s 30s cooldown.'};
}
export function advanceKindred(h:KindredHero,now:number){const b=familiarBook(h),k=b.kindred;if(!k)return;let dirty=false;
 const r=k.ritual;if(r?.stage==='waiting'){if(!kindredStatus(h).baseReady||h.health<=0||h.rideMode&&h.rideMode!=='off'||h.swordDrawn||h.castAt||h.woodcutTree||(h.hitAt??0)>r.hitAt||h.sprint||b.active!==r.kind||Math.hypot(h.x-r.x,h.z-r.z)>1.2){r.stage='cancelled';dirty=true;}else if(now-r.at>=kindredApproachMs){r.stage='choice';k.offeredAt=now;dirty=true;}}
 if(k.command&&(h.health<=0||k.command.kind!==b.active||k.command.mode==='stay'&&Math.hypot(h.x-k.command.x,h.z-k.command.z)>32)){if(b.active)k.command={mode:'follow',kind:b.active,x:h.x,z:h.z,at:now};else delete k.command;dirty=true;}
 if(dirty)saveFamiliarProgress(h,b);if(k.command?.mode==='help'&&h.health>0&&h.health<100&&h.rideMode==='off')kindredMend(h,now);
}
