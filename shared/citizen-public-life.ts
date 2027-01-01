import {familiarVisit} from './citizen-familiar-encounters';
import {kingdomLeisureInfluence} from './kingdom-leisure';
import {quietLeisure,favouritePublicSeat,citizenLeisureTraits} from './leisure-preferences';
import {kingdomLifeOpportunities} from './kingdom-life-opportunities';
import {philosophyDecisionBias} from './kingdom-focus-model';
import {citizenAge} from './citizen-life-model';
import {squareArrivalReady} from './public-square-growth';
import {citizenCompanion,citizenPublicSeats} from './citizen-social-preferences';
import type {IslandDevelopment} from './island-development';
import type {HouseholdCitizen} from './household-citizens-model';
import {citizenHash} from './household-citizens-model';
import {chooseNpcAction,type NpcOpportunity} from './npc-decisions';
import {citizenHomeSites} from './citizen-housing';
import {islandCottageDoor} from './island-development';
import {residentLifeTargetSafe} from './resident-life';
import {publicBenchSeats} from './island-social';
import {islandProjectEntrance,projectComplete} from './island-planning';
import {visitorShopPoint} from './capital-visitors';
import {residentPresent} from './kingdom';
import {worldDayProgress,worldDayDurationMs} from './day-night';

type Stop={point:{x:number;z:number};activity:string;inside:boolean;seated:boolean;heading:number};
/** Read-only choices: visible visits do not manufacture purchases, wages or extra citizens. */
export function citizenPublicStop(d:IslandDevelopment,c:HouseholdCitizen,slot:number,index:number,at=slot*180000):Stop{
 const site=citizenHomeSites(d).find(h=>h.id===c.home)!,home=islandCottageDoor(site),traits=citizenLeisureTraits(c);
 const options:NpcOpportunity<Stop>[]=[],offer=(key:string,point:Stop['point'],activity:string,base:number,weights:NpcOpportunity['weights'],seated=false,heading=180,inside=false)=>{if(!inside&&!residentLifeTargetSafe(d,point))return;options.push({key,value:{point,activity,inside,seated,heading},reason:activity,base:base+citizenHash(c.id+':'+slot+':'+key)%17,weights,distance:Math.hypot(point.x-home.x,point.z-home.z)});};
 const hasPublicSeats=publicBenchSeats(d).some(s=>s.placedAt<=at);const offset=(base:{x:number;z:number},seed:number)=>{const n=(index+seed)%16,a=n*Math.PI/4,r=2+Math.floor(n/8)*1.5;return {x:base.x+Math.cos(a)*r,z:base.z+2+Math.sin(a)*r};};
 const dayStart=Math.round(at-worldDayProgress(at)*worldDayDurationMs);
 const firstMorning=slot===0&&c.joinedAt>=dayStart-worldDayDurationMs&&c.joinedAt<dayStart&&d.population.happiness>=35;
 if(!firstMorning)offer('home',home,d.population.happiness<35?'Keeping close to home while conditions improve':'Taking some quiet time at home',d.population.happiness<35?57:15,{caution:12,sociability:-8},false,180,true);
 const friend=citizenCompanion(d,c,at),seat=citizenPublicSeats(d,at).get(c.id),quiet=quietLeisure(traits),favourite=favouritePublicSeat(d,traits,c.id,at),usualFull=!!favourite&&seat?.decor!==favourite.decor;if(seat)offer('bench',seat,friend?'Sitting near '+friend.name+' at our usual meeting spot':quiet&&!seat.square?(usualFull?'My usual seat is full / Reading at another quiet bench':'Reading at my favourite quiet bench'):usualFull?'Our usual table is full / Trying another public seat':'Taking a break at my favourite public seat',friend?95:quiet&&!seat.square?95:46,{caution:16,sociability:5},true,seat.heading);
 if(friend&&!seat){const host=[c,friend].sort((a,b)=>a.id.localeCompare(b.id))[0],hostSite=citizenHomeSites(d).find(h=>h.id===host.home);if(hostSite){const door=islandCottageDoor(hostSite),point={x:door.x+(host.id===c.id?-1.4:1.4),z:door.z+1.5};offer('friend-visit:'+host.id,point,host.id===c.id?'Spending time with '+friend.name+(hasPublicSeats?' / Our usual table is full':' / Looking for a place to meet'):'Visiting '+friend.name+' outside their home / Our usual table is full',72,{sociability:12,generosity:8});}}
 const squares=d.decor.filter(p=>(p.kind==='village-square'||p.kind==='residents-square')&&squareArrivalReady(p.placedAt,index+3,at)),publicSquare=squares.length?squares[index%squares.length]:undefined,square=offset(publicSquare??{x:-8,z:711},3);offer('square',square,publicSquare?'Meeting neighbours in the village square':'Meeting neighbours near the Town Hall',firstMorning?72:39,{sociability:25,generosity:12});
 for(const p of d.projects.filter(projectComplete)){
  const base=islandProjectEntrance(p),point=offset(base,citizenHash(p.id)%16);
  if(['blacksmith','tailor','potions','kitchen'].includes(p.id)){
   const shop=visitorShopPoint(d,p.id as 'blacksmith'|'tailor'|'potions'|'kitchen');if(shop)offer('market:'+p.id,offset(shop,1),'Browsing the '+(p.id==='potions'?'apothecary':p.id)+' street',35,{sociability:15,curiosity:15,ambition:8},false,Math.atan2(p.x-offset(shop,1).x,p.z-offset(shop,1).z)*180/Math.PI);
  }
  if(d.householdProjects?.some(r=>r.id===p.id&&r.completedAt&&r.supporters.some(s=>s.id===c.id&&s.home===c.home)))offer('our-project:'+p.id,point,'Visiting our suggested '+p.id,48,{curiosity:15,diligence:10,sociability:8});
  if(['lumberyard','blacksmith','stoneworks','tailor'].includes(p.id))offer('workshop:'+p.id,point,'Watching the '+p.id+' craftspeople',34,{curiosity:25,diligence:20,ambition:10});
  if(p.id==='tavern')offer('tavern',point,'Meeting neighbours outside my favourite tavern',traits.sociability>=70?80:41,{sociability:28,generosity:12});
  if(['herb-garden','vegetable-patch'].includes(p.id))offer('garden:'+p.id,point,'Enjoying a quiet garden',36,{caution:20,curiosity:12,sociability:-15});
 }
 const garden=d.decor.find(p=>p.kind==='garden');if(garden)offer('public-garden',offset(garden,2),'Enjoying the public garden',40,{caution:20,curiosity:10,sociability:-15});
 for(const o of kingdomLifeOpportunities(d,{index:index<2?index+2:8,studyIndex:index<2?index+2:8,traits,adult:!c.life||citizenAge(c.life,at)>=18,home},at,p=>residentLifeTargetSafe(d,p)))options.push({...o,value:{point:o.value.target,activity:o.value.reason,inside:false,seated:false,heading:o.value.heading}});
 const animal=familiarVisit(d,c.life,traits,c.life?.adventurer?.duty==='guard'?'guard':c.work?.manual??c.work?.job??'rest',at,p=>residentLifeTargetSafe(d,p));if(animal)offer('familiar-visit:'+animal.site,animal.point,animal.reason,animal.base,animal.weights);
 const culture=kingdomLeisureInfluence(d,at);const influenced=options.map(o=>({...o,base:o.base+culture(traits,o.key.startsWith('public-study:')?'public-study':o.key,o.reason)+(o.key.startsWith('market:')||o.key.startsWith('workshop:')?philosophyDecisionBias(d.steward.cards,traits,o.key.startsWith('market:')?'enterprise':'workbench'):o.key==='tavern'||o.key==='square'||o.key==='bench'?philosophyDecisionBias(d.steward.cards,traits,/reading/i.test(o.reason)?'reading':'community'):o.key.includes('garden')?philosophyDecisionBias(d.steward.cards,traits,'garden'):0)}));
 const decision=chooseNpcAction(traits,influenced,slot*180000)?.opportunity.value;if(decision&&quiet&&!seat&&!friend&&decision.activity.includes('quiet'))decision.activity=publicBenchSeats(d).some(s=>s.placedAt<=at)?'My usual seat is full / '+decision.activity:'Looking for a quiet public seat / '+decision.activity;return decision??{point:home,activity:'Waiting for a safe public route',inside:true,seated:false,heading:180};
}

