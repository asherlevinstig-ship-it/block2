import {philosophyDevelopmentLine} from './philosophy-development';
import {islandDevelopment,islandCottages,type ResidentJob} from './island-development';
import {residentPresent} from './kingdom';
import {residentName} from './resident-migration-model';
import {kingdomFocusCards,type KingdomFocusId} from './kingdom-focus-model';
import type {StewardFocus} from './kingdom-steward-model';
import {residentJobNames} from './resident-job-skills';
import {visitorGoods} from './capital-visitors';
import {assignResident} from './resident-jobs';
export const dialoguePlans=[
 {id:'balanced',icon:'⚖️',name:'Essentials first',detail:'Food, supplies and useful work.'},
 {id:'growth',icon:'🔨',name:'Build our kingdom',detail:'Gather materials and finish placed plans.'},
 {id:'prosperity',icon:'🪙',name:'Keep shops working',detail:'Produce goods and restock shelves.'},
 {id:'comfort',icon:'🏡',name:'Look after homes',detail:'Make and deliver needed furniture.'}
] as const;
const cardPlans:Record<KingdomFocusId,StewardFocus>={'everyone-has-a-home':'comfort','fortune-favours-bold':'prosperity','no-one-left-behind':'balanced','strength-protects':'growth','trade-builds-bridges':'prosperity','earn-your-place':'growth','knowledge-is-wealth':'balanced','our-island-our-future':'balanced'};
export type DialogueOwner={x:number;z:number;wood:number;combatLoot?:string};
export function stewardDialogueModel(owner:DialogueOwner){
 const d=islandDevelopment(owner),cards=(d.steward.cards??[]).flatMap(id=>{const card=kingdomFocusCards.find(c=>c.id===id);return card?[{id:card.id,name:card.name,icon:card.icon,plan:cardPlans[card.id]}]:[];});
 const scores=new Map<StewardFocus,number>();for(const card of cards)scores.set(card.plan,(scores.get(card.plan)??0)+1);
 const recommended=[...scores].sort((a,b)=>b[1]-a[1]||Number(b[0]===d.steward.focus)-Number(a[0]===d.steward.focus))[0]?.[0]??'balanced';
 return {d,cards,recommended,development:philosophyDevelopmentLine(d),plans:dialoguePlans,residents:d.residents.flatMap((w,i)=>residentPresent(d,i)?[{id:w.id,name:residentName(d,i,islandCottages[i].resident),job:w.job,store:w.shopStore,locked:d.steward.locks.includes(w.id)}]:[])};
}
/** Probe the authoritative job rules against a copy; opening dialogue never assigns work. */
export function stewardDialogueJobs(owner:DialogueOwner,resident:string,now=Date.now()):{job:ResidentJob;name:string;okay:boolean;reason:string;store?:string}[]{
 const jobs:ResidentJob[]=['wood','stone','build','cook','farmer','rest','carpenter','courier','smith','tailor','gardener','alchemist','miller','baker','teacher','innkeeper','guard'];
 const result:{job:ResidentJob;name:string;okay:boolean;reason:string;store?:string}[]=jobs.map(job=>{const result=assignResident({...owner},{id:resident,job},now);return {job,name:residentJobNames[job],okay:result.ok,reason:result.ok?'':result.message};});
 for(const store of visitorGoods){const check=assignResident({...owner},{id:resident,job:'shopkeeper',store:store.id},now);result.push({job:'shopkeeper',store:store.id,name:'Run '+store.id+' shop',okay:check.ok,reason:check.ok?'':check.message});}return result;
}
