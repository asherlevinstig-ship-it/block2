import {readRace} from './dragon-race';
import {readBond} from './dragon-bond-model';
import {readCompanion,setCompanion,rookPosition,dragonSummonMs,type CompanionOwner} from './dragon-companion';
import {dragonEvolutionProgress} from './dragon-evolution-model';
export function dragonEvolutionStatus(h:CompanionOwner&{hitAt?:number},now=Date.now()){
 const d=readCompanion(h),bond=readBond(d?.bond);bond.races=Math.max(bond.races,readRace(h.dragonRace).history.length);const progress=dragonEvolutionProgress(bond);let reason='';
 if(!d)reason='Receive your Dragon Orb from Rook first.';
 else if(!progress.next)reason='Your dragon has reached its final evolution.';
 else if(!progress.earned)reason='Keep exploring and racing to meet every requirement.';
 else if((h.health??100)<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)reason='Dismount and finish your activity before evolving.';
 else if(Math.hypot(h.x-rookPosition.x,h.z-rookPosition.z)>3.5)reason='Visit Rook at Drake’s Perch.';
 else if(!d.summoned||Math.hypot(d.summoned.x-h.x,d.summoned.z-h.z)>8)reason='Summon your dragon beside Rook.';
 else if(now<(d.summonAt??0)+dragonSummonMs)reason='Let your dragon finish taking shape.';
 else if(h.hitAt&&now-h.hitAt<5000)reason='Get clear of combat before the evolution ritual.';
 else if(progress.bond.evolvedAt&&now-progress.bond.evolvedAt<6000)reason='Let this evolution finish before beginning another.';
 return {...progress,ready:!reason,reason};
}
export function evolveDragon(h:CompanionOwner&{hitAt?:number},id:unknown,now=Date.now()){
 const q=dragonEvolutionStatus(h,now);if(!q.ready)return {ok:false,message:q.reason};if(!q.next||id!==q.next.id)return {ok:false,message:'Choose your dragon’s next evolution.'};
 const d=readCompanion(h)!,b=q.bond;b.evolution=q.next.id;b.evolvedAt=now;b.evolutionEvent={at:now,form:q.next.id};d.bond=b;setCompanion(h,d);return {ok:true,message:d.name+' evolved into '+q.next.name+'! '+q.next.perk,form:q.next.id};
}
