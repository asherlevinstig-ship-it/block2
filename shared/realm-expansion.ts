import {reserveCapitalCargo,advanceCapitalProject} from './capital-project';
import {readCombatLoot} from './combat-loot';
import type {IslandDevelopment} from './island-development';
import {guildCitizenReady,type GuildParty} from './adventurers-guild';
import {hasIslandBuilding} from './island-planning';
import {kingdomPopulation} from './kingdom-population';
import {hallUpgradeFunds} from './island-hall-upgrades';
import {kingdomOrigin} from './kingdom-atlas';
import {satelliteOrigin,satelliteClaimGold} from './kingdom-satellite-model';
import {generateIslandResources,resourceHarvest} from './island-resources';
import {planCitizenFerryJourney} from './citizen-ferry-journey';
import type {FerryRoute} from './kingdom-ferries';
import {colonyLandingReason,colonyPurposes,colonyNames,type RealmExpansion,type ColonyTrip} from './realm-expansion-model';
export const expansionThreshold={hall:3,population:12},colonySetup={gold:80,wood:40,stone:24};
export function expansionMilestones(d:IslandDevelopment){return [{label:'Town Hall Tier 3',ready:d.hall.builtAt>0&&d.hall.tier>=3},{label:'12 residents',ready:kingdomPopulation(d).total>=12},{label:'Airship Dock',ready:hasIslandBuilding(d,'airship-dock')}];}
export function colonyOutput(e:RealmExpansion){const r=generateIslandResources(e.seed),quality=e.purpose==='mining'?'stone':e.purpose==='farming'?'fertility':'timber';return {good:e.purpose==='mining'?'stone' as const:e.purpose==='farming'?'grain' as const:'wood' as const,label:e.purpose==='mining'?'stone':e.purpose==='farming'?'grain':'timber',amount:resourceHarvest(r,quality,12)};}
function offer(d:IslandDevelopment,id:string,at:number){if(d.steward.realmExpansion||d.territory.satellite||!expansionMilestones(d).every(m=>m.ready))return false;let seed=d.resources?.seed??2166136261;for(const c of id+':nearby-island')seed=Math.imul(seed^c.charCodeAt(0),16777619);d.steward.realmExpansion={seed:seed>>>0,offeredAt:at,scoutedAt:0,claimedAt:0,waitingWorkers:[],crew:[],fundedAt:0,work:0,completedAt:0,nextAt:at,paid:false,stock:0,delivered:0,shipments:0,spent:0,enabled:true,status:'A nearby wild island is ready to scout. Travel there by airship or dragon.'};return true;}
function saveBook(hero:any,d:IslandDevelopment){const b=readCombatLoot(hero.combatLoot);b.island=d;return {...hero,combatLoot:JSON.stringify(b)};}
export function expansionAction(hero:any,d:IslandDevelopment,slot:number,p:any,at:number){
 const fail=(message:string)=>({ok:false,message}),e=d.steward.realmExpansion;
 if(!e)return fail('Expansion unlocks at Town Hall Tier 3, 12 residents and an Airship Dock.');
 if(hero.health<=0||hero.rideMode!=='off'||hero.castAt||hero.woodcutTree)return fail('Finish your activity and approach on foot.');
 const home=kingdomOrigin(slot),origin=satelliteOrigin(home),local={x:hero.x-origin.x,z:hero.z-origin.z+700},onIsland=Math.hypot(local.x/55,(local.z-700)/43)<.95;
 if(p.action==='expansion-survey'){
  if(e.scoutedAt)return fail('This survey is already saved.');
  if(!onIsland||Math.hypot(local.x-33,local.z-716)>10)return fail('Travel to the wild island and inspect its public mooring.');
  e.scoutedAt=at;e.status='Island surveyed. Choose its purpose and a landing site.';
 }else if(p.action==='expansion-claim'){
  if(e.claimedAt||d.territory.satellite)return fail('Your kingdom already claimed its second island.');
  if(!e.scoutedAt||!colonyPurposes.includes(p.purpose))return fail('Survey the island and choose a colony purpose first.');
  const reason=colonyLandingReason(e.seed,p.x,p.z,generateIslandResources(e.seed).water);if(reason)return fail(reason);
  if(!onIsland||Math.hypot(local.x-p.x,local.z-p.z)>6)return fail('Walk to your chosen landing site.');
  if(!hasIslandBuilding(d,'airship-dock'))return fail('Restore your home Airship Dock first.');
  if(hallUpgradeFunds(d)<satelliteClaimGold)return fail('Claim needs 450 treasury gold above reserves, debts and two paydays.');
  d.economy.treasury-=satelliteClaimGold;d.economy.ledger=[...d.economy.ledger,{at,kind:'territory-claim' as const,amount:satelliteClaimGold}].slice(-96);e.spent+=satelliteClaimGold;e.claimedAt=at;e.purpose=p.purpose;e.landing={x:p.x,z:p.z};e.nextAt=at;e.status=colonyNames[e.purpose!]+' claimed. The Steward is arranging three volunteers and building supplies.';d.territory.satellite={seed:e.seed,claimedAt:at};
 }else if(p.action==='expansion-pause'||p.action==='expansion-resume'){
  if(!e.claimedAt)return fail('Claim the island first.');
  e.enabled=p.action==='expansion-resume';e.nextAt=at;e.status=e.enabled?'Colony work resumed.':'New colony work paused. Booked deliveries still arrive.';
 }else return fail('Choose Survey, Claim or colony controls.');
 return {ok:true,message:e.status};
}
export async function transactExpansion(party:GuildParty,p:any,locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number){
 if(locks.has(party.key))return {ok:false,message:'Your kingdom is saving. Try again.'};locks.add(party.key);
 try{const d=readCombatLoot(party.hero.combatLoot).island!;const result=expansionAction(party.hero,d,party.slot,p,at);if(!result.ok)return result;const next=saveBook(party.hero,d);await save([[party.key,next]]);party.hero.combatLoot=next.combatLoot;return result;}catch{return {ok:false,message:'Expansion could not be saved. Your claim and resources were unchanged.'};}finally{locks.delete(party.key);}
}
function book(routes:FerryRoute[],home:string,kind:ColonyTrip['kind'],at:number,amount=0):ColonyTrip|undefined{const dock=home+'-isle:landing',legs=planCitizenFerryJourney(routes,kind==='goods'?dock:home,kind==='goods'?home:dock,at+60000);if(!legs)return;return {kind,startedAt:at,readyAt:legs.at(-1)!.arrivalAt,legs,amount};}
function pay(d:IslandDevelopment,e:RealmExpansion,total:number,at:number){d.economy.treasury-=total;const wages=e.crew.length*2;d.economy.wagesPaid+=wages;e.spent+=total;for(const person of e.crew){const c=d.population.citizens?.find(c=>c.id===person.id);if(!c)continue;c.work??={job:'rest',lastAt:at,savings:0,xp:0,completed:0,status:'Building the colony'};c.work.savings=Math.min(1000000,c.work.savings+2);}d.economy.ledger=[...d.economy.ledger,{at,kind:'wages' as const,amount:wages},{at,kind:'development' as const,amount:total-wages}].slice(-96);}
export function stepRealmExpansion(hero:any,d:IslandDevelopment,home:string,routes:FerryRoute[],at:number){
 if(offer(d,home,at))return true;const e=d.steward.realmExpansion;if(!e?.claimedAt)return false;if(advanceCapitalProject(d,at))return true;
 if(e.trip){if(at<e.trip.readyAt)return false;const t=e.trip;
  if(t.kind==='goods'){const output=colonyOutput(e),stock=output.good==='wood'?hero.wood:output.good==='stone'?d.stone:d.survey.grain,cap=output.good==='wood'?65535:4294967295,amount=Math.min(t.amount,Math.max(0,cap-stock));if(!amount){e.status='Home storage full. Shipment is waiting.';return false;}if(output.good==='wood')hero.wood+=amount;else if(output.good==='stone')d.stone+=amount;else d.survey.grain+=amount;reserveCapitalCargo(hero,d,output.good,amount);t.amount-=amount;e.delivered+=amount;if(t.amount)return true;e.stock=0;e.shipments++;e.paid=false;e.status=amount+' '+output.label+' delivered home. Planning the next shift.';
  }else{e.paid=true;e.nextAt=at+30000;if(t.kind==='settlers')for(const member of e.crew){const c=d.population.citizens?.find(c=>c.id===member.id);if(c?.mobility)c.mobility.colonyDuty='settled';}e.status=t.kind==='settlers'?'Settlers and builder arrived. Landing construction begins.':'Fresh meals arrived. Colony work resumes.';}
  delete e.trip;return true;
 }
 if(!e.enabled||!d.steward.enabled)return false;
 if(!hasIslandBuilding(d,'airship-dock')){if(e.status==='Restore the home Airship Dock to resume deliveries.')return false;e.status='Restore the home Airship Dock to resume deliveries.';return true;}
 if(at<e.nextAt)return false;e.nextAt=at+30000;
 if(e.crew.length&&e.crew.some(person=>!d.population.citizens?.some(c=>c.id===person.id&&c.mobility?.colonyDuty))){e.status='A colonist is unavailable. Colony work is paused.';return true;}
 const foodReserve=Math.max(2,kingdomPopulation(d).foodPerBreak);
 if(!e.crew.length){
  const ready=(d.population.citizens??[]).filter(c=>!c.life?.adventurer?.duty&&guildCitizenReady(d,c.id,at)).slice(0,3);
  if(ready.length<3){const finishing=(d.population.citizens??[]).filter(c=>!c.life?.adventurer?.duty&&guildCitizenReady(d,c.id,at,true)).slice(0,3);e.waitingWorkers=finishing.map(c=>c.id);e.status='Need three free adult neighbours ('+ready.length+' ready). Automatic gatherers finish their current tasks first.';return true;}
  if(hallUpgradeFunds(d)<80||hero.wood<40||d.stone<24||d.meals<6+foodReserve){e.status='Settlement needs 80 gold, 40 timber, 24 stone and 6 travel meals. Home wages and meals stay protected.';return true;}
  const trip=book(routes,home,'settlers',at);if(!trip){e.status='Waiting for the landing airship route.';return true;}
  e.crew=ready.map((c,i)=>({id:c.id,name:c.name,appearance:c.appearance,builder:i===0}));e.waitingWorkers=[];for(const c of ready){c.mobility??={goods:{blacksmith:0,tailor:0,potions:0},fedUntil:0};c.mobility.colonyDuty='journey';}hero.wood-=40;d.stone-=24;d.meals-=6;pay(d,e,80,at);e.fundedAt=at;e.trip=trip;e.status='Settlers, a builder and building supplies booked on the landing airship.';return true;
 }
 if(!e.completedAt){e.work++;e.status=e.work<2?'Building the landing · '+e.work+'/2':e.work<4?'Building settlers’ homes · '+(e.work-2)+'/2':'Building the '+colonyNames[e.purpose!]+' · '+(e.work-4)+'/2';if(e.work>=6){e.completedAt=at;e.status='Colony founded! Residents are preparing its first export.';}return true;}
 const output=colonyOutput(e);
 if(e.stock>=output.amount){const t=book(routes,home,'goods',at,e.stock);if(t){e.trip=t;e.status=e.stock+' '+output.label+' loaded. Homebound airship booked.';}else e.status='Exports ready. Waiting for a homebound airship.';return true;}
 if(!e.paid){const gold=4+e.crew.length*2;if(hallUpgradeFunds(d)<gold||d.meals<e.crew.length+foodReserve){e.status='Waiting for '+gold+' gold and '+e.crew.length+' meals above home reserves.';return true;}const t=book(routes,home,'supplies',at);if(!t){e.status='Waiting for a supply airship.';return true;}d.meals-=e.crew.length;pay(d,e,gold,at);e.trip=t;e.status='Next shift paid. Food is on the supply airship.';return true;}
 e.stock=Math.min(output.amount,e.stock+Math.max(1,Math.ceil(output.amount/3)));e.status='Colony working · '+e.stock+'/'+output.amount+' '+output.label+' ready';return true;
}
export async function advanceRealmExpansion(parties:GuildParty[],routes:FerryRoute[],locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number,limit=8){let processed=0,failed=0;for(const p of parties){if(processed>=limit)break;if(locks.has(p.key))continue;processed++;locks.add(p.key);try{const draft={...p.hero},d=readCombatLoot(draft.combatLoot).island!;if(!stepRealmExpansion(draft,d,p.id,routes,at))continue;const next=saveBook(draft,d);await save([[p.key,next]]);p.hero.combatLoot=next.combatLoot;p.hero.wood=next.wood;}catch{failed++;}finally{locks.delete(p.key);}}return {processed,failed};}
