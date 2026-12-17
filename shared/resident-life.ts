import {kingdomLifeOpportunities,kingdomLifeAction,type KingdomLifeActivity} from './kingdom-life-opportunities';
import {citizenAge} from './citizen-life-model';
import {residentOpeningVisit} from './building-opening';
import {publicLifeAvailable,publicLeisureSeats} from './resident-public-life';
import {residentCompanyNeed} from './resident-fulfilment';
import {philosophyDecisionBias} from './kingdom-focus-model';
import {islandDeposits} from './island-deposits';
import {schoolScene} from './kingdom-school';
import {citizenHomeSites} from './citizen-housing';
import {activeChildCare} from './citizen-families-model';
import {activeHomeMove} from './citizen-residence';
import {residentHomeSite} from './citizen-lives';
import {residentPersonalAffinity} from './resident-emotions';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {residentGoalLeisureBonus} from './resident-goals-model';
import {chooseNpcAction,type NpcOpportunity,type NpcDecision} from './npc-decisions';
import {residentPersonality} from './resident-personality';
import {requestNeedsAttention} from './resident-requests';
import {personalHomeLeisure,type HomeLeisureActivity} from './resident-home-leisure';
import {friendAtLeisure} from './resident-friendships';
import {residentTavernSeat} from './island-social';

