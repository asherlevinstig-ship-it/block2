import type {IslandDevelopment} from './island-development';
import {snapshotProfile} from './profile';
import {readCombatLoot} from './combat-loot';
import {guildCitizenReady,type GuildParty} from './adventurers-guild';
import {hallUpgradeFunds} from './island-hall-upgrades';
import {kingdomPopulation} from './kingdom-population';
import {planCitizenFerryJourney} from './citizen-ferry-journey';
import type {FerryRoute} from './kingdom-ferries';
import {elderwild} from './frontier-model';
import {holdingPlots,holdingPlotSafe,holdingPort,clearHoldingThreat,holdingWalkMs,holdingEffortMs,salvageCargo,type StrongholdHolding,type HoldingTrip} from './stronghold-holding-model';

export {chooseStrongholdHolding,clearHoldingThreat} from './stronghold-holding-model';
function duty(d:IslandDevelopment,id:string,on:boolean){const c=d.population.citizens?.find(c=>c.id===id);if(!c)return;c.mobility??={goods:{blacksmith:0,tailor:0,potions:0},fedUntil:0};if(on)c.mobility.outpostDuty=true;else delete c.mobility.outpostDuty;}
function trip(o:StrongholdHolding,home:string,routes:FerryRoute[],kind:HoldingTrip['kind'],at:number):HoldingTrip|undefined{const outward=kind==='crew'||kind==='supplies',port=o.choice==='outpost'&&o.builtAt?holdingPort(home):elderwild.id,walk=port===elderwild.id?holdingWalkMs:0,legs=planCitizenFerryJourney(routes,outward?home:port,outward?port:home,at+60000+(outward?0:walk));if(!legs)return;return {kind,legs,startedAt:at,readyAt:legs.at(-1)!.arrivalAt+(outward?walk:0),wood:kind==='cargo'?o.stockWood:0,stone:kind==='cargo'?o.stockStone:0,iron:kind==='cargo'?o.stockIron:0};}
function pay(d:IslandDevelopment,o:StrongholdHolding,at:number,cost:number){const wage=o.crew.length*2;for(const m of o.crew){const c=d.population.citizens?.find(c=>c.id===m.id);if(!c)continue;c.work??={job:'rest',lastAt:at,savings:0,xp:0,completed:0,status:'Stronghold frontier duty'};c.work.savings=Math.min(1000000,c.work.savings+2);}d.economy.treasury-=cost;d.economy.wagesPaid+=wage;d.economy.ledger=[...d.economy.ledger,{at,kind:'wages' as const,amount:wage},...(cost>wage?[{at,kind:'development' as const,amount:cost-wage}]:[])].slice(-96);o.spent+=cost;}

