import type {IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {innSupplyBlock} from './kingdom-inn';
import {innVisitorKinds,innVisitorOffers} from './inn-visitor-model';
import {routinePhase} from './resident-schedules';
/** A short opening shift, only until a usable room exists for a new cultural visit.
 * The existing Steward still chooses a rested, unlocked, affordable worker. */
export function innOpeningTask(d:IslandDevelopment,at:number){
 if(!hasIslandBuilding(d,'inn')||!hasIslandBuilding(d,'airship-dock')||innSupplyBlock(d)||d.inn?.rooms.some(r=>r.ready||r.guest))return;
 const current=d.inn?.merchant;if(current&&current.outcome==='offered'||at<(d.inn?.visitors?.nextAt??0))return;
 const seen=new Set(d.inn?.visitors?.history.map(v=>v.kind)??[]);if(current)seen.add(current.kind??'merchant');
 const cards=d.steward.cards?.filter(Boolean)??[],pending=innVisitorKinds.some(kind=>!seen.has(kind)&&(cards.length?(innVisitorOffers[kind].cards as readonly string[]).some(c=>cards.includes(c as any)):kind==='merchant'));
 if(!pending)return;
 const shift=routinePhase('day',at).phase==='work'?'day' as const:routinePhase('night',at).phase==='work'?'night' as const:undefined;
 if(!shift)return;
 return {job:'innkeeper' as const,priority:86,shift,minimumRest:60,reason:'Prepare the first Inn room for a visitor attracted by our philosophy.'};
}
