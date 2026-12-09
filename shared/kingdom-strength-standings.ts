import {islandDevelopment,islandHall,islandCottageSites,cottageBuilt,hallBuilt,type IslandDevelopment} from './island-development';
import {guardDuty} from './kingdom-guards';
import {guardHealth,guardLimit,recoveredGuardHealth} from './kingdom-guards-model';
import {deployedGuard} from './kingdom-reinforcements-model';
import {residentPresent} from './kingdom';
import {residentOnDuty} from './resident-schedules';
import {shieldNetwork,shieldContainsBox,shieldTiers} from './kingdom-shields-model';
import {islandHouse} from './personal-island';
import {projectComplete,islandProjectBox,islandProjectEntrance} from './island-planning';
import {islandBuildingTypes} from './island-building-types';
import {frontierParcels,frontierLookout} from './kingdom-territory-model';
import {siegeBusy} from './kingdom-siege-model';
import {residentPath} from './resident-navigation';
import {shieldRepairQueue,shieldRepairShortage,shieldRepairsPaused} from './shield-repairs';

export type StrengthDetails={guardPoints:number;shieldPoints:number;coveragePoints:number;readyGuards:number;assignedGuards:number;shieldClosed:boolean;coveredBuildings:number;totalBuildings:number;helping:string[];hurting:string[];exposed:string[];advice:string;upkeep:string};
export type StrengthRow={id:string;name:string;owner:string;rank:number|null;score:number};
export type StrengthSnapshot={at:number;rows:StrengthRow[];ownerDetails:Map<string,StrengthDetails>};
export type StrengthPage={ok:true;metric:'strength';at:number;total:number;ranked:number;page:number;pages:number;rows:StrengthRow[];self?:StrengthRow;selfDetails?:StrengthDetails};

