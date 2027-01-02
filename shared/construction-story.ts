import type {IslandDevelopment} from './island-development';
import {islandCottages} from './island-development';
import {constructionProgress,type ConstructionSite} from './construction';
import {builderSite} from './resident-building';
import {residentPresent,migrationDuration} from './kingdom';
import {residentName} from './resident-migration-model';
import {residentRoutine} from './resident-schedules';
import {residentMealBreak} from './island-food';
import {kingdomCashPosition} from './kingdom-finance';
import {householdGuestNames,householdVisitStatus} from './household-settlement';

/** Presentation from saved work and arrivals. No staffing, spending or migration writes. */
export function constructionStory(d:IslandDevelopment,s:ConstructionSite,wood:number,at:number){
 const choice=[...(d.steward.siting?.sites??[]),...(d.steward.siting?.last?[d.steward.siting.last]:[])].reverse().find(c=>c.id===s.id),home=s.id.startsWith('cottage:')||s.id.startsWith('home:');
 const reason=choice?.reason==='housing'?'More room for new neighbours.':choice?.reason==='essentials'?(s.id==='airship-dock'?'Connect the kingdom to visitors and trade.':'Keep the kingdom supplied with daily meals.'):choice?.reason==='demand'?'Meet demand for goods and jobs.':choice?.reason==='direction'?'Advance the direction set by your cards.':choice?'Put your kingdom values into action.':home?'A home for new neighbours.':'A building chosen for your kingdom.';
 const crew=d.residents.flatMap((w,i)=>residentPresent(d,i)&&w.job==='build'&&(w.buildSite===s.id||builderSite(d,i,wood)?.key===s.id)?[{name:residentName(d,i,islandCottages[i].resident),phase:residentMealBreak(d,i,at)?'Meal break':residentRoutine(d,i,at).phase==='sleep'?'Sleeping':w.restBreak&&at<w.restBreak.until?'Resting':residentRoutine(d,i,at).phase!=='work'?'Off duty':w.buildReason||'Bringing supplies and building'}]:[]).concat((d.population.citizens??[]).filter(c=>c.work?.task?.job==='build'&&c.work.task.target===s.id).map(c=>({name:c.name,phase:c.work!.status||'Bringing supplies and building'})));
 const p=constructionProgress(s),cash=kingdomCashPosition(d);let status='Builders bringing supplies',names:string[]=[],arrival=false,movedAt=0;
 if(s.builtAt){
  status=home?'Ready for new neighbours':'Building ready';
  const index=islandCottages.findIndex(c=>'cottage:'+c.id===s.id),w=d.residents[index];
  if(w&&residentPresent(d,index)&&w.migrationAt>=s.builtAt&&at>=w.migrationAt){names=[residentName(d,index,islandCottages[index].resident)];arrival=w.migration==='arriving'&&at<w.migrationAt+migrationDuration;status=arrival?'Arriving from the mooring':'Moved in';movedAt=w.migrationAt+migrationDuration;}
  const homeId=s.id.startsWith('cottage:')?s.id.slice(8):s.id,v=d.population.visit;
  const citizens=(d.population.citizens??[]).filter(c=>c.home===homeId&&c.joinedAt>=s.builtAt&&c.joinedAt<=at);
  if(citizens.length){names=[...new Set([...names,...citizens.map(c=>c.name)])];arrival=!!v&&v.home===homeId&&v.outcome==='accepted'&&at<v.endAt;status=arrival?householdVisitStatus(v!,at):'Moved in';movedAt=v?.home===homeId&&v.outcome==='accepted'?v.endAt:Math.max(...citizens.map(c=>c.joinedAt))+60000;}
  else if(v&&v.home===homeId&&at>=v.startAt&&at<v.endAt&&v.outcome==='visiting'){names=householdGuestNames(v);arrival=true;status=householdVisitStatus(v,at);}
 }else if(cash.arrears)status='Waiting for wages';
 else if(crew.length&&crew.every(c=>['Meal break','Sleeping','Resting','Off duty'].includes(c.phase)))status=crew.every(c=>c.phase==='Sleeping')?'Crew sleeping · Back next shift':'Crew on a break · Will return';
 else if(p.wood>0&&wood<=0||p.stone>0&&d.stone<=0){const missing=[...(p.wood>0&&wood<=0?['timber']:[]),...(p.stone>0&&d.stone<=0?['stone']:[])];status='Waiting for '+missing.join(' + ');}
 else if(!crew.length)status=d.steward.enabled?'Steward organising the crew':'No builder assigned';
 else if(p.ratio>=1)status='Finishing work';
 return {reason,automatic:!!choice,chosenAt:choice?.at??0,crew,status,names,arrival,movedAt,ratio:p.ratio,remaining:{wood:p.wood,stone:p.stone}};
}

/** Ignore initial snapshots, reconnect catch-up, old events and realm changes. */
export class ConstructionChoiceTracker{
 private realm='';private stamp='';private last=0;private ready=false;
 update(realm:string,d:IslandDevelopment,at:number,visible:boolean){
  const c=d.steward.siting?.last,stamp=c?c.id+':'+c.at:'';
  const fresh=this.ready&&realm===this.realm&&at>=this.last&&at-this.last<10000&&visible;
  const result=fresh&&stamp!==this.stamp&&c&&at>=c.at&&at-c.at<10000?c:undefined;
  this.realm=realm;this.stamp=stamp;this.last=at;this.ready=visible;return result;
 }
}
