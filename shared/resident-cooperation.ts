import {philosophyDecisionBias} from './kingdom-focus-model';
import {rememberedFavour} from './resident-favour';
import {ensureResidentLife} from './citizen-lives';
import type {IslandDevelopment} from './island-development';
import {islandCottages,islandCottageDoor,islandCottageSites} from './island-development';
import {residentPresent} from './kingdom';
import {residentPersonality} from './resident-personality';
import {residentRoutine} from './resident-schedules';
import {residentLifePlan,residentLifeTargetSafe,residentLifeWalkTime} from './resident-life';
import {residentPath,pointOnResidentPath} from './resident-navigation';
import {residentTarget,residentStatus} from './resident-jobs';
import {timberStorage} from './construction-supply';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {residentMealBreak} from './island-food';
import {activeChildCare} from './citizen-families-model';
import {activeHomeMove} from './citizen-residence';
import {schoolBusy} from './kingdom-school-model';
import {chooseNpcAction} from './npc-decisions';
import {emotionalResidentId,noteResidentEmotionalEncounter} from './resident-emotions';
import {noteFriendshipFavour} from './resident-friendships';
import {residentName} from './resident-migration-model';
import type {CooperationPoint,TimberHelp} from './resident-cooperation-model';
const routeCache=new Map<string,CooperationPoint[]|null>();
const distance=(path:CooperationPoint[])=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i].x,p.z-path[i].z),0),travel=(path:CooperationPoint[])=>Math.max(12000,Math.min(40000,Math.ceil(distance(path)/1.8*1000)));
function route(d:IslandDevelopment,a:CooperationPoint,b:CooperationPoint){const key=JSON.stringify([a,b,d.resources,islandCottageSites(d).map((c,i)=>[c.x,c.z,c.rotation,d.cottages[i].builtAt>0]),d.projects.map(p=>[p.id,p.x,p.z,p.rotation]),d.population.housing?.homes,d.paths,d.shields.pillars.map(p=>[p.x,p.z])]);if(routeCache.has(key))return routeCache.get(key)??undefined;const p=residentPath(d,a,b),found=p.length>0&&Math.hypot(p.at(-1)!.x-b.x,p.at(-1)!.z-b.z)<2?p:undefined;if(routeCache.size>=128)routeCache.delete(routeCache.keys().next().value!);routeCache.set(key,found??null);return found;}
function available(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(!w||!residentPresent(d,i)||w.migration==='departing'||w.migration==='arriving'&&at-w.migrationAt<60000||w.movePlan||foreignShoppingAway(w,at)||activeChildCare(d,w.citizen?.uid,at)||activeHomeMove(d,w.citizen?.uid)||schoolBusy(d,'resident',w.id,at)||residentMealBreak(d,i,at)||w.restBreak&&at<w.restBreak.until||w.shopping&&at<w.shopping.endAt||w.furnishing?.trip&&at<w.furnishing.trip.endAt&&['pending','bought'].includes(w.furnishing.trip.outcome))return false;return w.hunger>=55&&w.rest>=60&&residentRoutine(d,i,at).phase!=='sleep';}
/** Reserve this just-harvested batch only when a willing, available helper can really reach it. */
export function offerTimberHelp(h:{wood:number},d:IslandDevelopment,i:number,at:number,tree:string,harvestPoint:CooperationPoint,amount:number){const pickup=[{x:harvestPoint.x+1.2,z:harvestPoint.z},{x:harvestPoint.x-1.2,z:harvestPoint.z},{x:harvestPoint.x,z:harvestPoint.z+1.2},{x:harvestPoint.x,z:harvestPoint.z-1.2}].find(p=>residentLifeTargetSafe(d,p));const w=d.residents[i],s=d.cooperation;if(!d.steward.enabled||s?.job||at<(s?.nextAt??0)||!Number.isSafeInteger(amount)||amount<=0||amount>h.wood||w.rest>55||w.rest<20||!pickup)return false;
 const depot=timberStorage(d);let haul:CooperationPoint[]|undefined;
 const choices=d.residents.flatMap((other,j)=>{if(i===j||!available(d,j,at)||d.steward.locks.includes(other.id)||s?.events.some(e=>e.helper===other.id&&at-e.at<300000))return [];const favour=rememberedFavour(d,j,i,at),traits=residentPersonality(d,j),bond=d.friendships.bonds.find(b=>b.a===w.id&&b.b===other.id||b.b===w.id&&b.a===other.id)?.score??0;if(bond<20&&traits.generosity<70&&!favour||traits.caution>=70&&(other.hunger<70||other.rest<75))return [];
  const waiting=other.job==='wood'&&residentStatus(d,j,h.wood,at).startsWith('Waiting')||other.job==='build'&&residentStatus(d,j,h.wood,at).startsWith('Waiting');if(other.job!=='rest'&&!waiting)return [];
  const chosen=chooseNpcAction(traits,[{key:'help',value:true,base:20+philosophyDecisionBias(d.steward.cards,traits,'help'),need:(55-w.rest)*.5,relationship:bond*.4+(favour?.bonus??0),weights:{generosity:25,caution:-8,diligence:2},reason:favour?.reason??'Helping a tired neighbour carry timber'},{key:'keep',value:false,base:45,weights:{diligence:8,ambition:5,caution:8},reason:'Keeping my own responsibilities'}],at);if(!chosen?.opportunity.value)return [];
  const plan=other.job==='rest'?residentLifePlan(d,j,at):undefined,home=islandCottageDoor(islandCottageSites(d)[j]),from=plan?pointOnResidentPath(residentPath(d,plan.origin,plan.target),Math.max(0,Math.min(1,(at-plan.startedAt)/residentLifeWalkTime))):other.job==='wood'?residentTarget(d,j,'wood'):home;
  const origin=residentLifeTargetSafe(d,from)?from:[{x:from.x+1.2,z:from.z},{x:from.x-1.2,z:from.z},{x:from.x,z:from.z+1.2}].find(p=>residentLifeTargetSafe(d,p));if(!origin)return [];const approach=route(d,origin,pickup),back=route(d,depot,origin);haul??=route(d,pickup,depot);if(!approach||!back||!haul)return [];const pickupAt=at+travel(approach)+1000,deliveredAt=pickupAt+travel(haul)+1000,finishedAt=Math.max(at+60000,deliveredAt+travel(back));if(finishedAt-at>180000||residentRoutine(d,j,at).next<finishedAt)return [];
  return [{j,score:chosen.score,reason:favour?.reason??(bond>=20?'Helping a friend who needs a rest.':'Happy to help a tired neighbour.'),from:{x:origin.x,z:origin.z},pickupAt,deliveredAt,finishedAt}];}).sort((a,b)=>b.score-a.score||a.j-b.j),best=choices[0];if(!best)return false;
 ensureResidentLife(d,i,at);ensureResidentLife(d,best.j,at);const helper=d.residents[best.j],job:TimberHelp={id:'timber:'+w.id+':'+at,helper:helper.id,recipient:w.id,helperIdentity:emotionalResidentId(d,best.j),recipientIdentity:emotionalResidentId(d,i),helperName:residentName(d,best.j,islandCottages[best.j].resident),recipientName:residentName(d,i,islandCottages[i].resident),tree,amount,startedAt:at,pickupAt:best.pickupAt,deliveredAt:best.deliveredAt,finishedAt:best.finishedAt,from:best.from,pickup:{...pickup},depot:{x:depot.x,z:depot.z},delivered:false,reason:best.reason};
 h.wood-=amount;d.cooperation={...(s??{lastAt:at,nextAt:0,events:[]}),lastAt:at,job};w.restBreak={startedAt:at,until:at+Math.max(60000,job.deliveredAt-at)};return true;
}
/** Settle due deliveries on the existing simulation clock; never from drawing. */
export function advanceResidentCooperation(h:{wood:number},d:IslandDevelopment,at:number){const s=d.cooperation,j=s?.job;if(!s||!j||at<s.lastAt||at<j.startedAt)return false;const helper=d.residents.findIndex(w=>w.id===j.helper),recipient=d.residents.findIndex(w=>w.id===j.recipient),same=helper>=0&&recipient>=0&&emotionalResidentId(d,helper)===j.helperIdentity&&emotionalResidentId(d,recipient)===j.recipientIdentity;
 const safe=same&&available(d,helper,at)&&!d.steward.locks.includes(j.helper)&&['rest','wood','build'].includes(d.residents[helper].job)&&residentPresent(d,recipient)&&!!route(d,j.from,j.pickup)&&!!route(d,j.pickup,j.depot)&&!!route(d,j.depot,j.from);
 if(!j.delivered&&(!d.steward.enabled||!safe)){h.wood=Math.min(4294967295,h.wood+j.amount);s.events=[...s.events,{id:j.id,at,helper:j.helper,recipient:j.recipient,helperName:j.helperName,recipientName:j.recipientName,amount:j.amount,kind:'cancelled' as const}].slice(-8);s.lastAt=at;s.nextAt=at+60000;delete s.job;return true;}
 if(j.delivered&&!safe){s.lastAt=at;s.nextAt=at+60000;delete s.job;return true;}
 let changed=false;if(!j.delivered&&at>=j.deliveredAt){h.wood=Math.min(4294967295,h.wood+j.amount);j.delivered=true;s.lastAt=j.deliveredAt;noteFriendshipFavour(d,helper,recipient,j.deliveredAt);noteResidentEmotionalEncounter(d,helper,recipient,'help-given',j.deliveredAt);noteResidentEmotionalEncounter(d,recipient,helper,'help-received',j.deliveredAt);s.events=[...s.events,{id:j.id,at:j.deliveredAt,helper:j.helper,recipient:j.recipient,helperName:j.helperName,recipientName:j.recipientName,amount:j.amount,kind:'delivered' as const}].slice(-8);changed=true;}
 if(at>=j.finishedAt){s.lastAt=j.finishedAt;s.nextAt=j.finishedAt+60000;delete s.job;changed=true;}return changed;
}
