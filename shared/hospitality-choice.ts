import {hospitalityTravellers,hospitalityInterval,type HospitalityChoice,type HospitalityProblem} from './hospitality-choice-model';
import {islandDevelopment,hallBuilt,type IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {kingdomSafety} from './kingdom-standing';
import {migrationPoint} from './kingdom';
import {innPoint,innGuestProblem} from './kingdom-inn';
import {planVisitorSquare,visitorWalkingPath} from './visitor-square';
import {visitorShopPoint,visitorWalk,visitorBrowse,visitorReturn,type CapitalVisit} from './capital-visitors';
import {availableShelfStock,reserveShopStock,capitalShopClaim} from './retail-stock-model';
import {planCitizenFerryJourney} from './citizen-ferry-journey';
import {hearthgateMooring,type FerryRoute} from './kingdom-ferries';
import {readCombatLoot} from './combat-loot';

type Traveller=typeof hospitalityTravellers[number];
export type HospitalityKingdom={id:string;key:string;slot:number;hero:{combatLoot?:string;name?:string;gold?:number}};
const comparisonLimit=32;
const recent=(event:number,at:number)=>event<=at&&at-event<=3600000;
const nameOf=(party:HospitalityKingdom,d:IslandDevelopment)=>d.visitorAccess.name==='Island Kingdom'?(party.hero.name??'Adventurer')+'’s Kingdom':d.visitorAccess.name;

function addChoice(d:IslandDevelopment,choice:HospitalityChoice) {
 d.visitors.hospitalityChoices=[...(d.visitors.hospitalityChoices??[]),choice].slice(-16);
}

function memory(d:IslandDevelopment,name:Traveller,at:number) {
 const shop=d.visitors.growth?.find(m=>m.name===name&&m.store==='bakery'&&recent(m.lastAt,at));
 const review=d.inn?.reviews.filter(r=>r.name===name&&recent(r.at,at)).at(-1);
 const failed=d.visitors.receipts.filter(r=>r.name===name&&r.source==='capital'&&r.store==='bakery'&&recent(r.at,at)).at(-1);
 const unhappy=!!(shop&&!shop.happy||review&&review.score<4||failed&&failed.outcome!=='bought');
 return {returning:!unhappy&&(!!shop?.happy||!!review&&review.score>=4),unhappy,at:Math.max(shop?.lastAt??0,review?.at??0)};
}

const problemText:Record<HospitalityProblem,string>={
 'bakery-stock':'the Bakery was sold out',
 'bakery-price':'the bread cost too much',
 'room-stock':'no room was ready',
 'room-price':'the room cost too much',
 reception:'reception was closed',
};

/** One comparing traveller per five-minute departure window. Both reports and the reserved loaf commit together. */
export async function dispatchHospitalityTraveller(parties:HospitalityKingdom[],routes:FerryRoute[],locks:Set<string>,save:(entries:[string,Record<string,any>][])=>Promise<unknown>,at:number) {
 const window=Math.floor(at/hospitalityInterval),firstAt=window*hospitalityInterval;
 const kingdoms=parties.map(p=>({p,d:islandDevelopment(p.hero)}));
 if(kingdoms.some(({d})=>d.visitors.hospitalityChoices?.some(c=>c.selected&&c.at>=firstAt)))return {status:'already' as const};
 const name=hospitalityTravellers[window%hospitalityTravellers.length];
 if(kingdoms.some(({d})=>d.visitors.active.some(v=>v.name===name&&v.endAt>at)||d.residents.some(w=>w.present&&w.citizen?.name===name)||d.population.citizens?.some(c=>c.name===name)||d.population.visit&&d.population.visit.endAt>at&&d.population.visit.guests?.includes(name)))return {status:'idle' as const};
 const budget=6+window%3,roomBudget=6+(window+1)%3;
 const sorted=kingdoms.sort((a,b)=>a.p.slot-b.p.slot||a.p.id.localeCompare(b.p.id)),offset=sorted.length>comparisonLimit?window%sorted.length:0;
 const compared=[...sorted.slice(offset),...sorted.slice(0,offset)].slice(0,comparisonLimit);
 const offers=compared.flatMap(({p,d})=>{
  if(!hallBuilt(d)||!d.visitors.startedAt||!hasIslandBuilding(d,'airship-dock')||!hasIslandBuilding(d,'bakery')||kingdomSafety(d,at)<55||d.kingdom.reputation<35)return [];
  const route=planCitizenFerryJourney(routes,hearthgateMooring.id,p.id,at+15000),arrivalAt=route?.at(-1)?.arrivalAt;
  if(!arrivalAt||arrivalAt>at+180000)return [];
  const shelf=d.visitors.shelves.bakery,history=memory(d,name,at),room=innPoint(d)?innGuestProblem(d,at,roomBudget):'no-inn',available=availableShelfStock(d,'bakery',at);
  const problem:HospitalityProblem|undefined=!available?'bakery-stock':shelf.price>budget?'bakery-price':room==='no-inn'?undefined:room;
  const buyAt=arrivalAt+visitorWalk+visitorBrowse,id=d.visitors.nextId;
  const visit:CapitalVisit={id,name,store:'bakery',purpose:'guest',arrivalAt,buyAt,endAt:buyAt+visitorReturn,budget,roomBudget,outcome:'pending',paid:0,leisure:'eat',reason:history.returning?'returning':'welcome',...(history.returning?{returning:true as const}:{})};
  const space=d.visitors.active.length<6&&id<1e9;
  return [{p,d,history,room,problem,price:shelf.price,available,visit,eligible:!!available&&shelf.price<=budget&&space&&!history.unhappy}];
 });
 const favourite=offers.filter(o=>o.history.returning).sort((a,b)=>b.history.at-a.history.at)[0];
 const candidates=offers.filter(o=>o.eligible).map(o=>{
  const shop=visitorShopPoint(o.d,'bakery',o.visit.id),square=o.d.decor.some(s=>(s.kind==='village-square'||s.kind==='residents-square')&&s.placedAt<=at);
  const recommendation=o.d.inn?.reviews.filter(r=>r.name!==name&&hospitalityTravellers.some(friend=>friend===r.name&&!memory(o.d,friend,at).unhappy)&&r.score>=4&&recent(r.at,at)).at(-1);
  const score=(o.room?0:18)+(square?8:0)+(o.history.returning?10:0)+(recommendation?4:0)+o.d.kingdom.reputation/10-o.price*2-(o.visit.arrivalAt-at)/30000;
  return {...o,shop,square,recommendation,score};
 }).sort((a,b)=>b.score-a.score||a.p.slot-b.p.slot);
 const winner=candidates.find(o=>o.shop&&visitorWalkingPath(o.d,migrationPoint(o.d),o.shop));
 if(!winner)return {status:'idle' as const};
 const alternate=favourite&&favourite.p.id!==winner.p.id&&favourite.problem&&(!winner.room||favourite.price>budget||!favourite.available)?favourite:undefined;
 const affected=alternate?[winner,alternate]:[winner];
 if(affected.some(({p})=>locks.has(p.key)))return {status:'retry' as const};
 for(const {p} of affected)locks.add(p.key);
 try {
  const {d,p,visit}=winner;
  if(!reserveShopStock(d,{id:capitalShopClaim(visit.id,visit.arrivalAt),source:'capital',store:'bakery',createdAt:at,expiresAt:visit.endAt}))return {status:'retry' as const};
  const square=winner.shop&&winner.square&&planVisitorSquare(d,visit,winner.shop,at);
  let text=name+' chose your Bakery for affordable bread'+(square?' and a seat in the square':'')+(!winner.room?'. A room was ready at the Inn.':'.');
  if(visit.returning)text=name+' returned for your Bakery'+(!winner.room?' and a ready Inn room.':'.');
  else if(winner.recommendation){visit.referredBy=winner.recommendation.name;visit.reason='recommended';text=name+' chose your Bakery after '+visit.referredBy+' recommended the kingdom.';}
  visit.hospitality=true;
  d.visitors.active.push(visit);d.visitors.nextId++;d.visitors.totalVisitors=Math.min(1e9,d.visitors.totalVisitors+1);
  addChoice(d,{at,name,selected:true,text});
  if(alternate)addChoice(alternate.d,{at,name,selected:false,problem:alternate.problem,...(alternate.problem==='room-price'?{roomBudget}:{}),text:name+' chose '+nameOf(p,d)+' because '+problemText[alternate.problem!]+' here.'});
  const entries=affected.map(({p,d}):[string,Record<string,any>]=>{const book=readCombatLoot(p.hero.combatLoot);book.island=d;return [p.key,{...p.hero,combatLoot:JSON.stringify(book)}];});
  await save(entries);
  for(let i=0;i<affected.length;i++)affected[i].p.hero.combatLoot=entries[i][1].combatLoot;
  return {status:'sent' as const,kingdom:p.id,name};
 }catch{return {status:'retry' as const};}
 finally{for(const {p} of affected)locks.delete(p.key);}
}
