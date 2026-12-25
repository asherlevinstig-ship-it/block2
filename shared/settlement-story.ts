import {settlementAttractionReasons,settlementAttractionLabels} from './settlement-attraction-model';
import {islandCottages,islandCottageSites,type IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {settlerJourney} from './settler-arrivals';
import {householdGuestNames,householdVisitStatus} from './household-settlement';
import {citizenHomeSites} from './citizen-housing';
import {residentJobNames} from './resident-job-skills';
export type SettlementStory={key:string;kind:'resident'|'household';id:string;names:string;title:string;detail:string;reason:string;step:number;done:boolean;at:number};
const firstSentence=(s:string)=>s.split(/(?<=[.!?])\s/)[0].slice(0,160);
export function settlementStories(d:IslandDevelopment,now:number):SettlementStory[]{
 const result:SettlementStory[]=[];
 for(const [i,w]of d.residents.entries()){
  const finished=w.migrationAt+migrationDuration,firstWork=w.job!=='rest'&&w.assignedAt>=finished&&w.assignedAt<finished+120000&&now>=w.assignedAt&&now<w.assignedAt+12000;if(!residentPresent(d,i)||w.migration!=='arriving'||!w.migrationAt||now<w.migrationAt||now>=finished+18000&&!firstWork)continue;
  const e=d.kingdom.events.find(e=>e.kind==='arrival'&&e.id===w.id&&e.at===w.migrationAt);if(!e)continue;
  const journey=settlerJourney(d,i,now),done=journey.settled;if(done&&!d.steward.enabled)continue;
  result.push({key:'resident:'+w.id+':'+w.migrationAt,kind:'resident',id:w.id,names:journey.name,title:journey.phase==='disembarking'?'Coming ashore':journey.phase==='walking'?'Walking to '+journey.cottage:journey.phase==='unpacking'?'Unpacking at home':firstWork?journey.name+' started '+residentJobNames[w.job].toLowerCase():journey.name+' has moved in',detail:done?(w.job!=='rest'?residentJobNames[w.job]+' · '+(d.steward.locks.includes(w.id)?'Your chosen job':'Steward managed'):d.steward.enabled?'Settling in. The Steward handles suitable work.':'Settling in at home.'):'A new neighbour is joining your kingdom.',reason:firstSentence(e.reason),step:journey.phase==='disembarking'?0:journey.phase==='walking'?1:journey.phase==='unpacking'?2:3,done,at:w.migrationAt});
 }
 const v=d.population.visit;
 if(v&&v.outcome!=='leaving'&&now>=v.startAt&&now<v.endAt+18000){
  const people=(d.population.citizens??[]).filter(c=>c.home===v.home&&c.joinedAt===v.decideAt),accepted=v.outcome==='accepted'&&now>=v.decideAt&&people.length>0,done=accepted&&now>=v.endAt,declined=v.outcome==='declined'&&now>=v.decideAt;
  if((now<v.endAt||done)&&!(v.outcome==='accepted'&&!accepted)){const names=(accepted?people.map(c=>c.name):householdGuestNames(v)).join(' & '),home=citizenHomeSites(d).find(h=>h.id===v.home)?.name??'their cottage',job=people.find(c=>c.work?.job&&c.work.job!=='rest')?.work?.job;
   result.push({key:'household:'+v.home+':'+v.startAt,kind:'household',id:v.home,names,title:done?'Your new neighbours are home':declined?'These visitors are heading home':accepted?(now>=v.endAt-10000?'Unpacking at '+home:'Moving into '+home):v.outcome==='visiting'&&now>=v.decideAt?'Considering the kingdom':householdVisitStatus(v,now),detail:done?(job?residentJobNames[job]+' · Residents choose useful work':d.population.workforce?.enabled?'Settling in. Local jobs are handled automatically.':'Settling in. Automatic resident work is paused.'):accepted?'They chose to stay. Watch them carry their bags home.':declined?'No residents were added.':v.priority?'They value '+({work:'useful work',comfort:'a comfortable home',safety:'safety',company:'good company'}[v.priority])+'.':'They are checking the home and food supply.',reason:v.attraction&&!declined?(accepted?settlementAttractionReasons[v.attraction]:'Visiting for '+settlementAttractionLabels[v.attraction].toLowerCase()+'.'):now>=v.decideAt?firstSentence(v.reason):'',step:done?3:accepted?2:now-v.startAt<20000?0:1,done:done||declined,at:v.startAt});
  }
 }
 return result.sort((a,b)=>b.at-a.at);
}
/** Completed moves only announce if this view actually witnessed the journey. */
export class SettlementStoryTracker{
 private witnessed=new Set<string>();private dismissed=new Set<string>();private world='';private selected='';
 dismiss(key:string){this.dismissed.add(key);}
 update(world:string,stories:SettlementStory[],visible:boolean){
  if(world!==this.world){this.world=world;this.witnessed.clear();this.dismissed.clear();this.selected='';}
  if(!visible)return;
  const eligible=stories.filter(s=>!this.dismissed.has(s.key)&&(!s.done||this.witnessed.has(s.key)));
  const story=eligible.find(s=>s.key===this.selected)??eligible[0];if(story){this.selected=story.key;if(!story.done)this.witnessed.add(story.key);}return story;
 }
}
