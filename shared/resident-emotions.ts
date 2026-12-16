import type {IslandDevelopment} from './island-development';
import {residentPersonality} from './resident-personality';
import {emotionalFeelings,emotionalRelationship,appraiseEmotion,neutralFeelings,type EmotionalEventKind,type ResidentEmotions} from './resident-emotions-model';
const country=(d:IslandDevelopment)=>'kingdom:'+(d.kingdom.publicId??d.worldSlot??'home');
export const emotionalResidentId=(d:IslandDevelopment,i:number)=>d.residents[i].citizen?.uid??d.residents[i].accounts?.witness??country(d)+'/'+d.residents[i].id+'/'+d.cottages[i].builtAt;
const personName=(d:IslandDevelopment,i:number)=>d.residents[i].citizen?.name??['Mara','Bram','Nell','Iris','Finn','Ada','Oren','Lark'][i]??'Neighbour';
const latestAchievement=(d:IslandDevelopment,i:number,at:number)=>Math.max(0,...[...(d.residents[i].goals?.history??[]),...(d.residents[i].ambitions?.history??[])].filter(e=>e.outcome==='completed'&&e.at<=at).map(e=>e.at));
function ensure(d:IslandDevelopment,i:number,at:number):ResidentEmotions{const w=d.residents[i];return w.emotions??={startedAt:at,lastAt:at,country:country(d),paidAt:w.paidAt,missed:w.missedPaydays,mealAt:w.mealAt,achievementAt:latestAchievement(d,i,at),feelings:neutralFeelings(),relationships:[],memories:[]};}
/** Sample existing authoritative outcomes. Legacy saves baseline without replaying old events. */
export function advanceResidentEmotions(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(!w.present||!d.cottages[i].builtAt||w.migration==='departing'||w.migration==='arriving'&&at-w.migrationAt<60000)return false;const fresh=!w.emotions,s=ensure(d,i,at);if(at<s.lastAt)return false;
 if(fresh)return true;
 if(s.country!==country(d)){s.country=country(d);s.paidAt=w.paidAt;s.missed=w.missedPaydays;s.mealAt=w.mealAt;s.achievementAt=latestAchievement(d,i,at);return true;}
 let changed=false;const emit=(kind:EmotionalEventKind,eventAt:number,severity=1)=>{changed=appraiseEmotion(s,residentPersonality(d,i),{id:kind+'/'+eventAt+'/'+country(d),at,kind,subject:country(d),name:d.kingdom.publicName??'this kingdom',severity})||changed;};
 if(w.arrears>0&&w.missedPaydays>s.missed)emit('missed-wages',at,w.missedPaydays-s.missed);
 if(w.paidAt>s.paidAt&&w.paidAt<=at)emit('paid-wages',w.paidAt);
 if(w.mealAt>s.mealAt&&w.mealAt<=at&&w.fedUntil>w.mealAt)emit('meal',w.mealAt);
 const achievement=latestAchievement(d,i,at);if(achievement>s.achievementAt)emit('achievement',achievement);
 if(s.paidAt!==w.paidAt||s.missed!==w.missedPaydays||s.mealAt!==w.mealAt||s.achievementAt!==achievement)changed=true;
 s.paidAt=w.paidAt;s.missed=w.missedPaydays;s.mealAt=w.mealAt;s.achievementAt=achievement;return changed;
}
/** Direct encounter only. The relationship is intentionally directional. */
export function noteResidentEmotionalEncounter(d:IslandDevelopment,i:number,j:number,kind:'shared-meal'|'conversation'|'help-received'|'help-given',at:number){if(i===j||!d.residents[i]?.present||!d.residents[j]?.present)return false;const s=ensure(d,i,at),id=emotionalResidentId(d,j);return appraiseEmotion(s,residentPersonality(d,i),{id:kind+'/'+at+'/'+id,at,kind,subject:id,name:personName(d,j)});}
export function residentEmotionalOutlook(d:IslandDevelopment,i:number,at:number){const s=d.residents[i].emotions,f=emotionalFeelings(s,at),r=emotionalRelationship(s,country(d),at),resentment=r?.resentment??0;return {feelings:f,work:Math.max(-5,Math.min(4,f.pride*.05-f.anger*.06)),retention:Math.max(-6,Math.min(3,(r?.trust??0)*.035-resentment*.08)),mood:Math.round(Math.max(-5,Math.min(5,f.contentment*.04+f.pride*.025-f.anger*.05-f.worry*.025))),resentment};}
export function residentPersonalAffinity(d:IslandDevelopment,i:number,j:number,at:number){const r=emotionalRelationship(d.residents[i].emotions,emotionalResidentId(d,j),at);return r?Math.max(-12,Math.min(12,r.affection*.16+r.trust*.08+r.respect*.04-r.resentment*.2)):0;}
export function residentEmotionView(d:IslandDevelopment,i:number,at:number){const s=d.residents[i].emotions,outlook=residentEmotionalOutlook(d,i,at),feelings=Object.entries(outlook.feelings).sort((a,b)=>b[1]-a[1]),top=feelings[0],labels:Record<string,string>={anger:'Upset',worry:'Worried',gratitude:'Grateful',pride:'Proud',contentment:'Content'};return {title:top&&top[1]>=5?labels[top[0]]:'Feeling steady',feelings:feelings.filter(([,v])=>v>=3).map(([k,v])=>({name:k,value:Math.round(v)})),memories:[...(s?.memories??[])].filter(m=>m.at<=at).sort((a,b)=>b.at-a.at).slice(0,4),relationships:(s?.relationships??[]).map(r=>emotionalRelationship(s,r.id,at)!).sort((a,b)=>b.lastAt-a.lastAt).slice(0,4),explanation:outlook.resentment>=8?'Past wage delays are making other kingdoms more appealing.':outlook.feelings.pride>=8?'Recent achievement is encouraging useful practice.':outlook.feelings.gratitude>=8?'Received help is strengthening a personal connection.':'Feelings change through lived experiences. Memories outlast the immediate emotion.'};}