import {residentRoutine} from './resident-schedules';
import {residentPresent} from './kingdom';
import {islandCottages,islandCottageSites,islandCottageDoor,islandHall,cottageBuilt,type IslandDevelopment} from './island-development';
import {projectComplete,islandProjectEntrance,islandProjectBox} from './island-planning';
import {mealSeat,kitchenSite} from './island-food';
import {personalIslandWalkable,islandHouse} from './personal-island';
export const residentLeisureInterval=120000,residentLifeWalkTime=18000,residentDoorTime=2500;
export type ResidentActivity=HomeLeisureActivity|KingdomLifeActivity|'sleep'|'nap'|'meal-wait'|'garden'|'workshop'|'shopping-street'|'tavern'|'socialise'|'bench'|'stroll'|'moving-home'|'child-care'|'school'|'opening';
export function residentLifeTargetSafe(d:IslandDevelopment,p:{x:number;z:number}){return personalIslandWalkable(p.x,p.z,d.resources??null)&&![...citizenHomeSites(d).filter(h=>h.id.startsWith('home:')),islandHall,islandHouse,...islandCottageSites(d).filter((_,i)=>cottageBuilt(d.cottages[i])),...d.projects.map(islandProjectBox)].some(b=>Math.abs(p.x-b.x)<b.w/2+.5&&Math.abs(p.z-b.z)<b.d/2+.5);}
type LifeChoice={moveUntil?:number;activity:ResidentActivity;target:{x:number;z:number};reason:string;seated:boolean;heading:number;inside:boolean;choice?:NpcDecision};
function freePlan(d:IslandDevelopment,i:number,at:number):LifeChoice{const w=d.residents[i],home=islandCottageDoor(residentHomeSite(d,i)),routine=residentRoutine(d,i,at),slot=Math.max(0,Math.floor((at-routine.since)/residentLeisureInterval)),choose=<T>(values:T[])=>values.length?values[(i+slot)%values.length]:undefined;
 const result=(activity:ResidentActivity,target:{x:number;z:number},reason:string,seated=false,heading=180,inside=false)=>({activity,target,reason,seated,heading,inside});
 const options:NpcOpportunity<ReturnType<typeof result>>[]=[],offer=(plan:ReturnType<typeof result>,base:number,weights:NpcOpportunity['weights'],relationship=0)=>options.push({key:plan.activity+':'+plan.target.x+':'+plan.target.z,value:plan,base:base+residentGoalLeisureBonus(w,plan.activity),weights,relationship,reason:plan.reason,distance:Math.hypot(plan.target.x-home.x,plan.target.z-home.z),duration:residentLeisureInterval});
 if(w.rest<20)return result('nap',home,'Tired / Resting at home',false,180,true);
 const kitchen=kitchenSite(d);if(w.hunger<=35&&kitchen){const seat=mealSeat(d,i)!;if(residentLifeTargetSafe(d,seat))return result('meal-wait',seat,d.meals?'Hungry / Waiting for the shared meal':'Hungry / Checking the Kitchen',true,seat.heading);}
 const personal=personalHomeLeisure(d,i,at,slot);if(w.happiness>=50&&personal&&residentLifeTargetSafe(d,personal.target))offer({...personal,inside:false},42,{curiosity:5,caution:4,generosity:personal.activity==='home-hosting'?12:0},personal.friendship?24:personal.activity==='home-visit'?8:0);
 const leisure=d.residents.map((_,j)=>j).filter(j=>residentPresent(d,j)&&(residentRoutine(d,j,at).phase==='leisure'||d.residents[j].job==='rest'));
 const rawBench=publicLeisureSeats(d,at).get(i),bench=rawBench&&residentLifeTargetSafe(d,rawBench)?rawBench:undefined;
 const friend=friendAtLeisure(d,i,at),tavern=residentTavernSeat(d,i);if(tavern&&residentLifeTargetSafe(d,tavern))offer(result('tavern',tavern,w.spending?.lastOutingAt&&at>=w.spending.lastOutingAt&&at-w.spending.lastOutingAt<120000?'Enjoying a supper paid from my earnings':'Seeking company at the Tavern',true,tavern.heading),50,{sociability:20,generosity:5},friend?20:0);
 const garden=choose(d.decor.filter(p=>p.kind==='garden'||p.kind==='tree').flatMap(p=>{const a=i*Math.PI/4;const point={x:p.x+Math.cos(a)*(2.1+i%2*.35),z:p.z+Math.sin(a)*(2.1+i%2*.35),heading:Math.atan2(-Math.cos(a),-Math.sin(a))*180/Math.PI};return residentLifeTargetSafe(d,point)?[point]:[]}));
 const workshop=choose(d.projects.filter(p=>['blacksmith','tailor','stoneworks'].includes(p.id)&&projectComplete(p)).flatMap(p=>{const q=islandProjectEntrance(p),r=p.rotation*Math.PI/2,point={x:q.x+Math.cos(r)*(i%2?-2:2)-Math.sin(r)*2,z:q.z+Math.sin(r)*(i%2?-2:2)+Math.cos(r)*2};return residentLifeTargetSafe(d,point)?[point]:[]}));
 const market=choose(d.projects.filter(p=>['tailor','potions','blacksmith'].includes(p.id)&&projectComplete(p)).flatMap(p=>{const q=islandProjectEntrance(p),r=p.rotation*Math.PI/2,point={x:q.x+Math.cos(r)*(i%2?2.5:-2.5)-Math.sin(r)*2,z:q.z+Math.sin(r)*(i%2?2.5:-2.5)+Math.cos(r)*2};return residentLifeTargetSafe(d,point)?[{...point,heading:Math.atan2(p.x-point.x,p.z-point.z)*180/Math.PI}]:[]}));
 const neighbours=leisure.filter(j=>j!==i).flatMap(j=>{const door=islandCottageDoor(residentHomeSite(d,j)),point={x:door.x+1.8,z:door.z+1};return residentLifeTargetSafe(d,point)?[{j,point,affinity:residentPersonalAffinity(d,i,j,at)}]:[];});
 const preferred=neighbours.slice().sort((a,b)=>b.affinity-a.affinity||a.j-b.j).find(n=>n.affinity>=1.5),neighbour=preferred??neighbours.find(n=>n.j===friend?.index)??choose(neighbours.sort((a,b)=>(b.j===friend?.index?1:0)-(a.j===friend?.index?1:0))),social=neighbour?.point;
 const low=w.happiness<50,company=residentCompanyNeed(d,i,at);
 if(social)offer(result('socialise',social,preferred?'Seeking '+(d.residents[preferred.j].citizen?.name??islandCottages[preferred.j].resident)+'’s company / Remembers their kindness':low?'Low spirits / Visiting a neighbour':'Seeking company / Visiting a neighbour'),low?100:36,{sociability:24,generosity:8},(friend?12:0)+(preferred?.affinity??0));
 if(bench)offer(result(low||bench.friend?'socialise':'bench',bench,bench.friend?'Meeting '+bench.friend+' at '+bench.place.toLowerCase():low?'Low spirits / Taking a break in the square':company>0&&bench.square?'Seeking company at the village square':bench.square?'Enjoying the village square':'Resting on a quiet public bench',true,bench.heading),(low?110:bench.friend?66:bench.square?34:30)+(bench.square?company:0),{caution:10,sociability:bench.square?12:4},bench.friend?22:friend&&residentPersonality(d,friend.index).sociability<35?8:0);
 if(garden)offer(result('garden',garden,'Enjoying the garden',false,garden.heading),40,{caution:12,curiosity:8,sociability:-12});
 if(workshop)offer(result('workshop',workshop,'Curious about the makers and their work'),40,{curiosity:18,ambition:8,diligence:6});
 if(market)offer(result('shopping-street',market,'Browsing shop displays',false,market.heading),40,{sociability:18,ambition:8,curiosity:8});
 // A modest island still offers different interests without requiring a specialist shopping district.
 const localWork=choose(d.projects.filter(p=>projectComplete(p)&&['kitchen','lumberyard','vegetable-patch'].includes(p.id)).flatMap(p=>{const q=islandProjectEntrance(p),point={x:q.x+(i%2?2:-2),z:q.z+2};return residentLifeTargetSafe(d,point)?[{point,name:p.id==='kitchen'?'Kitchen':p.id==='lumberyard'?'Lumberyard':'growing beds'}]:[];}));
 if(localWork)offer(result('workshop',localWork.point,'Checking the '+localWork.name+' / Planning useful work'),30,{diligence:24,ambition:10,curiosity:6});
 const discovery=choose(islandDeposits(d.resources).filter(p=>p.strength>0).flatMap(p=>{const point=[{x:p.x+2,z:p.z},{x:p.x-2,z:p.z},{x:p.x,z:p.z+2}].find(q=>residentLifeTargetSafe(d,q));return point?[{point,name:p.name}]:[];}));
 if(discovery)offer(result('stroll',discovery.point,'Exploring the island / Looking at '+discovery.name),32,{curiosity:28,caution:-8});
 const candidates=[{x:islandHall.board.x-4+(i%4)*2.2,z:islandHall.board.z+2+Math.floor(i/4)*1.8},{x:home.x+(i%2?2:-2),z:home.z+1}].filter(p=>residentLifeTargetSafe(d,p));
 const walk=choose(candidates)??home;offer(result('stroll',walk,'Taking a quiet walk'),20,{curiosity:10,caution:-5});
 const traits=residentPersonality(d,i),hobbyists=d.residents.map((v,j)=>({v,j,p:residentPersonality(d,j)})).filter(({v,j})=>publicLifeAvailable(d,j,at)&&(!v.citizen?.life||citizenAge(v.citizen.life,at)>=18)).sort((a,b)=>(b.p.caution+b.p.diligence)-(a.p.caution+a.p.diligence)||a.j-b.j),hobbySlot=hobbyists.findIndex(v=>v.j===i);for(const o of kingdomLifeOpportunities(d,{index:hobbySlot<2?hobbySlot:8,traits,adult:!w.citizen?.life||citizenAge(w.citizen.life,at)>=18,home},at,p=>residentLifeTargetSafe(d,p)))options.push({...o,value:{...o.value,seated:false,inside:false},base:o.base-philosophyDecisionBias(d.steward.cards,traits,kingdomLifeAction(o.value.activity))});const selected=chooseNpcAction(traits,options.map(o=>({...o,base:o.base+(o.urgent?0:philosophyDecisionBias(d.steward.cards,traits,kingdomLifeAction(o.value.activity)))})),at,w.mind?.leisure,w.mind?.failures);
 return selected?{...selected.opportunity.value,choice:selected.decision}:result('stroll',home,'Waiting for a safe route');
}
/** Choices are deterministic from saved needs, personality and the shared clock. They never change jobs or spend stock. */
export function residentLifePlan(d:IslandDevelopment,i:number,now:number,players:{id:string;x:number;z:number}[]=[],position?:{x:number;z:number}){if(foreignShoppingAway(d.residents[i],now)||!residentPresent(d,i))return;const move=activeHomeMove(d,d.residents[i].citizen?.uid);if(move)return {activity:'moving-home' as ResidentActivity,target:move.to,origin:move.from,home:move.to,startedAt:move.startedAt,moveUntil:move.arrivesAt,key:'home-move:'+move.person+':'+move.startedAt,reason:'Moving in with my partner',seated:false,heading:180,inside:false,choice:undefined};const child=activeChildCare(d,d.residents[i].citizen?.uid,now),care=child?.careTask;if(care)return {activity:'child-care' as ResidentActivity,target:care.to,origin:care.from,home:care.to,startedAt:care.startedAt,moveUntil:care.pickupAt,key:'child-care:'+child!.id+':'+care.startedAt,reason:'Caring for '+child!.name,seated:false,heading:-residentHomeSite(d,i).rotation*90,inside:false,choice:undefined};const lesson=schoolScene(d,'resident',d.residents[i].id,now);if(lesson)return {activity:'school' as ResidentActivity,target:lesson.to,origin:lesson.from,home:lesson.from,startedAt:lesson.startedAt,moveUntil:lesson.moveUntil,key:lesson.key,reason:lesson.reason,seated:lesson.seated,heading:-(d.projects.find(p=>p.id==='school')?.rotation??0)*90+180,inside:false,choice:undefined};const routine=residentRoutine(d,i,now),home=islandCottageDoor(residentHomeSite(d,i));if(routine.phase==='work'&&d.residents[i].job!=='rest')return;const nap=d.residents[i].restBreak,recovering=!!nap&&now<nap.until,sleeping=routine.phase==='sleep'||recovering,plan=sleeping?{choice:undefined,activity:(recovering?'nap':'sleep') as ResidentActivity,target:home,reason:recovering?'Tired / Taking a short nap at home':'Going home to sleep',seated:false,heading:-residentHomeSite(d,i).rotation*90+180,inside:true}:freePlan(d,i,now),slot=sleeping?0:Math.max(0,Math.floor((now-routine.since)/residentLeisureInterval)),startedAt=sleeping?(recovering?nap!.startedAt:routine.since):Math.max(routine.since+slot*residentLeisureInterval,d.residents[i].citizen?.life?.movedAt??0),previous=!sleeping&&(d.residents[i].citizen?.life?.movedAt??0)>=routine.since+slot*residentLeisureInterval?home:sleeping?freePlan(d,i,routine.since-1).target:slot>0?freePlan(d,i,startedAt-1).target:home;
 const opening=!sleeping?residentOpeningVisit(d,i,now,p=>residentLifeTargetSafe(d,p)):undefined;if(opening)return opening;
 const request=d.requests.active,here=position??previous;if(request?.resident===d.residents[i].id&&requestNeedsAttention(d,request)&&!plan.inside&&plan.activity!=='meal-wait'){const near=players.filter(p=>Math.hypot(p.x-here.x,p.z-here.z)<=12).sort((a,b)=>Math.hypot(a.x-here.x,a.z-here.z)-Math.hypot(b.x-here.x,b.z-here.z)||a.id.localeCompare(b.id))[0];if(near){const cx=Math.round(near.x/2)*2,cz=Math.round(near.z/2)*2,target=[{x:cx-2,z:cz},{x:cx+2,z:cz},{x:cx,z:cz+2},{x:cx,z:cz-2}].find(p=>residentLifeTargetSafe(d,p));if(target)return {...plan,moveUntil:undefined,target,seated:false,heading:Math.atan2(near.x-target.x,near.z-target.z)*180/Math.PI,reason:'Would like a word',home,origin:previous,startedAt,key:'request:'+request.key+':'+target.x+':'+target.z};}}
 return {...plan,moveUntil:undefined,home,origin:previous,startedAt,key:routine.phase+':'+routine.since+':'+slot+':'+plan.activity+':'+plan.target.x+':'+plan.target.z};}
export function residentGreetingRange(i:number,d:IslandDevelopment){return 3+residentPersonality(d,i).sociability*.03;}
export function residentGreetingCooldown(i:number,d:IslandDevelopment){return 60000-residentPersonality(d,i).sociability*300;}
