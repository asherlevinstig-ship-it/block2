import {noteResidentEmotionalEncounter} from './resident-emotions';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {exchangeResidentAccounts,rememberResidentContacts} from './resident-accounts';
import {noteResidentCompany} from './resident-fulfilment';
import type {IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {residentLifePlan,residentLifeWalkTime} from './resident-life';
import {residentRoutine} from './resident-schedules';
import {hasIslandBuilding} from './island-planning';
export const friendshipInterval=300000,friendThreshold=20,closeFriendThreshold=60,missingFriendDuration=80*60000;
const ids=['willow','meadow','sunrise','brook','cedar','fern','oak','starling'];
const names=['Mara','Bram','Nell','Iris','Finn','Ada','Oren','Lark'];
export type ResidentBond={a:string;b:string;score:number;lastMeal:number;apartSince:number};
export type ResidentFriendships={startedAt:number;lastAt:number;bonds:ResidentBond[];events:{at:number;a:string;b:string;kind:'friends'|'close'|'missed'|'reunion'}[]};
const n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function readFriendships(raw:unknown):ResidentFriendships{const r=raw as any,seen=new Set<string>();return {startedAt:n(r?.startedAt),lastAt:Math.max(n(r?.lastAt),n(r?.startedAt)),bonds:Array.isArray(r?.bonds)?r.bonds.slice(0,56).flatMap((b:any)=>{if(!b||!ids.includes(b.a)||!ids.includes(b.b)||b.a===b.b)return [];const [a,c]=[b.a,b.b].sort((x,y)=>ids.indexOf(x)-ids.indexOf(y)),key=a+':'+c;if(seen.has(key))return [];seen.add(key);return [{a,b:c,score:n(b.score,100),lastMeal:n(b.lastMeal),apartSince:n(b.apartSince)}];}).slice(0,28):[],events:Array.isArray(r?.events)?r.events.slice(-8).flatMap((e:any)=>e&&ids.includes(e.a)&&ids.includes(e.b)&&e.a!==e.b&&['friends','close','missed','reunion'].includes(e.kind)&&n(e.at)?[{at:n(e.at),a:e.a,b:e.b,kind:e.kind}]:[]):[]};}
export function startFriendships(d:IslandDevelopment,now:number){if(d.friendships.startedAt)return false;d.friendships.startedAt=d.friendships.lastAt=now;return true;}
export function capFriendships(d:IslandDevelopment,now:number){const f=d.friendships;if(!f.startedAt)return false;const floor=Math.max(d.hall.builtAt,now-(hasIslandBuilding(d,'warehouse')?24:8)*3600000);if(f.lastAt>=floor)return false;f.lastAt=floor;for(const b of f.bonds)b.lastMeal=Math.max(b.lastMeal,floor);return true;}
export const bondRank=(score:number)=>score>=closeFriendThreshold?'Close friend':score>=friendThreshold?'Friend':'Getting acquainted';
export function residentFriends(d:IslandDevelopment,i:number){return d.friendships.bonds.filter(b=>b.a===ids[i]||b.b===ids[i]).map(b=>{const id=b.a===ids[i]?b.b:b.a,index=ids.indexOf(id);return {...b,id,index,name:d.residents[index].citizen?.name??names[index],present:residentPresent(d,index),rank:bondRank(b.score)};}).sort((a,b)=>b.score-a.score||a.index-b.index);}
export function friendshipEffects(d:IslandDevelopment,i:number,now=Date.now()){const friends=residentFriends(d,i).filter(b=>b.score>=friendThreshold);const bonus=residentPresent(d,i)?Math.min(3,friends.filter(b=>b.present).reduce((sum,b)=>sum+(b.score>=closeFriendThreshold?2:1),0)):0,missing=friends.filter(b=>!b.present&&b.apartSince>0&&now>=b.apartSince&&now-b.apartSince<missingFriendDuration);return {bonus,missing,penalty:missing.length?2:0};}
function record(d:IslandDevelopment,b:ResidentBond,at:number,kind:ResidentFriendships['events'][number]['kind']){d.friendships.events.push({at,a:b.a,b:b.b,kind});d.friendships.events=d.friendships.events.slice(-8);}
/** Coarse bounded social history. Only actual shared meals or compatible scheduled gatherings add points. */
export function advanceFriendships(d:IslandDevelopment,now:number){const f=d.friendships;if(!f.startedAt)return false;let changed=capFriendships(d,now);
 for(let guard=0;guard<288&&f.lastAt+friendshipInterval<=now;guard++){const at=f.lastAt+=friendshipInterval;changed=true;const plans=d.residents.map((_,i)=>residentLifePlan(d,i,at-1));
  for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){
   let bond=f.bonds.find(b=>b.a===ids[i]&&b.b===ids[j]);const a=d.residents[i],b=d.residents[j],together=!foreignShoppingAway(a,at)&&!foreignShoppingAway(b,at)&&residentPresent(d,i)&&residentPresent(d,j)&&(!a.migration||at-a.migrationAt>=60000)&&(!b.migration||at-b.migrationAt>=60000);
   if(bond&&bond.score>=friendThreshold){if(together&&bond.apartSince){bond.apartSince=0;record(d,bond,at,'reunion');}else if(!together&&(residentPresent(d,i)||residentPresent(d,j))&&!bond.apartSince){bond.apartSince=at;record(d,bond,at,'missed');}}
   if(!together)continue;let gain=0;const meal=a.mealAt===b.mealAt?a.mealAt:0,newMeal=meal>f.startedAt&&meal>(bond?.lastMeal??0)&&meal>=at-friendshipInterval&&meal<=at&&a.fedUntil>meal&&b.fedUntil>meal;if(newMeal){gain++;noteResidentEmotionalEncounter(d,i,j,'shared-meal',at);noteResidentEmotionalEncounter(d,j,i,'shared-meal',at);}
   const x=plans[i],y=plans[j],social=['tavern','bench','socialise','garden'];if(x&&y&&social.includes(x.activity)&&social.includes(y.activity)&&!x.inside&&!y.inside&&a.rest>=20&&b.rest>=20&&a.hunger>35&&b.hunger>35&&at-x.startedAt>=residentLifeWalkTime&&at-y.startedAt>=residentLifeWalkTime&&Math.hypot(x.target.x-y.target.x,x.target.z-y.target.z)<=3.2)gain++;
   if(!gain)continue;exchangeResidentAccounts(d,i,j,at);noteResidentCompany(d,i,at);noteResidentCompany(d,j,at);if(!bond){bond={a:ids[i],b:ids[j],score:0,lastMeal:0,apartSince:0};f.bonds.push(bond);}const before=bond.score;bond.score=Math.min(100,bond.score+gain);rememberResidentContacts(d,i,j,bond.score,at);if(newMeal)bond.lastMeal=meal;if(before<friendThreshold&&bond.score>=friendThreshold)record(d,bond,at,'friends');if(before<closeFriendThreshold&&bond.score>=closeFriendThreshold)record(d,bond,at,'close');
  }
 }
 for(const bond of f.bonds.filter(b=>b.score>=friendThreshold)){const a=residentPresent(d,ids.indexOf(bond.a)),b=residentPresent(d,ids.indexOf(bond.b));if(a&&b&&bond.apartSince){bond.apartSince=0;record(d,bond,now,'reunion');changed=true;}else if(a!==b&&!bond.apartSince){bond.apartSince=now;record(d,bond,now,'missed');changed=true;}}
 return changed;
}
/** Stable, unique, compact seat allocation pairs the strongest friends first. */
export function friendshipOrder(d:IslandDevelopment,people:number[]){const edges=d.friendships.bonds.filter(b=>b.score>=friendThreshold&&people.includes(ids.indexOf(b.a))&&people.includes(ids.indexOf(b.b))).sort((a,b)=>b.score-a.score||ids.indexOf(a.a)-ids.indexOf(b.a)||ids.indexOf(a.b)-ids.indexOf(b.b)),order:number[]=[];for(const i of people){const g=d.residents[i].goals?.active;if(g?.kind==='friendship'&&people.includes(ids.indexOf(g.subject))&&!edges.some(b=>b.a===ids[i]&&b.b===g.subject||b.b===ids[i]&&b.a===g.subject))edges.push({a:ids[i],b:g.subject,score:15,lastMeal:0,apartSince:0});}for(const b of edges){const a=ids.indexOf(b.a),c=ids.indexOf(b.b);if(!order.includes(a)&&!order.includes(c))order.push(a,c);}return [...order,...people.filter(i=>!order.includes(i))];}
export function residentSeatIndex(d:IslandDevelopment,i:number){const present=d.residents.map((_,j)=>j).filter(j=>residentPresent(d,j));return friendshipOrder(d,present).indexOf(i);}
export function friendAtLeisure(d:IslandDevelopment,i:number,at:number){return residentFriends(d,i).find(b=>b.score>=friendThreshold&&b.present&&residentRoutine(d,b.index,at).phase==='leisure'&&d.residents[b.index].rest>=20&&d.residents[b.index].hunger>35);}
export function friendshipMessage(d:IslandDevelopment,i:number,now:number){const effects=friendshipEffects(d,i,now);if(effects.missing.length)return 'I miss '+effects.missing[0].name+'. The island feels different without them.';const friend=friendAtLeisure(d,i,now);return friend?'Good to see you, '+friend.name+'. Shall we sit together?':'';}
export function residentFriendLine(d:IslandDevelopment,i:number,now:number){const people=d.residents.map((_,j)=>j).filter(j=>residentPresent(d,j)&&residentRoutine(d,j,now).phase==='leisure');return people.length&&people[Math.floor(now/12000)%people.length]===i&&now%12000<5000?friendshipMessage(d,i,now):'';}