/** A read-only defence-readiness measure. This does not modify damage, barriers, jobs or equipment. */
export function kingdomStrength(d:IslandDevelopment,at:number,wood=0){
 const established=hallBuilt(d)&&d.hall.builtAt<=at,post=d.projects.find(p=>p.id==='guard-post'&&projectComplete(p)&&p.builtAt<=at),assigned=d.residents.map((w,i)=>({w,i})).filter(({w})=>w.job==='guard'),helping:string[]=[],hurting:string[]=[];
 const guards=assigned.filter(({w,i})=>established&&post&&w.assignedAt<=at&&d.cottages[i].builtAt<=at&&guardDuty(d,i,at)&&w.guard!.recoverAt<=at&&recoveredGuardHealth(w.guard!,at)>guardHealth*.3);
 // Use the same post and patrol destination as the guard actors; a blocked route receives no readiness points.
 const conflict=d.sieges.incoming,parcel=frontierParcels.find(p=>p.id===(conflict&&siegeBusy(conflict,at)?conflict.parcel:d.territory.claims[0]?.id)),start=post&&islandProjectEntrance(post),goal=parcel?frontierLookout(parcel):start;
 let routeReady=true;if(guards.length&&start&&goal&&Math.hypot(start.x-goal.x,start.z-goal.z)>2){const route=residentPath(d,start,goal);routeReady=route.length>=2&&Math.hypot(route.at(-1)!.x-goal.x,route.at(-1)!.z-goal.z)<2;}
 const ready=routeReady?guards:[],guardPoints=Math.min(guardLimit*100,Math.round(ready.reduce((n,{w})=>n+100*recoveredGuardHealth(w.guard!,at)/guardHealth,0)));
 const pillars=established?d.shields.pillars.filter(p=>p.builtAt<=at):[],network=shieldNetwork(pillars),remaining=network.closed?Math.max(0,Math.min(...network.hull.map(p=>shieldTiers[p.tier-1].strength-(p.damage??0)))):0,shieldPoints=Math.round(remaining/1800*300);
 const structures=[{name:'Ruler’s house',weight:1,...islandHouse},...(established?[{name:'Town Hall',weight:3,...islandHall}]:[]),...islandCottageSites(d).filter((_,i)=>cottageBuilt(d.cottages[i])&&d.cottages[i].builtAt<=at).map(c=>({...c,weight:1})),...d.projects.filter(p=>projectComplete(p)&&p.builtAt<=at).map(p=>({name:islandBuildingTypes.find(t=>t.id===p.id)!.name,weight:['guard-post','kitchen','warehouse'].includes(p.id)?2:1,...islandProjectBox(p)}))].map(b=>({...b,covered:network.closed&&shieldContainsBox(pillars,b)}));
 const protectedWeight=structures.filter(b=>b.covered).reduce((n,b)=>n+b.weight,0),totalWeight=structures.reduce((n,b)=>n+b.weight,0),coveragePoints=established&&network.closed?Math.round(200*protectedWeight/Math.max(1,totalWeight)):0,coveredBuildings=structures.filter(b=>b.covered).length,exposed=structures.filter(b=>!b.covered).map(b=>b.name).slice(0,6);
 const lackingKit=assigned.filter(({w})=>!w.guard).length,unpaid=assigned.filter(({w})=>w.missedPaydays>=2).length,overdue=assigned.filter(({w})=>w.arrears>0||w.missedPaydays>0).length,hungry=assigned.filter(({w})=>w.hunger<20).length,tired=assigned.filter(({w})=>w.rest<20).length,off=assigned.filter(({i})=>!residentOnDuty(d,i,at)).length,away=assigned.filter(({w})=>!!deployedGuard(d,w.id,at)).length,unhoused=assigned.filter(({i})=>!residentPresent(d,i)).length,recovering=assigned.filter(({w})=>w.guard&&(w.guard.recoverAt>at||recoveredGuardHealth(w.guard,at)<=guardHealth*.3)).length,damaged=pillars.filter(p=>(p.damage??0)>0).length;
 if(ready.length)helping.push(ready.length+' equipped home guard'+(ready.length===1?'':'s')+' on duty; health determines their points.');
 if(network.closed)helping.push('Closed shield: '+remaining+' remaining weakest-boundary capacity.');
 if(coveredBuildings)helping.push(coveredBuildings+' / '+structures.length+' completed buildings fully inside the shield.');
 if(!established)hurting.push('Complete your Town Hall before receiving kingdom defence points.');
 if(!post)hurting.push('A completed Guard Post is needed for home guard points.');
 for(const [count,label]of [[lackingKit,'guard assignments lack their equipment kit'],[unpaid,'guards stopped after two missed paydays'],[hungry,'guards are too hungry for duty'],[tired,'guards are too tired for duty'],[off,'guards are off shift or taking a break'],[away,'guards are deployed away from home'],[unhoused,'guards lack an occupied completed home'],[recovering,'guards are recovering']] as const)if(count)hurting.push(count+' '+label+'.');
 if(overdue&&!unpaid)hurting.push('Guard wages are overdue; two missed paydays stop duty.');
 if(!routeReady)hurting.push('The Guard Post route to its patrol destination is blocked.');
 if(!network.closed)hurting.push(pillars.length<3?'Connect at least three pillars into a closed perimeter.':'The shield is open: check broken pillars, boundary links and perimeter area.');
 if(damaged)hurting.push(damaged+' damaged pillar'+(damaged===1?'':'s')+' reduce readiness.');
 if(network.closed&&exposed.length)hurting.push('Exposed: '+exposed.join(', ')+'.');
 const repair=shieldRepairQueue(d)[0];let upkeep=d.shields.repairs?.enabled?'Automatic repairs enabled.':'Automatic repairs are off; review the defence panel to enable them.';
 if(repair&&d.shields.repairs?.enabled)upkeep=shieldRepairsPaused(d,at)?'Automatic repairs wait until the siege or capture window ends.':shieldRepairShortage({wood},d,repair.tier)||(!d.residents.some((w,i)=>w.job==='build'&&residentPresent(d,i)&&w.missedPaydays<2&&w.hunger>=20&&w.rest>=20&&residentOnDuty(d,i,at))?'Automatic repairs need a housed, paid, fed and rested builder on duty.':d.shields.repairs.status||'Builders can repair damage within your protected repair budget.');
 upkeep+=(d.steward.enabled?' Steward payroll and supply routines remain enabled.':' The Steward is paused; existing job and repair settings still apply.');
 const advice=!established?'Complete your Town Hall, then establish a staffed Guard Post or a closed shield.':!network.closed?(damaged?'Repair damaged pillars and restore a linked closed perimeter around important buildings.':'Largest gap: shield protection. Connect three or more pillars around important buildings; links must be within their tier’s range.'):shieldPoints<300&&300-shieldPoints>=200-guardPoints?(damaged?'Repair the damaged boundary: your weakest remaining pillar limits shield points.':'Upgrade the weakest boundary pillars to increase shield capacity; an interior upgrade alone does not strengthen the perimeter.'):guardPoints<200?(hurting.find(t=>/guards |guard assignments|patrol destination|Guard Post/.test(t))??'Equip and assign up to two housed residents as guards. Keep their wages, food, rest and shifts covered.'):(coveragePoints<200?'Extend the closed perimeter to fully contain the exposed buildings.':'Home guards and shield protection are ready. Maintain food, payroll and repairs to keep this position.');
 const details:StrengthDetails={guardPoints,shieldPoints,coveragePoints,readyGuards:ready.length,assignedGuards:assigned.length,shieldClosed:network.closed,coveredBuildings,totalBuildings:structures.length,helping,hurting,exposed,advice,upkeep};
 return {score:guardPoints+shieldPoints+coveragePoints,details};
}

export function strengthSnapshot(kingdoms:{id:string;name:string;owner:string;combatLoot?:string;development?:IslandDevelopment;wood?:number}[],at:number):StrengthSnapshot{
 const seen=new Set<string>(),ownerDetails=new Map<string,StrengthDetails>(),rows:StrengthRow[]=[];
 for(const k of kingdoms){if(k.id==='hearthgate'||seen.has(k.id))continue;seen.add(k.id);const strength=kingdomStrength(k.development??islandDevelopment(k),at,k.wood);ownerDetails.set(k.id,strength.details);rows.push({id:k.id,name:k.name,owner:k.owner,rank:null,score:strength.score});}
 rows.sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));let last=-1,rank=0;rows.forEach((r,i)=>{if(r.score<=0)return;if(r.score!==last)rank=i+1;r.rank=rank;last=r.score;});return {at,rows,ownerDetails};
}
export function strengthStandingsPage(snapshot:StrengthSnapshot,ownId:string,page:unknown=0):StrengthPage{const pages=Math.max(1,Math.ceil(snapshot.rows.length/25)),index=typeof page==='number'&&Number.isSafeInteger(page)?Math.max(0,Math.min(pages-1,page)):0;return {ok:true,metric:'strength',at:snapshot.at,total:snapshot.rows.length,ranked:snapshot.rows.filter(r=>r.rank!==null).length,page:index,pages,rows:snapshot.rows.slice(index*25,index*25+25),self:snapshot.rows.find(r=>r.id===ownId),selfDetails:snapshot.ownerDetails.get(ownId)};}
