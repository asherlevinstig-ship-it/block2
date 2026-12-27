import type {IslandDevelopment} from './island-development';
import {islandCottages} from './island-development';
import {islandProjectEntrance} from './island-planning';
import {residentPath} from './resident-jobs';
import {kingdomOrigin} from './kingdom-atlas';
import {reinforcementPhase} from './kingdom-reinforcements-model';
/** Give the guard enough time to walk from the Post, plus a short boarding pause. */
export function guardBoardingMilliseconds(d:IslandDevelopment,dock:{x:number;z:number},slot:number){
 const post=d.projects.find(p=>p.id==='guard-post'&&p.builtAt),o=kingdomOrigin(slot);if(!post)return 15000;
 const start=islandProjectEntrance(post),end={x:dock.x-o.x,z:dock.z-o.z+700},path=residentPath(d,start,end);
 const distance=path.slice(1).reduce((total,p,i)=>total+Math.hypot(p.x-path[i].x,p.z-path[i].z),0);
 return Math.max(15000,Math.ceil((Math.max(distance,Math.hypot(end.x-start.x,end.z-start.z))/2.1+10)*1000));
}
export function defenceJourney(d:IslandDevelopment,now:number){
 const c=d.inn?.defence?.contract;if(!c)return;
 const m=d.alliances.reinforcements?.missions.find(m=>m.id===c.mission),own=d.kingdom.publicId??d.alliances.reinforcements?.owner,mine=c.donor===own;
 const phase=m?reinforcementPhase(m,now):c.state;
 const prepared=mine&&c.preparation?.guard?d.residents.find(w=>w.id===c.preparation!.guard):undefined;
 const names=c.guards?.map(g=>g.name).join(', ')|| (prepared?(prepared.citizen?.name??islandCottages.find(w=>w.id===prepared.id)?.resident):undefined)|| (mine?m?.guards.map(g=>{const w=d.residents.find(w=>w.id===g.resident&&w.assignedAt===g.assignedAt);return w?.citizen?.name??islandCottages.find(w=>w.id===g.resident)?.resident??g.resident;}).join(', '):'Allied guard')||'Your guard';
 const returned=m?.state==='returned';
 const title=returned?'Guard home':phase==='boarding'?'Walking to the airship':phase==='flying'?'Flying to '+c.hostName:phase==='deployed'?'Protecting '+c.hostName:phase==='return-boarding'?'Boarding for home':phase==='returning'?'Flying home':c.state==='accepted'?c.preparation&&c.preparation.verdict!=='ready'?'Waiting for support':'Ready for the next raid':c.state==='posted'?c.localSupport?.state==='waiting'?'Preparing local defence':'Waiting for an ally':c.state==='payment-pending'?'Reward held safely':'Defence result';
 const r=c.raidResult,stock=r?(r.lostWood||r.lostStone?'Lost '+r.lostWood+' timber · '+r.lostStone+' stone':'Supplies safe · No timber or stone lost'):'';
 const recovered=r&&(r.recoveredWood||r.recoveredStone)?'Recovered '+r.recoveredWood+' timber · '+r.recoveredStone+' stone':'';
 const injuries=c.guards?.map(g=>g.name+' · '+g.health+'/120 HP at raid end').join(' · ')??'';
 return {id:c.id,postedAt:c.postedAt,mission:m?.id,mine,title,names,phase,returned,arriveAt:m?.arriveAt??0,paid:c.paid,rewardPending:c.state==='payment-pending',stock,recovered,injuries,result:c.result,settled:!!c.settledAt};
}
/** Only a committed home arrival generates a return notice. Old history stays quiet. */
export function defenceReturnNotice(d:IslandDevelopment,now:number,seen:string){
 const j=defenceJourney(d,now);if(!j?.mine||!j.returned||now<j.arriveAt||now-j.arriveAt>300000)return;
 const key=j.id+':'+j.postedAt;if(key===seen)return;
 return {key,message:'🛡 '+j.names+' home · '+(j.paid?'+'+j.paid+' gold':j.rewardPending?'Reward held safely':'No reward')};
}

/** One short update only after the supported departure is committed. */
export function defenceSupportDepartureNotice(d:IslandDevelopment,at:number,seen:string){
 const j=defenceJourney(d,at),c=d.inn?.defence?.contract,m=d.alliances.reinforcements?.missions.find(m=>m.id===c?.mission);
 if(!j?.mine||c?.localSupport?.state!=='ready'||!m||m.state!=='sent'||at<m.requestedAt||at-m.requestedAt>300000)return;
 const key=c.id+':'+c.postedAt+':local-support';if(seen===key)return;
 return {key,message:'Local guard ready — '+j.names+' is on the way.'};
}
