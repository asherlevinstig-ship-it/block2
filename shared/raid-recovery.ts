import type {IslandDevelopment} from './island-development';
import {builderSites} from './resident-building';
import {discoveredDeposit} from './island-deposits';
import {guardHealth,recoveredGuardHealth} from './kingdom-guards-model';

export function advanceRaidRecovery(d:IslandDevelopment,at:number){
 const raid=d.raid;if(!d.steward.enabled||raid?.phase!=='finished'||at<raid.phaseAt||raid.report?.cancelled)return false;
 let recovery=raid.recovery,changed=false;
 if(!recovery){
  const site=builderSites(d)[0],guards=d.residents.filter(w=>w.present&&w.guard&&w.guard.hurtAt>=raid.startedAt&&recoveredGuardHealth(w.guard,at)<guardHealth).map(w=>w.id).slice(0,2);
  if(!raid.lostWood&&!raid.lostStone&&!guards.length)return false;
  recovery=raid.recovery={startedAt:at,needWood:raid.lostWood,needStone:raid.lostStone,wood:0,stone:0,guards,treated:[],suppliesAt:raid.lostWood||raid.lostStone?0:at,healedAt:guards.length?0:at,resumedAt:0,completedAt:0,...(site?{site:{key:site.key,id:site.id,name:site.name}}:{})};
  d.steward.nextAt=Math.min(d.steward.nextAt,at);changed=true;
 }
 if(recovery.completedAt)return changed;
 for(const id of recovery.guards){
  const w=d.residents.find(w=>w.id===id);if(!w?.present||!w.guard)continue;
  const health=recoveredGuardHealth(w.guard,at);
  if(health<guardHealth&&d.potions>0&&!recovery.treated.includes(id)){
   d.potions--;w.guard.health=Math.min(guardHealth,health+40);w.guard.hurtAt=at;w.guard.recoverAt=at+10000;recovery.treated.push(id);changed=true;
  }
 }
 if(!recovery.healedAt&&recovery.guards.every(id=>{const w=d.residents.find(w=>w.id===id);return !w?.present||!w.guard||recoveredGuardHealth(w.guard,at)>=guardHealth;})){recovery.healedAt=at;changed=true;}
 if(recovery.site&&!recovery.resumedAt&&!builderSites(d).some(s=>s.key===recovery.site!.key)){delete recovery.site;changed=true;}
 if(recovery.suppliesAt&&recovery.healedAt&&(!recovery.site||recovery.resumedAt)){recovery.completedAt=at;changed=true;}
 return changed;
}

export function raidRecoveryTasks(d:IslandDevelopment,wood=0){
 const r=d.raid?.recovery;if(d.raid?.phase!=='finished'||!r||r.completedAt)return [];
 const tasks:{job:'wood'|'stone'|'build';priority:number;reason:string}[]=[];
 if(r.wood<r.needWood)tasks.push({job:'wood',priority:104,reason:'Replace timber stolen in the raid.'});
 if(r.stone<r.needStone&&(!d.resources||discoveredDeposit(d,'stone')))tasks.push({job:'stone',priority:104,reason:'Replace stone stolen in the raid.'});
 const site=r.site&&builderSites(d).find(s=>s.key===r.site!.key),funded=site&&(site.wood>=site.needWood&&site.stone>=site.needStone||site.wood<site.needWood&&wood>0||site.stone<site.needStone&&d.stone>0);
 if(r.site&&!r.resumedAt&&r.suppliesAt&&funded)tasks.push({job:'build',priority:104,reason:'Resume '+r.site.name+' after the raid.'});
 return tasks;
}

export function raidRecoveryLine(d:IslandDevelopment,at:number){
 const raid=d.raid,r=raid?.recovery;if(raid?.phase!=='finished'||!r||at<r.startedAt)return '';
 if(!d.steward.enabled&&!r.completedAt)return 'Steward help is paused. Turn it on to organise raid recovery.';
 if(r.completedAt)return at-r.completedAt<300000?'Raid recovery complete. '+(r.resumedAt?'Builders are back at work.':'Lost supplies replaced.') :'';
 const injured=r.guards.map(id=>d.residents.find(w=>w.id===id)).find(w=>w?.present&&w.guard&&recoveredGuardHealth(w.guard,at)<guardHealth),name=injured?.citizen?.name??injured?.id;
 const care=name?name+' is recovering at the Guard Post. ':'';
 if(r.wood<r.needWood||r.stone<r.needStone){
  if(r.stone<r.needStone&&d.resources&&!discoveredDeposit(d,'stone'))return care+'Inspect a stone outcrop so we can replace the stolen stone.';
  return care+`Replacing stolen supplies: ${r.wood}/${r.needWood} timber · ${r.stone}/${r.needStone} stone.`;
 }
 if(r.site&&!r.resumedAt)return care+'Supplies replaced. Waiting for rested builders at '+r.site.name+'.';
 return care||'Supplies replaced. Finishing raid recovery.';
}

export function raidRecoveryNotice(d:IslandDevelopment,at:number){
 const r=d.raid?.recovery;if(!r)return;
 const stamp=r.completedAt||r.suppliesAt||r.startedAt;if(at<stamp||at-stamp>60000)return;
 return {id:d.raid!.id+':'+(r.completedAt?'done':r.suppliesAt?'supplied':'started'),text:raidRecoveryLine(d,at)};
}
