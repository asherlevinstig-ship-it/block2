import {visitorPurposeNames} from './visitor-attractions';
import type {IslandDevelopment} from './island-development';
import {visitorGoods,visitorDemand} from './capital-visitors';
import {visitReasonText} from './visitor-intentions';
import {residentProduct} from './shop-products-model';
import {householdGuestNames,householdVisitStatus} from './household-settlement';
import {merchantVisitStatus} from './kingdom-merchant-visit';

export type KingdomGuestEntry={at:number;name:string;kind:string;status:string;detail:string;spent:number};
/** A read-only view of real visits. Household purchases and player trades are not tourism. */
export function kingdomGuestReport(d:IslandDevelopment,now:number){
 const recent=(at:number)=>at<=now&&now-at<=1800000;
 const entries:KingdomGuestEntry[]=d.visitors.receipts.filter(r=>recent(r.at)&&(r.source==='capital'||r.source==='resident')).map(r=>({
  at:r.at,name:r.name,kind:r.source==='resident'?(r.store==='tavern'&&r.note==='After-work supper'?'Local resident':'Travelling resident'):r.purpose?visitorPurposeNames[r.purpose]:'Capital shopper',
  status:r.outcome==='bought'?'Bought '+(residentProduct(r.good)?.name??visitorGoods.find(g=>g.id===r.store)!.name):({crowded:'Terrace full',empty:'Left empty-handed: sold out',expensive:'Left: price over budget',closed:'Left: shop closed',unreachable:'Left: walking route blocked',full:'Sale paused: income storage full',pending:'Browsing'}[r.outcome]),
  detail:[r.referredBy?'Recommended by '+r.referredBy:'',r.note??(r.reason?visitReasonText[r.reason]:''),r.maker?'Made by '+r.maker.name:'',r.settlement?({considering:'Considering a move',stayed:'Staying in their home kingdom',moving:'Travelling here to settle',arrived:'Settled here'}[r.settlement]+(r.settlementReason?': '+r.settlementReason:'')):''].filter(Boolean).join(' · '),spent:r.outcome==='bought'?r.gold:0
 }));
 for(const review of d.inn?.reviews??[])if(recent(review.at))entries.push({at:review.at,name:review.name,kind:'Inn guest',status:'Checked out · '+review.score+'/5',detail:review.reason,spent:review.paid});
 for(const e of d.population.events)if(recent(e.at)&&['arrival','departure','declined'].includes(e.kind))entries.push({at:e.at,name:e.guests?.join(' & ')??'A household',kind:'Settlement',status:e.kind==='arrival'?'Chose to settle · +'+e.people+' residents':e.kind==='declined'?'Declined to settle':'Left the kingdom',detail:e.reason,spent:0});
 const here:KingdomGuestEntry[]=d.visitors.active.filter(v=>v.arrivalAt<=now&&now<v.endAt).map(v=>({at:v.arrivalAt,name:v.name,kind:v.purpose?visitorPurposeNames[v.purpose]:'Capital shopper',status:v.outcome==='pending'?(now<v.buyAt?'Walking to shop and browsing':'Browsing; awaiting checkout'):v.outcome==='bought'?v.square&&now<v.square.leaveAt?(now<v.square.arriveAt?'Walking to the village square':'Eating bread in the square'):v.lodging?(now<v.lodging.checkInAt?'Walking to the Inn':now<v.lodging.checkoutAt?'Staying at the Inn':'Checked out · Returning to the dock'):'Returning to the dock':'Returning to the dock',detail:(v.referredBy?'Recommended by '+v.referredBy+'. ':'')+(v.reason?visitReasonText[v.reason]:'Visiting the shops'),spent:v.paid+(v.lodging?.paid??0)}));
 const visit=d.population.leaving&&now>=d.population.leaving.startAt&&now<d.population.leaving.endAt?d.population.leaving:d.population.visit;
 if(visit&&now>=visit.startAt&&now<visit.endAt){here.push({at:visit.startAt,name:householdGuestNames(visit).join(' & '),kind:'Prospective household',status:householdVisitStatus(visit,now),detail:visit.reason,spent:0});}
 const route=d.merchantRoute,captain=route?.captain,trip=captain?.visit;
 if(route&&trip&&now>=trip.startedAt&&now<trip.endAt)here.push({at:trip.startedAt,name:route.name,kind:'Visiting trader',status:merchantVisitStatus(captain,now),detail:'Personal shopping uses the captain’s own purse.',spent:trip.paid});
 // The captain's current durable receipt is separate from capital/resident receipts.
 if(route&&trip&&trip.outcome!=='pending'&&recent(trip.buyAt))entries.push({at:trip.buyAt,name:route.name,kind:'Visiting trader',status:trip.outcome==='bought'?'Bought '+visitorGoods.find(g=>g.id===trip.store)!.name:'No purchase: '+trip.outcome,detail:trip.reason,spent:trip.paid});
 entries.sort((a,b)=>b.at-a.at||a.name.localeCompare(b.name));
 const demand=visitorDemand(d,now);
 return {here,entries:entries.slice(0,8),spent:entries.reduce((n,e)=>n+e.spent,0),nextWaveAt:d.visitors.nextWaveAt,expected:demand.size,blocker:demand.reason};
}
