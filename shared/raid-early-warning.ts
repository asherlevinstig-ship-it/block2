import type {IslandDevelopment} from './island-development';
import {defencePost} from './kingdom-defence';
import {inGuardPatrol,guardPatrolRange} from './kingdom-guards-model';
import type {RaidView} from './kingdom-raid-model';
import {raidScoutMission,raidRaiderHealth,raidChiefHealth} from './kingdom-raid-model';
import type {GuardView} from './kingdom-guards-model';
import {guardRaidDamage,guardRaidRetaliation} from './kingdom-guards-model';
/** Conservative estimate from currently present, active guards; never counts a ship still travelling. */
export function raidEarlyWarning(r:RaidView,guards:readonly GuardView[],development?:IslandDevelopment){
 const scout=raidScoutMission(r),required=scout?Math.ceil((r.scout?.health??32)/guardRaidDamage):r.members.reduce((n,m,i)=>n+(m.dead||m.escaped?0:Math.ceil((i===2?raidChiefHealth:raidRaiderHealth)/guardRaidDamage)),0);
 const post=development&&defencePost(development),covered=!!post&&!!development&&inGuardPatrol(post,r.target,guardPatrolRange(development));
 const present=guards.filter(g=>(g.defending??g.kingdom)===r.kingdom&&!['off-duty','unpaid','recover','retreat','boarding','blocked'].includes(g.state)&&g.health>36&&(g.kingdom!==r.kingdom||covered)&&Math.hypot(g.x-(r.origin.x+r.target.x),g.z-(r.origin.z+r.target.z-700))<=42);
 const hits=present.reduce((n,g)=>n+Math.max(0,Math.floor((g.health-36)/guardRaidRetaliation)),0),ready=present.length>0&&hits>=required;
 return {ready,count:present.length,required,hits,stage:scout?'scout':'assault',target:r.targetName??'Kingdom supplies',message:ready?'Guards look ready':'Guards may need your help'};
}
