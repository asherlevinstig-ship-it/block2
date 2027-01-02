import {quarryBattleActive} from './quarry-battle-model';
import {convoyRepairPending} from './brightstone-convoy-model';
import {brightstoneOwner,frontierMiningAccess,frontierResourceLock} from './frontier-resource';
import {creditBrightstone,frontierResource} from './frontier-resource-model';
import {beginRoamingPack,advanceRoamingPack,observeRoamingPack,rewardRoamingPack} from './roaming-pack';
import {snapshotProfile} from './profile';
import {kingdomPopulation} from './kingdom-population';
import {type IslandDevelopment} from './island-development';
import {readCombatLoot} from './combat-loot';
import {guildCitizenReady,type GuildParty} from './adventurers-guild';
import {hallUpgradeFunds} from './island-hall-upgrades';
import {planCitizenFerryJourney} from './citizen-ferry-journey';
import type {FerryRoute} from './kingdom-ferries';
import {elderwild} from './frontier-model';
import {miningPlotReason,miningBatch,miningWalkMs,miningEffortMs,type MiningOutpost,type MiningTrip} from './mining-outpost-model';

export function placeMiningOutpost(d:IslandDevelopment,h:{x:number;z:number},p:any,others:{x:number;z:number}[],at:number){
 const fail=(message:string)=>({ok:false,message});
 if(d.steward.miningOutpost)return fail('Your kingdom already has a Brightstone outpost.');
 if(!d.steward.resourceExpedition?.returnedAt)return fail('Bring the first Brightstone expedition home before founding an outpost.');
 const reason=miningPlotReason(p.x,p.z,others);if(reason)return fail(reason);
 if(Math.hypot(h.x-p.x,h.z-p.z)>6)return fail('Walk to your chosen camp site.');
 if(d.hall.tier<2)return fail('Your outpost needs a Tier 2 Town Hall.');
 d.steward.miningOutpost={x:p.x,z:p.z,placedAt:at,enabled:true,waitingWorkers:[],crew:[],fundedAt:0,builtAt:0,buildWork:0,nextAt:at,batchPaid:false,mined:0,delivered:0,shipments:0,spent:0,raid:0,threatAt:0,clearedAt:0,recall:false,status:'Camp marked. The Steward is finding workers and booking supplies.'};
 return {ok:true,message:'Mining camp marked! The Steward needs 12 timber, 30 treasury gold, travel meals and free adult workers.'};
}
export function clearMiningRaid(d:IslandDevelopment,raid:number,at:number){const o=d.steward.miningOutpost;if(!o?.threatAt||o.raid!==raid)return false;if(o.pack?.raid===raid&&!o.pack.clearedAt){const p=o.pack;if(o.mined+p.stolen>24)return false;o.mined+=p.stolen;p.recovered=p.stolen;p.stolen=0;p.health=[0,0];p.clearedAt=at;}if(o.pack?.convoy){const r=o.pack.convoy.repair;r.nextAt=at;if(!o.pack.arrivedAt)r.completedAt=at;}o.threatAt=0;o.clearedAt=at;o.nextAt=at;o.status=convoyRepairPending(o)?'Raiders defeated · Stone recovered. The Steward is booking repair supplies.':'Raid cleared! The crew can resume its next paid shift.';return true;}
const saveBook=(hero:any,d:IslandDevelopment)=>{const b=readCombatLoot(hero.combatLoot);b.island=d;return {...hero,combatLoot:JSON.stringify(b)};};
function journey(routes:FerryRoute[],home:string,kind:MiningTrip['kind'],at:number,stone=0,gold=0,meals=0):MiningTrip|undefined{
 const outward=kind==='crew'||kind==='supplies'||kind==='repair',legs=planCitizenFerryJourney(routes,outward?home:elderwild.id,outward?elderwild.id:home,at+60000+(outward?0:miningWalkMs));
 if(!legs)return;return {kind,legs,startedAt:at,readyAt:legs.at(-1)!.arrivalAt+(outward?miningWalkMs:0),stone,gold,meals};
}
function payCrew(d:IslandDevelopment,o:MiningOutpost,at:number,total:number){for(const member of o.crew){const c=d.population.citizens?.find(c=>c.id===member.id);if(!c)continue;c.work??={job:'rest',lastAt:0,savings:0,xp:0,completed:0,status:'Mining at Brightstone'};c.work.savings=Math.min(1000000,c.work.savings+2);}d.economy.wagesPaid+=o.crew.length*2;d.economy.ledger=[...d.economy.ledger,{at,kind:'wages' as const,amount:o.crew.length*2},{at,kind:'development' as const,amount:total-o.crew.length*2}].slice(-96);}
function reserveWorker(d:IslandDevelopment,id:string,on:boolean){const c=d.population.citizens?.find(c=>c.id===id);if(!c)return;if(on){c.mobility??={goods:{blacksmith:0,tailor:0,potions:0},fedUntil:0};c.mobility.outpostDuty=true;if(c.work)c.work.status='Working at Brightstone outpost';}else if(c.mobility){delete c.mobility.outpostDuty;if(c.work)c.work.status='Returned from Brightstone';}}
/** One bounded effort per tick. No production or raids are backfilled while the server was stopped. */
export function stepMiningOutpost(hero:any,d:IslandDevelopment,home:string,routes:FerryRoute[],at:number,accessCost=0,battleSheltered=false){
 const o=d.steward.miningOutpost;if(!o)return false;const sheltered=battleSheltered||quarryBattleActive(d.steward.frontierResource?.battle,at),shelterChanged=!!o.battleShelter!==sheltered;if(sheltered)o.battleShelter=true;else delete o.battleShelter;
 const available=o.crew.filter(w=>d.population.citizens?.some(c=>c.id===w.id&&c.mobility?.outpostDuty));if(available.length!==o.crew.length){o.crew=available;o.status='Crew changed. The Steward is checking replacement workers.';return true;}
 const mealReserve=Math.max(2,kingdomPopulation(d).foodPerBreak);
 if(o.trip){
  if(at<o.trip.readyAt)return shelterChanged;
  const t=o.trip;
  if(t.kind==='stone'){
   const amount=Math.min(t.stone,4294967295-d.stone);d.stone+=amount;creditBrightstone(d,amount,at,t.startedAt);o.delivered+=amount;t.stone-=amount;
   if(t.stone){o.status='Stone airship home · Make room in kingdom storage.';return amount>0;}
   o.mined=0;o.dragonLoaded=0;o.shipments++;o.batchPaid=false;
  }else if(t.kind==='recall'){
   for(const c of o.crew)reserveWorker(d,c.id,false);o.crew=[];o.recall=false;o.enabled=false;o.batchPaid=false;o.status='Crew home. Outpost paused.';
  }else if(t.kind==='repair'&&o.pack?.convoy){o.pack.convoy.repair.arrivedAt=at;o.pack.convoy.repair.nextAt=at+miningEffortMs;}else{o.batchPaid=true;o.nextAt=at+miningEffortMs;}
  delete o.trip;

  if(t.kind==='repair')o.status='Repair timber delivered · Workers repairing the camp · 0/2';else if(t.kind!=='stone'&&t.kind!=='recall')o.status=o.builtAt?'Supplies arrived. Miners are starting work.':'Crew arrived. Building the camp.';
  return true;
 }
 if(o.recall&&o.crew.length){const t=journey(routes,home,'recall',at);if(!t){o.status='Waiting for a homebound crew airship.';return true;}o.trip=t;o.status='Crew returning on booked airships.';return true;}
 if(sheltered){o.status='Quarry battle · Miners sheltered. Paid cargo can finish; mining resumes when the flag contest ends.';return true;}
 if(!o.enabled||!d.steward.enabled){const status=o.crew.length?'Paused · Crew sheltered at camp. Recall them to bring them home.':'Paused · Resume the Steward and outpost to send a crew.';if(o.status===status)return false;o.status=status;return true;}
 if(convoyRepairPending(o)&&o.crew.length){
  const r=o.pack!.convoy!.repair;
  if(!r.arrivedAt){const price=2+o.crew.length*2,meals=o.crew.length;if(hero.wood<3||hallUpgradeFunds(d)<price||d.meals<meals+mealReserve){o.status='Repairs waiting · 3 timber, '+price+' spare gold and '+meals+' travel meals. Home food and wages protected.';return true;}const t=journey(routes,home,'repair',at,0,price,meals);if(!t){o.status='Repairs waiting for a supply airship route.';return true;}hero.wood-=3;d.economy.treasury-=price;d.meals-=meals;payCrew(d,o,at,price);o.spent+=price;r.bookedAt=at;o.trip=t;o.status='Repair timber and meals booked on the next airships.';return true;}
  if(at<r.nextAt)return false;r.work=Math.min(2,r.work+1);r.nextAt=at+miningEffortMs;o.status='Workers repairing camp · '+r.work+'/2';if(r.work===2){r.completedAt=at;o.nextAt=at;o.status='Camp repaired · Miners resuming their paid shift.';}return true;
 }
 if(advanceRoamingPack(d,at))return true;
 if(o.threatAt)return false;
 if(at<o.nextAt)return shelterChanged;
 o.nextAt=at+miningEffortMs;
 if(!o.crew.length){
  const candidates=(d.population.citizens??[]).filter(c=>!c.life?.adventurer?.duty&&guildCitizenReady(d,c.id,at)).slice(0,2);
  if(!candidates.length){const finishing=(d.population.citizens??[]).filter(c=>!c.life?.adventurer?.duty&&guildCitizenReady(d,c.id,at,true)).slice(0,2);o.waitingWorkers=finishing.map(c=>c.id);o.status=finishing.length?finishing.map(c=>c.name).join(' & ')+' will join after finishing their current gathering tasks.':'Waiting for a free adult neighbour. Current jobs, care and manual assignments stay protected.';return true;}
  const price=(o.fundedAt?2+candidates.length*2:30)+accessCost,meals=candidates.length*2;
  if(hallUpgradeFunds(d)<price||hero.wood<(o.fundedAt?0:12)||d.meals<meals+mealReserve){o.status='Waiting: '+price+' gold above wages/reserves'+(o.fundedAt?'':', 12 timber')+' and '+meals+' travel meals (home meals protected).';return true;}
  const t=journey(routes,home,'crew',at,0,price,meals);if(!t){o.status='Waiting for an outward airship route.';return true;}
  o.waitingWorkers=[];o.crew=candidates.map(c=>({id:c.id,name:c.name,appearance:c.appearance}));for(const c of o.crew)reserveWorker(d,c.id,true);
  hero.wood-=o.fundedAt?0:12;d.economy.treasury-=price;d.meals-=meals;o.fundedAt||=at;payCrew(d,o,at,price);o.spent+=price;o.trip=t;o.status='Crew and supplies booked on the next airships.';return true;
 }
 if(!o.builtAt){o.buildWork++;o.status='Workers building camp · '+o.buildWork+'/3';if(o.buildWork>=3){o.builtAt=at;o.status='Mining camp built! First stone shift begins.';}return true;}
 if(o.mined+(o.dragonLoaded??0)>=miningBatch){if(!o.mined){o.batchPaid=false;o.dragonLoaded=0;o.status='Paid shift collected by dragon. Next shift needs fresh supplies.';return true;}const t=journey(routes,home,'stone',at,o.mined);if(t){o.trip=t;o.status=o.mined+' stone loaded · Homebound airship booked.';}else o.status=o.mined+' stone ready · Waiting for a homebound route.';return true;}
 if(!o.batchPaid){
  const gold=2+o.crew.length*2+accessCost,meals=o.crew.length;
  if(hallUpgradeFunds(d)<gold||d.meals<meals+mealReserve){o.status='Waiting for '+gold+' gold and '+meals+' meals. Wages and home meals protected.';return true;}
  const t=journey(routes,home,'supplies',at,0,gold,meals);if(!t){o.status='Waiting for a supply airship.';return true;}
  d.economy.treasury-=gold;d.meals-=meals;payCrew(d,o,at,gold);o.spent+=gold;o.trip=t;o.status='Next shift paid · Meals on the supply airship.';return true;
 }
 o.mined=Math.min(miningBatch-(o.dragonLoaded??0),o.mined+o.crew.length*3);o.status='Mining · '+o.mined+'/'+miningBatch+' stone ready';beginRoamingPack(d,at);return true;
}
export async function advanceMiningOutposts(parties:GuildParty[],routes:FerryRoute[],locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number,limit=8,cleared=new Set<string>(),observations?:Map<string,number[]>){
 let processed=0,failed=0;
 for(const p of parties){if(processed>=limit)break;if(locks.has(p.key)||!p.hero.combatLoot?.includes('"miningOutpost"'))continue;
  const owner=brightstoneOwner(parties),other=owner&&owner.key!==p.key?owner:undefined;if(owner&&(locks.has(frontierResourceLock)||other&&locks.has(other.key)))continue;
  processed++;locks.add(p.key);if(owner)locks.add(frontierResourceLock);if(other)locks.add(other.key);
  try{const draft={...snapshotProfile(p.hero),wood:p.hero.wood,combatLoot:p.hero.combatLoot},d=readCombatLoot(draft.combatLoot).island!,o=d.steward.miningOutpost!,access=frontierMiningAccess(p,owner,at);
   const sheltered=quarryBattleActive(owner&&readCombatLoot(owner.hero.combatLoot).island?.steward.frontierResource?.battle,at)||quarryBattleActive(d.steward.frontierResource?.battle,at);const needsShift=!sheltered&&(!convoyRepairPending(o)||!o.crew.length)&&!o.trip&&!o.recall&&o.enabled&&d.steward.enabled&&!o.threatAt&&at>=o.nextAt&&(!o.crew.length||!!o.builtAt&&!o.batchPaid&&o.mined+(o.dragonLoaded??0)<miningBatch);
   if(needsShift&&!access.allowed){if(o.status!==access.message){o.status=access.message;const next=saveBook(draft,d);await save([[p.key,next]]);p.hero.combatLoot=next.combatLoot;}continue;}
   const priorTrip=o.trip,observed=observeRoamingPack(d,observations?.get(p.id+':'+o.raid)),secured=o.raid&&cleared.has(p.id+':'+o.raid)?clearMiningRaid(d,o.raid,at):false;
   const stepped=stepMiningOutpost(draft,d,p.id,routes,at,access.rate,sheltered),rewarded=rewardRoamingPack(draft,d,p.id,at);if(!stepped&&!secured&&!observed&&!rewarded)continue;
   const booked=!priorTrip&&o.trip&&['crew','supplies'].includes(o.trip.kind),fee=booked?access.rate:0,next=saveBook(draft,d),rows:[string,any][]=[[p.key,next]];let ownerDraft:any;
   if(booked&&other){const b=readCombatLoot(other.hero.combatLoot),c=b.island!.steward.frontierResource!.control!,a=frontierResource(d).access!;if(!a||a.owner!==other.id||a.epoch!==c.claimedAt||b.island!.economy.treasury>4294967295-fee)continue;
    b.island!.economy.treasury+=fee;c.income=Math.min(4294967295,c.income+fee);c.batches++;a.paid=Math.min(4294967295,a.paid+fee);a.batches++;
    if(fee)b.island!.economy.ledger=[...b.island!.economy.ledger,{at,kind:'contract-sale' as const,amount:fee}].slice(-96);
    ownerDraft={...snapshotProfile(other.hero),combatLoot:JSON.stringify(b)};next.combatLoot=JSON.stringify({...readCombatLoot(next.combatLoot),island:d});rows.push([other.key,ownerDraft]);
   }
   await save(rows);p.hero.combatLoot=next.combatLoot;p.hero.wood=next.wood;if(other&&ownerDraft)other.hero.combatLoot=ownerDraft.combatLoot;
  }catch{failed++;}finally{locks.delete(p.key);if(owner)locks.delete(frontierResourceLock);if(other)locks.delete(other.key);}
 }return {processed,failed};
}
