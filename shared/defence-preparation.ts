import {raidRaiderHealth,raidChiefHealth} from './kingdom-raid-model';
import {islandDevelopment,islandHall,type IslandDevelopment} from './island-development';
import {readyReinforcementGuards,reinforcementDock,type ReinforcementParty} from './kingdom-reinforcements';
import {deployedGuard} from './kingdom-reinforcements-model';
import {residentPresent} from './kingdom';
import {recoveredGuardHealth,guardHealth,guardRaidDamage,guardRaidRetaliation,inGuardPatrol,guardPatrolRange} from './kingdom-guards-model';
import {defencePost} from './kingdom-defence';
import {residentOnDuty} from './resident-schedules';
import {residentPath} from './resident-jobs';
import {kingdomOrigin} from './kingdom-atlas';
import {guardBoardingMilliseconds} from './inn-defence-journey';
import type {DefencePreparation} from './defence-preparation-model';
export function defenceCandidates(d:IslandDevelopment,at:number){
 const home=d.residents.filter((w,i)=>residentPresent(d,i)&&w.job==='guard'&&w.guard&&!deployedGuard(d,w.id,at));
 return home.length>=2?readyReinforcementGuards(d,at).filter(w=>w.rest>=60&&w.hunger>=60).sort((a,b)=>recoveredGuardHealth(b.guard!,at)-recoveredGuardHealth(a.guard!,at)):[];
}
const capacity=(health:number)=>Math.max(0,Math.floor((health-guardHealth*.3)/guardRaidRetaliation));
function route(d:IslandDevelopment,a:{x:number;z:number},b:{x:number;z:number}){if(Math.hypot(a.x-b.x,a.z-b.z)<=1.5)return 0;const points=residentPath(d,a,b);if(!points.length||Math.hypot(points.at(-1)!.x-b.x,points.at(-1)!.z-b.z)>2)return;return points.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-points[i].x,p.z-points[i].z),0);}
/** Conservative estimate from the current raid rules: 14 damage per hit, 6 retaliation,
 * standing down at 30% health. This never grants combat power or assumes future healing. */
export function assessDefencePreparation(donor:ReinforcementParty,host:ReinforcementParty,at:number):DefencePreparation{
 const d=islandDevelopment(donor.hero),h=islandDevelopment(host.hero),candidates=defenceCandidates(d,at),from=reinforcementDock(donor),to=reinforcementDock(host),raid=h.raid&&h.raid.phase!=='finished'?h.raid:undefined;
 let guard=candidates[0];
 const healths=raid?raid.members.flatMap((m,i)=>m.dead||m.escaped?[]:[i===2?raidChiefHealth:raidRaiderHealth]):[raidRaiderHealth,raidRaiderHealth,raidChiefHealth],requiredHits=healths.reduce((n,h)=>n+Math.ceil(h/guardRaidDamage),0);
 const p:DefencePreparation={verdict:'need-support',reason:'Need one ready, equipped guard and another guard at home.',checkedAt:at,travelSeconds:0,localGuards:0,enemyCount:healths.length,availableHits:0,requiredHits,...(guard?{guard:guard.id}:{})};
 if(!guard)return p;
 if(!d.steward.enabled){p.reason='Enable the Steward to prepare transport.';return p;}
 if(d.raid&&d.raid.phase!=='finished'||d.sieges.incoming?.outcome==='open'){p.reason='Protect your home island before sending a guard.';return p;}
 if(!from||!to){p.reason='Both kingdoms need a completed Airship Dock.';return p;}
 const origin=kingdomOrigin(host.slot),target=raid?.target??islandHall.board,start={x:to.x-origin.x,z:to.z-origin.z+700},walk=route(h,start,target),donorPost=defencePost(d),donorOrigin=kingdomOrigin(donor.slot),boardingRoute=donorPost&&route(d,donorPost,{x:from.x-donorOrigin.x,z:from.z-donorOrigin.z+700});
 if(walk===undefined||boardingRoute===undefined){p.reason='Clear a walking route between the Guard Post, Docks and supplies.';return p;}
 const boarding=guardBoardingMilliseconds(d,from,donor.slot),flight=Math.max(30000,Math.min(180000,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/4*1000))),arrival=at+boarding+flight+Math.ceil(walk/2.1*1000);
 const age=raid?Math.max(0,at-raid.phaseAt):0,scout=raid?.scout&&raid.scout.outcome!=='reported',enemyWalk=raid?Math.hypot(raid.landing.x-target.x,raid.landing.z-target.z)/2.6*1000:0;
 // Earliest full assault if the scout reports: walk in, observe, walk out,
 // rally, approach and land again. Never assume the scout is defeated.
 const scoutLead=scout?enemyWalk*2+6000+30000+45000+12000:0;
 const warning=raid?.phase==='rallying'?Math.max(0,30000-age)+45000+12000:raid?.phase==='approach'?Math.max(0,45000-age)+12000:Math.max(0,12000-age);
 const opening=raid?warning+scoutLead+enemyWalk:0,fightEnd=Math.max(arrival,at+opening)+45000;
 p.travelSeconds=Math.ceil((arrival-at)/1000);
 const covering=candidates.find(w=>residentOnDuty(d,d.residents.indexOf(w),arrival)&&residentOnDuty(d,d.residents.indexOf(w),fightEnd));if(!covering){p.reason='Wait for a guard whose shift covers travel and the defence.';return p;}guard=covering;p.guard=guard.id;
 const post=defencePost(h),locals=post&&inGuardPatrol(post,target,guardPatrolRange(h))&&route(h,post,target)!==undefined?readyReinforcementGuards(h,at).filter(w=>residentOnDuty(h,h.residents.indexOf(w),arrival)&&residentOnDuty(h,h.residents.indexOf(w),fightEnd)):[];
 p.localGuards=locals.length;const localHits=locals.reduce((n,w)=>n+capacity(recoveredGuardHealth(w.guard!,at)),0);p.availableHits=capacity(recoveredGuardHealth(guard.guard!,at))+localHits;
 if(raid&&['scouting','raiding','retreat'].includes(raid.phase)){p.reason='Wait for the next raid warning; fighting is already under way.';return p;}
 if(raid){
  if(arrival-at>opening&&localHits<requiredHits){p.supportRequired=true;p.reason='The guard would reach supplies after the raiders. Need local support or a shorter journey.';return p;}
  if(arrival-at>opening+150000){p.reason='The journey is too long for this raid. Wait for a fresh warning.';return p;}
 }
 if(p.availableHits<p.requiredHits){p.supportRequired=true;p.verdict='risky';p.reason=p.localGuards?'The ready team may not stop every raider. Need another ready guard.':'One guard may not stop every raider. Need a ready local guard near supplies.';return p;}
 p.verdict='ready';p.reason=p.localGuards?'Ready guards can support the arriving ally at the supplies.':'The ready guard can cover the remaining raiders.';return p;
}