/** One real work effort per world update. Finite ruin deposits; no offline production windfall. */
export function stepStrongholdHolding(h:{wood:number},d:IslandDevelopment,home:string,routes:FerryRoute[],at:number,occupied:{x:number;z:number}[]=[]){
 const o=d.steward.raiderStronghold?.holding;if(!o||o.completedAt)return false;
 const kept=o.crew.filter(m=>d.population.citizens?.some(c=>c.id===m.id&&c.mobility?.outpostDuty));if(kept.length!==o.crew.length){o.crew=kept;o.recall=!!kept.length;o.status='Crew changed · Returning remaining workers safely.';return true;}
 if(o.trip){if(at<o.trip.readyAt)return false;const t=o.trip;
  if(t.kind==='cargo'){const w=Math.min(t.wood,4294967295-h.wood),s=Math.min(t.stone,4294967295-d.stone),i=Math.min(t.iron,4294967295-d.survey.iron);h.wood+=w;d.stone+=s;d.survey.iron+=i;o.deliveredWood+=w;o.deliveredStone+=s;o.deliveredIron+=i;t.wood-=w;t.stone-=s;t.iron-=i;if(t.wood||t.stone||t.iron){o.status='Cargo home · Make room for the remaining materials.';return !!(w||s||i);}o.stockWood=o.stockStone=o.stockIron=0;o.shipments++;o.lastDeliveryAt=at;o.paid=false;d.steward.nextAt=at;if(o.choice==='salvage'){o.crew.forEach(c=>duty(d,c.id,false));o.crew=[];o.completedAt=at;o.status='Salvage home · 24 timber, 12 stone and 6 iron delivered. Resident returned.';}else if(o.shipments%2===0&&o.remaining>0){o.raid++;o.threatAt=at;o.status='Monsters at the outpost · Worker sheltered. Warden defending.';}}
  else if(t.kind==='recall'){o.crew.forEach(c=>duty(d,c.id,false));o.crew=[];o.recall=false;o.enabled=false;o.paid=false;o.status='Crew home · Outpost paused.';}
  else {o.paid=true;o.nextAt=at+holdingEffortMs;o.status=o.builtAt?'Supplies arrived · Work can resume.':'Crew arrived · Building the outpost.';}
  delete o.trip;return true;
 }
 if(o.recall&&o.crew.length){const t=trip(o,home,routes,'recall',at);if(t){o.trip=t;o.status='Crew returning on booked airships.';}else o.status='Waiting for a return airship.';return true;}
 if(!o.enabled||!d.steward.enabled){const status='Paused · Existing cargo still arrives. Resume or recall the crew.';if(o.status===status)return false;o.status=status;return true;}
 if(o.threatAt)return false;if(at<o.nextAt)return false;o.nextAt=at+holdingEffortMs;
 const reserve=Math.max(2,kingdomPopulation(d).foodPerBreak);
 if(!o.crew.length){
  if(!o.fundedAt){const free=holdingPlots.find(p=>holdingPlotSafe(p)&&occupied.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=12));if(!free){o.status='Waiting for a free Crownroot camp plot.';return true;}o.x=free.x;o.z=free.z;}
  const count=o.choice==='salvage'?1:2,candidates=(d.population.citizens??[]).filter(c=>!c.life?.adventurer?.duty&&guildCitizenReady(d,c.id,at)).slice(0,count);
  if(candidates.length<count){o.status='Waiting for '+count+' free adult neighbours. Jobs, care and manual assignments protected.';return true;}
  const cost=o.fundedAt?2+count*2:o.choice==='salvage'?6:65,wood=o.fundedAt||o.choice==='salvage'?0:20,stone=o.fundedAt||o.choice==='salvage'?0:12,iron=o.fundedAt||o.choice==='salvage'?0:3;
  if(hallUpgradeFunds(d)<cost||h.wood<wood||d.stone<stone||d.survey.iron<iron||d.meals<reserve+count*2){o.status=`Waiting: ${cost} gold, ${wood} timber, ${stone} stone, ${iron} iron + ${count*2} travel meals. Home reserves protected.`;return true;}
  const t=trip(o,home,routes,'crew',at);if(!t){o.status='Waiting for outward and return airship connections.';return true;}if(!trip(o,home,routes,'recall',t.readyAt)){o.status='Waiting for a safe return connection.';return true;}
  o.crew=candidates.map((c,i)=>({id:c.id,name:c.name,appearance:c.appearance,role:o.choice==='outpost'&&i===1?'warden' as const:'worker' as const}));o.crew.forEach(c=>duty(d,c.id,true));h.wood-=wood;d.stone-=stone;d.survey.iron-=iron;d.meals-=count*2;pay(d,o,at,cost);if(!o.fundedAt)o.guardHealth=o.choice==='outpost'?120:0;o.fundedAt||=at;o.trip=t;o.status='Crew and supplies booked · Following real airship departures.';return true;
 }
 if(!o.builtAt&&o.choice==='outpost'){o.work++;o.status='Building frontier outpost · '+o.work+'/3';if(o.work===3){o.builtAt=at;o.work=0;o.status='Outpost built · Landing point and storage open.';}return true;}
 if(o.stockWood||o.stockStone||o.stockIron){const t=trip(o,home,routes,'cargo',at);if(t){o.trip=t;o.status='Materials loaded · Homebound delivery booked.';}else o.status='Materials stored · Waiting for a homebound airship.';return true;}
 if(o.remaining===0){o.status='Ruin deposits exhausted · Landing and shelter remain. Recall workers or keep the foothold.';return true;}
 if(o.choice==='outpost'&&!o.paid){const cost=6;if(hallUpgradeFunds(d)<cost||d.meals<reserve+2){o.status='Waiting for 6 gold and 2 meals. Home food and wages protected.';return true;}const t=trip(o,home,routes,'supplies',at);if(!t){o.status='Waiting for a supply airship.';return true;}pay(d,o,at,cost);d.meals-=2;o.trip=t;o.status='Paid shift · Meals travelling to the outpost.';return true;}
 if(o.choice==='outpost')o.guardHealth=Math.min(120,o.guardHealth+8);o.work++;o.status=(o.choice==='salvage'?'Salvaging ruins':'Recovering frontier materials')+' · '+o.work+'/3';if(o.work===3){o.work=0;o.remaining--;Object.assign(o,o.choice==='salvage'?{stockWood:salvageCargo.wood,stockStone:salvageCargo.stone,stockIron:salvageCargo.iron}:{stockWood:0,stockStone:6,stockIron:2});}return true;
}
export async function advanceStrongholdHoldings(parties:GuildParty[],routes:FerryRoute[],locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number,cleared=new Set<string>(),limit=8){let processed=0,failed=0;const occupied=parties.flatMap(p=>{if(!p.hero.combatLoot?.includes('"holding"'))return [];const o=readCombatLoot(p.hero.combatLoot).island?.steward.raiderStronghold?.holding;return o?.fundedAt&&o.choice==='outpost'?[{id:p.id,x:o.x,z:o.z}]:[];});for(const p of parties){if(processed>=limit)break;if(locks.has(p.key)||!p.hero.combatLoot?.includes('"holding"'))continue;processed++;locks.add(p.key);try{const d=readCombatLoot(p.hero.combatLoot).island!,o=d.steward.raiderStronghold?.holding;if(!o)continue;const secured=cleared.has(p.id+':stronghold:'+o.raid)&&clearHoldingThreat(d,o.raid,at),beforeWood=p.hero.wood,beforeBook=p.hero.combatLoot,draft={...snapshotProfile(p.hero),wood:p.hero.wood,combatLoot:p.hero.combatLoot};if(!stepStrongholdHolding(draft,d,p.id,routes,at,occupied.filter(q=>q.id!==p.id))&&!secured)continue;draft.combatLoot=JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d});await save([[p.key,draft]]);const concurrent=p.hero.combatLoot!==beforeBook||p.hero.wood!==beforeWood,latest=readCombatLoot(p.hero.combatLoot);latest.island=d;p.hero.combatLoot=JSON.stringify(latest);p.hero.wood=Math.max(0,draft.wood+p.hero.wood-beforeWood);if(concurrent)await save([[p.key,{...snapshotProfile(p.hero)}]]);if(o.fundedAt&&!occupied.some(q=>q.id===p.id))occupied.push({id:p.id,x:o.x,z:o.z});}catch{failed++;}finally{locks.delete(p.key);}}return {processed,failed};}
