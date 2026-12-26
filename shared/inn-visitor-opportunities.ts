import type {IslandDevelopment} from './island-development';
import {islandCottages} from './island-development';
import {innStaff} from './kingdom-inn';
import {residentPresent} from './kingdom';
import {hasIslandBuilding} from './island-planning';
import {readFocusCards,type KingdomFocusId} from './kingdom-focus-model';
import {kingdomCashPosition} from './kingdom-finance';
import {schoolBusy} from './kingdom-school-model';
import {settlerDecision,settlerHome,type HouseholdVisit} from './household-settlement';
import {seededNpcPersonality} from './npc-decisions';
import {innVisitorKinds,innVisitorOffers,type InnVisitorKind,type InnVisitorTarget} from './inn-visitor-model';
import type {InnMerchant} from './inn-merchant-model';

export const innVisitorKind=(v:InnMerchant):InnVisitorKind=>v.kind??'merchant';
export const innVisitorOffer=(v:InnMerchant)=>innVisitorOffers[innVisitorKind(v)];
function target(d:IslandDevelopment,i:number):InnVisitorTarget{const w=d.residents[i];return {id:w.id,identity:w.citizen?.uid??w.id,name:w.citizen?.name??islandCottages[i].resident};}
export function visitorTrainingTarget(d:IslandDevelopment,kind:InnVisitorKind,at:number){
 if(kind==='scholar'){const i=innStaff(d,at);if(i<0)return;const w=d.residents[i];if((w.education?.skills.innkeeper??0)>56||(w.jobXP.innkeeper??0)>999996||schoolBusy(d,'resident',w.id,at))return;return target(d,i);}

}
export function visitorDefendersReady(d:IslandDevelopment){return hasIslandBuilding(d,'guard-post')&&d.residents.some((w,i)=>residentPresent(d,i)&&w.job==='guard'&&!!w.guard);}
export function visitorFamilyHome(d:IslandDevelopment,at:number){
 if(!d.population.startedAt||d.population.visit&&at<d.population.visit.endAt||d.population.startingCottage&&!d.population.startingCottage.arrivedAt)return;
 const home=settlerHome(d,d.population.households);return home&&settlerDecision(d,home.id,at).ok?home:undefined;
}
/** One unserved opportunity per supported culture; no generic replacement mid-visit. */
export function nextInnVisitor(d:IslandDevelopment,at:number){
 const cards=[...new Set((readFocusCards(d.steward.cards)??[]).filter((c):c is KingdomFocusId=>!!c))],seen=new Set(d.inn?.visitors?.history.map(v=>v.kind)??[]);
 const choices=innVisitorKinds.flatMap(kind=>{
  if(seen.has(kind))return [];
  const support=cards.filter(c=>(innVisitorOffers[kind].cards as readonly string[]).includes(c));if(!support.length)return [];
  const person=visitorTrainingTarget(d,kind,at);if(kind==='scholar'&&!person||kind==='veteran'&&(!visitorDefendersReady(d)||d.potions>997)||kind==='family'&&!visitorFamilyHome(d,at))return [];
  let tie=d.resources?.seed??0;for(const c of kind)tie=(Math.imul(tie,31)+c.charCodeAt(0))>>>0;
  return [{kind,card:support[0],...(person?{target:person}:{}),score:support.length,tie}];
 }).sort((a,b)=>b.score-a.score||a.tie-b.tie||a.kind.localeCompare(b.kind));
 if(choices[0])return choices[0];
 // Keep the original cardless first merchant for fresh/legacy kingdoms.
 if(!cards.length&&!seen.size)return {kind:'merchant' as const};
}
export function visitorEffectBlock(d:IslandDevelopment,v:InnMerchant,at:number,validateRoutes=true){
 const kind=innVisitorKind(v),offer=innVisitorOffer(v);
 if(kind==='merchant'&&d.survey.iron>993)return 'Iron storage is full.';
 if(kind==='scholar'){
  const w=d.residents.find(w=>w.id===v.target?.id&&(w.citizen?.uid??w.id)===v.target?.identity),i=w?d.residents.indexOf(w):-1;
  if(i<0||!residentPresent(d,i))return 'The resident this visitor came to help is no longer here.';
  const current=visitorTrainingTarget(d,kind,at);if(current?.identity!==v.target?.identity)return 'Your host is busy or has already mastered this lesson.';
 }
 if(kind==='veteran'&&(!visitorDefendersReady(d)||d.potions>997))return 'Prepare an equipped guard and room for two Healing Potions first.';
 if(kind==='family'&&(validateRoutes?!visitorFamilyHome(d,at):!settlerHome(d,d.population.households)||!!d.population.visit&&at<d.population.visit.endAt))return 'Prepare a free cottage, reliable meals and welcoming living conditions first.';
 if(offer.cost){const cash=kingdomCashPosition(d);if(cash.available-offer.cost<cash.payroll*2)return 'Keep your reserve and two paydays safe · Add kingdom gold first.';}
 return '';
}
/** Called only after all server checks; effects and payment share one profile save. */
export function applyVisitorEffect(d:IslandDevelopment,v:InnMerchant,at:number){
 const kind=innVisitorKind(v);
 if(kind==='merchant'){d.survey.iron+=6;return '6 iron ore delivered · −18 kingdom gold.';}
 if(kind==='veteran'){d.potions+=2;return '2 guard medicines delivered · −12 kingdom gold.';}
 if(kind==='family'){
  const home=visitorFamilyHome(d,at)!;
  const startAt=at+Math.max(60000,v.departAt-v.leaveAt+6000+45000);
  const visit:HouseholdVisit={home:home.id,startAt,decideAt:startAt+120000,endAt:startAt+180000,outcome:'visiting',reason:'Invited through the Inn · Looking for a welcoming home.',guests:['Iris','Moss'],personalities:['Iris','Moss'].map(n=>({...seededNpcPersonality('inn-family:'+at+':'+n),generosity:85,sociability:75}))};
  d.population.visit=visit;d.population.events=[...d.population.events,{at,kind:'visit' as const,reason:'Iris & Moss accepted an invitation to inspect '+home.name+'.',people:0,guests:visit.guests}].slice(-6);
  return 'Iris & Moss will arrive to inspect a cottage · Moving in is their choice.';
 }
 const w=d.residents.find(w=>w.id===v.target!.id&&(w.citizen?.uid??w.id)===v.target!.identity)!;
 const skill='innkeeper',xp=4;
 w.jobXP[skill]=Math.min(1000000,(w.jobXP[skill]??0)+xp);
 const e=w.education??={lastLessonAt:0,lessons:0,skills:{}};e.skills.innkeeper=(e.skills.innkeeper??0)+xp;e.lessons=Math.min(1000000,e.lessons+1);e.lastLessonAt=at;
 return v.target!.name+' learned +'+xp+' Innkeeping XP · −12 kingdom gold.';
}
