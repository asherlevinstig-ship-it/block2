import type {IslandDevelopment} from './island-development';
import type {CitizenLife} from './citizen-life-model';
import {citizenAge} from './citizen-life-model';
import {awakeningEvent,citizenClasses} from './citizen-awakening-model';
import {chooseNpcAction,type NpcPersonality} from './npc-decisions';
import {projectComplete} from './island-planning';
import {discoveredDeposit} from './island-deposits';
import {currentForge} from './kingdom-development-model';
import type {CitizenGiftGoal} from './citizen-gift-model';

const home=(d:IslandDevelopment)=>d.kingdom.publicId??'slot:'+(d.worldSlot??'solo');
const shops:Record<string,[string,string]>={smith:['blacksmith','Blacksmith'],tailor:['tailor','Tailor Store'],carpenter:['lumberyard','Lumberyard'],alchemist:['potions','Potion Shop'],cook:['kitchen','Kitchen']};
const built=(d:IslandDevelopment,id:string)=>d.projects.some(p=>p.id===id&&projectComplete(p));
export function giftGoal(life:CitizenLife,traits:NpcPersonality):CitizenGiftGoal{
 return life.gift?.goal??chooseNpcAction(traits,[{key:'mastery',value:'mastery' as const,base:40,reason:'Develop my gift through practice.',weights:{ambition:22,curiosity:18,diligence:10}},{key:'service',value:'service' as const,base:40,reason:'Use my gift to help neighbours.',weights:{generosity:26,sociability:16,caution:4}}],0)!.opportunity.value;
}
/** Local facts only. A blueprint, a large treasury or old ability XP is not a workplace. */
export function citizenGiftConditions(d:IslandDevelopment,life:CitizenLife|undefined,job:string){
 const cls=life?.awakening?.class;if(!cls)return;
 const matching=awakeningEvent(job)===citizenClasses[cls].event;
 if(cls==='artificer'){
  const preferred=shops[job],shop=preferred??Object.values(shops).find(([id])=>built(d,id)),buildingWork=d.projects.some(p=>!projectComplete(p)&&p.placedAt>0)||d.cottages.some(c=>c.wood>0&&!c.builtAt),facility=job==='build'?buildingWork:!!shop&&built(d,shop[0]),place=job==='build'?'approved building projects':shop?.[1]??'a craft workshop';
  const supplies=job==='cook'?d.vegetables>=2:job==='alchemist'?d.herbs>=2:true;
  return {matching,facility,supplies,place,quality:shop?.[0]==='blacksmith'&&!!currentForge(d)?.completedAt?1:0,need:!facility?'Needs '+place+' to practise the gift.':!matching?'Wants suitable crafting work when there is useful demand.':!supplies?'Needs '+(job==='cook'?'vegetables':'herbs')+' for normal supplied work.':'A suitable workplace supports this gift.'};
 }
 if(cls==='druid'){
  const farm=built(d,'vegetable-patch')||!!discoveredDeposit(d,'farmer'),garden=built(d,'herb-garden')||!!discoveredDeposit(d,'gardener'),facility=job==='farmer'?farm:job==='gardener'?garden:farm||garden,place=job==='gardener'?'Herb Beds':job==='farmer'?'growing ground':'growing ground or Herb Beds';
  return {matching,facility,supplies:true,place,quality:Number(d.resources?.water.kind!=='none'&&!!d.resources)+Number(d.decor.some(p=>p.kind==='garden')),need:!facility?'Needs '+place+' to nurture living things.':!matching?'Wants useful farming or gardening work.':'Growing ground supports this gift.'};
 }
 const facility=built(d,'guard-post')&&built(d,'blacksmith');return {matching,facility,supplies:true,place:'Guard Post and Blacksmith',quality:0,need:!facility?'Needs a Guard Post and Blacksmith to serve safely.':!matching?'Willing to protect neighbours; guard enlistment still needs the usual kit and approval.':'A prepared guard role gives this gift a purpose.'};
}
export function citizenGiftJobBonus(life:CitizenLife|undefined,traits:NpcPersonality,job:string){const cls=life?.awakening?.class;return cls&&awakeningEvent(job)===citizenClasses[cls].event?8+(giftGoal(life!,traits)==='service'?traits.generosity:traits.ambition)*.04:0;}
/** A bounded preference within existing migration food, safety, housing and funding gates. */
export function citizenGiftAttraction(d:IslandDevelopment,life:CitizenLife|undefined,traits:NpcPersonality,job:string){const c=citizenGiftConditions(d,life,job);return c&&c.facility?Math.min(10,3+Number(c.matching)*3+Number(c.supplies)+c.quality+(giftGoal(life!,traits)==='service'?traits.generosity:traits.ambition)*.02):0;}
export function citizenGiftBond(d:IslandDevelopment,life:CitizenLife|undefined,job:string,at:number){const g=life?.gift,c=citizenGiftConditions(d,life,job),recent=!!g&&g.home===home(d)&&g.practiceAt>0&&at>=g.practiceAt&&at-g.practiceAt<=1800000;return recent&&c?.facility?{mood:Math.min(4,Math.floor(g!.support/8)),retention:Math.min(6,Math.floor(g!.support/4))}:{mood:0,retention:0};}
function remember(d:IslandDevelopment,life:CitizenLife,kind:'supported'|'blocked'|'stayed',reason:string,at:number,publish=true){const g=life.gift;if(!g||g.notes.some(n=>n.kind===kind&&n.reason===reason&&at-n.at<1200000))return false;g.notes=[...g.notes,{kind,reason:reason.slice(0,160),at}].slice(-3);if(publish)d.kingdom.events=[...d.kingdom.events,{id:'citizen:'+life.id,kind:'citizen-life' as const,reason:reason.slice(0,160),at}].slice(-12);return true;}
/** Sample on the existing minute clock. Confidence grows only from newly committed ability uses. */
export function advanceCitizenGift(d:IslandDevelopment,life:CitizenLife|undefined,name:string,traits:NpcPersonality,job:string,at:number){
 const a=life?.awakening;if(!life||!a?.class||at<a.awakenedAt||citizenAge(life,at)<18)return false;
 let g=life.gift;if(!g){life.gift={goal:giftGoal(life,traits),home:home(d),startedAt:at,nextAt:at+60000,seenUses:a.uses,practiceAt:0,support:0,notes:[]};return true;}if(at<g.nextAt)return false;
 g.nextAt=at+60000;if(g.home!==home(d)){g.home=home(d);g.startedAt=at;g.support=0;g.practiceAt=0;g.seenUses=a.uses;return true;}
 const c=citizenGiftConditions(d,life,job)!,before=g.support,newPractice=a.uses>g.seenUses&&a.lastUsedAt>=g.startedAt&&a.lastUsedAt<=at&&at-a.lastUsedAt<=600000;g.seenUses=a.uses;
 if(c.facility&&c.matching&&newPractice){g.support=Math.min(100,g.support+8);g.practiceAt=a.lastUsedAt;}else if(!c.facility)g.support=Math.max(0,g.support-2);
 if(before<16&&g.support>=16)remember(d,life,'supported',name+': '+c.place+' lets me develop my gift'+(g.goal==='service'?' and help my neighbours.':' through useful practice.'),at);
 if(!c.facility&&at-g.startedAt>=600000&&g.notes.at(-1)?.kind!=='blocked')remember(d,life,'blocked',name+': '+c.need,at);
 return true;
}
export function rememberGiftStay(d:IslandDevelopment,life:CitizenLife|undefined,name:string,job:string,at:number){if(!life||!citizenGiftBond(d,life,job,at).retention)return '';const c=citizenGiftConditions(d,life,job)!;const reason=name+' chose to stay: '+c.place+' and life here help develop the gift.';remember(d,life,'stayed',reason,at,false);return reason;}
export function citizenGiftView(d:IslandDevelopment,life:CitizenLife|undefined,traits:NpcPersonality,job:string,at:number){const cls=life?.awakening?.class,c=citizenGiftConditions(d,life,job);if(!cls||!c)return;const goal=giftGoal(life!,traits),g=life!.gift,bond=citizenGiftBond(d,life,job,at),titles={artificer:{mastery:'Master my awakened craft',service:'Make useful things for neighbours'},druid:{mastery:'Cultivate a thriving garden',service:'Keep neighbours fed and healthy'},warrior:{mastery:'Become a dependable defender',service:'Protect my neighbours'}};
 return {title:titles[cls][goal],reason:goal==='service'?'Generosity and company shape how I want to use my gift.':'Ambition, curiosity and diligence shape how I want to develop my gift.',need:c.need,support:g?.home===home(d)?g.support:0,settled:bond.retention>0,detail:bond.retention?'Real practice is giving this citizen a reason to put down roots.':'Confidence grows through actual uses of the gift in a suitable role.',memory:g?.notes.length?'Memory: '+g.notes.at(-1)!.reason:'',steward:d.steward.enabled?'The Steward favours suitable people for useful, funded work. Food, rest and existing job locks come first.':'Enable the Steward for routine work support. Existing jobs and instructions remain in place.'};
}
