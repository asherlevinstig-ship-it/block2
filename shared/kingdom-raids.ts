import {siegeBusy} from './kingdom-siege-model';
import type {IslandDevelopment} from './island-development';
import {hallBuilt,islandHall} from './island-development';
import {projectComplete,islandProjectEntrance} from './island-planning';
import {residentPath} from './resident-jobs';
import {socialPointSafe} from './island-social';
import {shieldNetwork,insideShield} from './kingdom-shields-model';
import {newRaidReport,type KingdomRaid,type RaidPoint} from './kingdom-raid-model';
export const raidCooldown=60*60000;
export function raidLanding(d:IslandDevelopment){
 const store=d.projects.find(p=>p.id==='lumberyard'&&projectComplete(p)),target=store?islandProjectEntrance(store):islandHall.board;
 const shield=shieldNetwork(d.shields.pillars);
 for(const radius of [48,40,32])for(let n=0;n<12;n++){const a=n*Math.PI/6,landing={x:Math.round(Math.cos(a)*radius),z:700+Math.round(Math.sin(a)*radius)};if(!socialPointSafe(d,landing)||shield.closed&&insideShield(shield.hull,landing.x,landing.z))continue;const route=residentPath(d,landing,target);if(route.length>1&&Math.hypot(route.at(-1)!.x-target.x,route.at(-1)!.z-target.z)<2)return {landing,target:{x:target.x,z:target.z}};}
}
export function canRaid(d:IslandDevelopment,h:{wood:number},at:number){return hallBuilt(d)&&d.hall.tier>=2&&d.hall.builtAt+600000<at&&(d.population.citizens?.length??0)+d.residents.filter((w,i)=>w.present&&d.cottages[i].builtAt>0).length>=3&&(h.wood>30||d.stone>12)&&!(d.sieges.incoming&&siegeBusy(d.sieges.incoming,at));}
export function startKingdomRaid(d:IslandDevelopment,h:{wood:number},at:number){if(!canRaid(d,h,at)||d.raid&&d.raid.nextAt>at)return false;const site=raidLanding(d);if(!site)return false;d.raid={id:'goblin-'+(d.kingdom.publicId??d.worldSlot??'local')+'-'+at,phase:'approach',startedAt:at,phaseAt:at,nextAt:at+raidCooldown,...site,shipHealth:180,members:Array.from({length:3},()=>({dead:false,escaped:false,looted:false,wood:0,stone:0})),message:'Goblin airship approaching! Defend the marked landing.',lostWood:0,lostStone:0,report:newRaidReport()};return true;}
export function raidShieldBlocks(d:IslandDevelopment,a:RaidPoint,b:RaidPoint){const n=shieldNetwork(d.shields.pillars);return n.closed&&(!insideShield(n.hull,a.x,a.z)&&insideShield(n.hull,b.x,b.z)||n.edges.some(e=>{const cross=(p:RaidPoint,q:RaidPoint,r:RaidPoint)=>(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x);return cross(a,b,e.a)*cross(a,b,e.b)<0&&cross(e.a,e.b,a)*cross(e.a,e.b,b)<0;}));}
/** Real cargo is debited once, carried, then returned on a defeat or lost on escape. */
export function takeRaidCargo(d:IslandDevelopment,h:{wood:number},i:number){const r=d.raid,m=r?.members[i];if(!r||r.phase!=='raiding'||!m||m.dead||m.escaped||m.looted)return false;m.looted=true;m.wood=Math.min(i===2?4:2,Math.max(0,h.wood-30));m.stone=Math.min(1,Math.max(0,d.stone-12));if(r.report){r.report.stolenWood+=m.wood;r.report.stolenStone+=m.stone;}h.wood-=m.wood;d.stone-=m.stone;return true;}
export function recoverRaidCargo(d:IslandDevelopment,h:{wood:number},i:number){const m=d.raid?.members[i];if(!m||m.escaped)return false;if(d.raid?.report){d.raid.report.recoveredWood+=m.wood;d.raid.report.recoveredStone+=m.stone;}h.wood+=m.wood;d.stone+=m.stone;const changed=!!(m.wood||m.stone);m.wood=m.stone=0;return changed;}
export function finishKingdomRaid(d:IslandDevelopment,h:{wood:number},at:number,aborted=false){const r=d.raid;if(!r||r.phase==='finished')return false;if(aborted||r.shipHealth===0){r.members.forEach((_,i)=>recoverRaidCargo(d,h,i));if(r.report){r.report.recoveredWood+=r.lostWood;r.report.recoveredStone+=r.lostStone;}h.wood+=r.lostWood;d.stone+=r.lostStone;r.lostWood=r.lostStone=0;}if(r.report){r.report.releasedAt=at;r.report.cancelled=aborted;}r.phase='finished';r.phaseAt=at;r.nextAt=at+(aborted?15*60000:raidCooldown);r.message=r.lostWood||r.lostStone?'Raid over · '+r.lostWood+' timber and '+r.lostStone+' stone stolen.':'Raid repelled · Your supplies are safe.';return true;}