/** Cull before limiting, preserve nearby actors, and give visible arrivals a modest priority. */
export function nearbyCitizenActors<T extends {id:string;x:number;z:number;priority?:number}>(entries:T[],viewer:{x:number;z:number},active:ReadonlySet<string>,limit:number,range:number):T[]{
 const ranked=entries.filter(e=>Number.isFinite(e.x)&&Number.isFinite(e.z)&&Math.hypot(viewer.x-e.x,viewer.z-e.z)<=range).map(e=>({e,score:Math.hypot(viewer.x-e.x,viewer.z-e.z)-(active.has(e.id)?3:0)-Math.min(6,Math.max(0,e.priority??0))})).sort((a,b)=>a.score-b.score||a.e.id.localeCompare(b.e.id)),chosen:T[]=[],cap=Math.max(0,Math.min(32,Math.floor(limit)));
 for(const {e} of ranked){if(chosen.length>=cap)break;if(chosen.some(v=>v.id===e.id||Math.hypot(v.x-e.x,v.z-e.z)<.8))continue;chosen.push(e);}return chosen;
}

/** Food was already served by the authoritative simulation; this is only its public gathering. */
export function citizenMealStop(d:IslandDevelopment,index:number){const kitchen=d.projects.find(p=>p.id==='kitchen'&&projectComplete(p));if(!kitchen)return;const q=islandProjectEntrance(kitchen),r=kitchen.rotation*Math.PI/2,col=index%6,row=Math.floor(index/6),side=col<3?-1:1,t=side*(2+col%3*1.4),out=2.5+row*1.5,point={x:q.x+Math.cos(r)*t-Math.sin(r)*out,z:q.z+Math.sin(r)*t+Math.cos(r)*out};return residentLifeTargetSafe(d,point)?point:undefined;}
