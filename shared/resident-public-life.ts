import {leisureSeatScore} from './leisure-preferences';
import type {IslandDevelopment} from './island-development';
import {islandCottages} from './island-development';
import {residentPresent} from './kingdom';
import {residentRoutine} from './resident-schedules';
import {residentPersonality} from './resident-personality';
import {residentName} from './resident-migration-model';
import {publicBenchSeats} from './island-social';
import {friendshipOrder,residentFriends,friendThreshold} from './resident-friendships';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {residentShoppingNow} from './resident-economy';
import {residentFurnishingNow} from './resident-furnishing';
import {residentMealBreak} from './island-food';
import {schoolBusy} from './kingdom-school-model';
import {squareArrivalReady} from './public-square-growth';
import {residentCompanyNeed} from './resident-fulfilment';

export function publicLifeAvailable(d:IslandDevelopment,i:number,at:number){const w=d.residents[i],phase=residentRoutine(d,i,at).phase;return residentPresent(d,i)&&w.hunger>35&&w.rest>=20&&!foreignShoppingAway(w,at)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<60000)&&!w.movePlan&&!residentShoppingNow(d,i,at)&&!residentFurnishingNow(d,i,at)&&!residentMealBreak(d,i,at)&&!schoolBusy(d,'resident',w.id,at)&&(phase==='leisure'||phase==='work'&&w.job==='rest');}
/** Reserve real seat coordinates, pairing friends before singles. No NPC plans call each other. */
export function publicLeisureSeats(d:IslandDevelopment,at:number){
 const seats=publicBenchSeats(d).filter(s=>s.placedAt<=at),people=d.residents.map((_,i)=>i).filter(i=>publicLifeAvailable(d,i,at)),order=friendshipOrder(d,people),used=new Set<number>(),assigned=new Map<number,typeof seats[number]&{friend?:string}>();
 const ranked=(i:number)=>seats.map((s,n)=>({s,n})).filter(v=>!used.has(v.n)&&(!v.s.square||squareArrivalReady(v.s.placedAt,i,at))).sort((a,b)=>{
  const score=(s:typeof a.s)=>leisureSeatScore(d,residentPersonality(d,i),d.residents[i].citizen?.uid??d.residents[i].id,s);return score(b.s)-score(a.s)||a.n-b.n;
 });
 for(const i of order){if(assigned.has(i))continue;const known=residentFriends(d,i).find(f=>f.score>=friendThreshold&&people.includes(f.index)&&!assigned.has(f.index)),company=residentCompanyNeed(d,i,at),newNeighbour=company>0?people.filter(j=>j!==i&&!assigned.has(j)&&residentPersonality(d,j).sociability>=35).sort((a,b)=>residentCompanyNeed(d,b,at)-residentCompanyNeed(d,a,at)||a-b)[0]:undefined,friend=known??(newNeighbour!==undefined?{index:newNeighbour}:undefined);
  if(friend){const pair=ranked(i).find(v=>ranked(friend.index).some(q=>q.n!==v.n&&q.s.decor===v.s.decor));if(pair){const other=ranked(friend.index).find(q=>q.n!==pair.n&&q.s.decor===pair.s.decor)!.n;used.add(pair.n);used.add(other);assigned.set(i,{...pair.s,friend:residentName(d,friend.index,islandCottages[friend.index].resident)});assigned.set(friend.index,{...seats[other],friend:residentName(d,i,islandCottages[i].resident)});continue;}}
  const single=ranked(i)[0];if(single){used.add(single.n);assigned.set(i,single.s);}
 }
 return assigned;
}
