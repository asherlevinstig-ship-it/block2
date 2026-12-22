import type {IslandDevelopment} from './island-development';
import {kingdomFocusCards,philosophyAgreement,type KingdomFocusId} from './kingdom-focus-model';
import {residentPersonality} from './resident-personality';
import {seededNpcPersonality} from './npc-decisions';
import {kingdomLifeAction} from './kingdom-life-opportunities';
import {villagerSignal,type VillagerActivity} from './villager-readability';

const lines:Record<KingdomFocusId,{emoji:string;support:string;concern:string}>={
 'everyone-has-a-home':{emoji:'🏡',support:'I like making our homes feel welcoming.',concern:'Homes matter, but I want room for my ambitions too.'},
 'no-one-left-behind':{emoji:'🤝',support:'Looking after neighbours matters to me.',concern:'I like having time for my own plans too.'},
 'trade-builds-bridges':{emoji:'🪙',support:'I like living somewhere that welcomes trade.',concern:'I prefer a quieter life to all this trading.'},
 'earn-your-place':{emoji:'⚒️',support:'I want to get better at a useful craft.',concern:'Life should have room for relaxing too.'},
 'knowledge-is-wealth':{emoji:'📚',support:'There is always something new to learn.',concern:'I would rather get on with practical work.'},
 'strength-protects':{emoji:'🛡️',support:'Being prepared makes me feel safer.',concern:'I would rather explore than always prepare for danger.'},
 'fortune-favours-bold':{emoji:'🧭',support:'I like a kingdom that encourages big ambitions.',concern:'I would feel happier taking fewer risks.'},
 'our-island-our-future':{emoji:'🌿',support:'I like caring for our island’s green spaces.',concern:'I want us to make more use of our resources.'}
};
function currentAction(v:VillagerActivity){
 if(/^going to help|^helping |^bringing timber to|^picking up timber for|^unloading .*timber|^returning after helping/i.test(v.task))return 'help';
 if(v.working)return v.job??'';
 if(v.activity)return kingdomLifeAction(v.activity,v.task);
 if(/reading|studying/i.test(v.task))return 'reading';
 if(/browsing|watching .*airship|watching .*sky routes/i.test(v.task))return 'enterprise';
 if(/craftspeople|makers|workbench|planning useful work/i.test(v.task))return 'workbench';
 if(/garden|green space/i.test(v.task))return 'garden';
 if(/meeting|company|visiting .*neighbou?r|usual meeting spot/i.test(v.task))return 'community';
 if(/practising footwork|checking practice gear/i.test(v.task))return 'train';
 return '';
}
/** Read-only reflection on the person's real activity and independently held personality. */
export function residentValuesThought(d:IslandDevelopment,kind:'resident'|'citizen',id:string,v:VillagerActivity){
 const signal=villagerSignal(v);
 if(signal.urgent||v.incoming||(v.hunger??100)<40||(v.rest??100)<25||/meal|eating|sleep|resting|waiting|returning to work|paid|unpaid|wages/i.test(v.task))return;
 const index=kind==='resident'?d.residents.findIndex(w=>w.id===id):-1,citizen=kind==='citizen'?d.population.citizens?.find(c=>c.id===id):undefined;
 if(index<0&&!citizen||index>=0&&(!d.residents[index].present||d.residents[index].migration==='departing'))return;
 const personality=index>=0?residentPersonality(d,index):citizen!.personalityProfile??seededNpcPersonality(citizen!.id),action=currentAction(v);
 const opinions=[...new Set(d.steward.cards?.filter(Boolean)??[])].flatMap(id=>{
  const card=kingdomFocusCards.find(c=>c.id===id);if(!card)return [];
  const agreement=philosophyAgreement(card.id,personality),relevant=!!action&&((card.actions as Record<string,number>)[action]??0)>0;
  if(agreement>=.2&&relevant||agreement<=-.25&&!v.working&&!v.carrying&&!v.moving)return [{card:card.id,agreement,relevant}];
  return [];
 }).sort((a,b)=>Number(b.relevant)-Number(a.relevant)||Math.abs(b.agreement)-Math.abs(a.agreement)||a.card.localeCompare(b.card));
 const opinion=opinions[0];if(!opinion)return;
 const line=lines[opinion.card],support=opinion.agreement>0;
 return {card:opinion.card,sentiment:support?'support' as const:'concern' as const,emoji:support?line.emoji:'🤔',text:support?line.support:line.concern};
}
/** One short ambient bubble every 90 seconds. Hover and urgent needs take precedence in the view. */
export function ambientValuesCandidate<T extends {key:string;distance:number;urgent:boolean;reaction:unknown}>(people:T[],at:number){
 if(!Number.isFinite(at)||at<0||at%90000<8000||at%90000>=14000)return;
 const eligible=people.filter(p=>p.distance<=12&&!p.urgent&&!!p.reaction).sort((a,b)=>a.key.localeCompare(b.key));
 return eligible[Math.floor(at/90000)%Math.max(1,eligible.length)]?.key;
}
