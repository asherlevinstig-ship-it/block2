import {kingdomCharacterFit} from './kingdom-personality';
import {residentVisitorPreference,visitorPreferenceFit,preferenceLabels} from './visitor-preferences';
import {demandHouseholdJob} from './demand-employment';
import {completeTravellingVisitor} from './supplier-visitors';
import {philosophyFit} from './kingdom-focus-model';
import {citizenGiftAttraction,citizenGiftBond} from './citizen-gift-life';
import {citizenLivingBusy,citizenFurnitureKey,citizenLivingBenefit} from './citizen-living-model';
import {citizenCareerBusy} from './citizen-career-model';
import {noteHouseholdBudget} from './household-budget-model';
import {livingCostInfluence} from './household-budget';
import {shopPreference,rememberShopExperience} from './shop-loyalty-model';
import {householdOfferWages,settlementEmploymentDuration,refundOfferFunding} from './settlement-offer-model';
import {settlementLivingView} from './settlement-living-model';
import {availableShelfStock,availableListingStock,reserveShopStock,releaseShopStock,noteRetailDemand} from './retail-stock-model';
import {islandDevelopment,islandCottageDoor,hallBuilt,type IslandDevelopment} from './island-development';
import type {MigrationParty} from './resident-migration';
import {readCombatLoot} from './combat-loot';
import {citizenHomeSites,citizenHomeBuilt} from './citizen-housing';
import {homeOccupants,reservedHomeSpaces,activeHomeMove} from './citizen-residence';
import {activeChildCare,dependentChildren} from './citizen-families-model';
import {citizenAge} from './citizen-life-model';
import {citizenRosterLimit,type HouseholdCitizen} from './household-citizens-model';
import {citizenWorldAway,citizenSettlingIn,type CitizenWorldMobility} from './citizen-world-mobility-model';
import {worldDayDurationMs,worldDayProgress} from './day-night';
import {kingdomQuality,departureGrace} from './kingdom';
import {kingdomSafety} from './kingdom-standing';
import {kingdomPopulation} from './kingdom-population';
import {hasIslandBuilding} from './island-planning';
import {seededNpcPersonality} from './npc-decisions';
import {islandDeparture,islandTrees} from './personal-island';
import {residentStreetReachable} from './resident-street-routes';
import {residentShopOffers,shopperReputation,shoppingValue,shoppingReason,kitQuality} from './resident-shopping-choice';
import {visitorShopPoint,type VisitorStore} from './capital-visitors';
import {businessCanSell,businessSale,businessListingCanSell,businessListingRevenue} from './resident-business-model';
import {recordTradeProof} from './kingdom-trade-reputation';
import type {ResidentTravelShopping} from './resident-travel-shopping-model';
import {planCitizenFerryJourney,reachableCitizenKingdoms} from './citizen-ferry-journey';
import type {FerryRoute} from './kingdom-ferries';
import type {CitizenJob} from './citizen-workforce-model';

type Save=(entries:[string,Record<string,any>][])=>Promise<unknown>;
const cooldown=1800000,mooring={x:islandDeparture.x,z:islandDeparture.z};
const country=(p:MigrationParty,d:IslandDevelopment)=>d.visitorAccess.name==='Island Kingdom'?(p.hero.name??'Adventurer')+"'s Kingdom":d.visitorAccess.name;
const mobility=(c:HouseholdCitizen):CitizenWorldMobility=>c.mobility??={goods:{blacksmith:0,tailor:0,potions:0},fedUntil:0};
const write=(p:MigrationParty,d:IslandDevelopment)=>({...p.hero,combatLoot:JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d})});
const adults=(d:IslandDevelopment,at:number)=>d.population.citizens?.filter(c=>!c.life||citizenAge(c.life,at)>=18)??[];
function localCommitment(d:IslandDevelopment,c:HouseholdCitizen,at:number){return citizenLivingBusy(c,at)||citizenCareerBusy(c,at)||!!c.work?.task||!!activeHomeMove(d,c.id)||!!activeChildCare(d,c.id,at)||d.population.shopping.trip?.home===c.home&&at<d.population.shopping.trip.endAt;}
function available(d:IslandDevelopment,c:HouseholdCitizen,at:number){return (!c.life||citizenAge(c.life,at)>=18)&&citizenHomeBuilt(d,c.home)&&!citizenSettlingIn(c,at)&&!localCommitment(d,c,at)&&!citizenWorldAway(c,at);}
function event(d:IslandDevelopment,at:number,kind:'arrival'|'departure'|'warning',reason:string,people=0){d.population.events.push({at,kind,reason:reason.slice(0,160),people});d.population.events=d.population.events.slice(-6);}
function recount(d:IslandDevelopment){d.population.households=new Set((d.population.citizens??[]).filter(c=>c.mobility?.move?.phase!=='journey').map(c=>c.home||'unhoused:'+c.id)).size;}
function orderedCitizens(d:IslandDevelopment,at:number,kind:'shopping'|'move'){
 const roster=d.population.citizens??[],offset=Math.floor(at/30000)%Math.max(1,roster.length),rotated=[...roster.slice(offset),...roster.slice(0,offset)];
 // Finish paid trips and already reserved moves before considering new candidates.
 return rotated.sort((a,b)=>Number(!!b.mobility?.[kind])-Number(!!a.mobility?.[kind]));
}
export function householdFoodReliability(d:IslandDevelopment,at:number){const stocked=Math.min(100,(d.meals+d.bread*2)/Math.max(1,kingdomPopulation(d).foodPerBreak)*100),recent=d.population.lastFedAt&&d.population.lastFedAt<=at&&at-d.population.lastFedAt<=330000?70:0;return hasIslandBuilding(d,'kitchen')||hasIslandBuilding(d,'bakery')?settlementLivingView(d,at,Math.max(stocked,recent)).food:0;}
function enoughFood(d:IslandDevelopment){return d.meals>=Math.max(1,kingdomPopulation(d).foodPerBreak);}

/** A reset source must not leave another kingdom's cottage reserved forever.
 * An unknown/unloaded source is deliberately not treated as a deleted character. */
export async function reconcileCitizenReservations(parties:MigrationParty[],locks:Set<string>,save:Save,budget:number){
 let processed=0,failed=0;const byId=new Map(parties.map(p=>[p.id,p]));
 for(const target of parties.slice(0,64)){
  if(processed>=budget)break;if(locks.has(target.key))continue;const d=islandDevelopment(target.hero);
  const entries=[...d.residents.flatMap((w,i)=>w.incoming?[{source:w.incoming.source,uid:w.incoming.uid,home:w.id,index:i}]:[]),...(d.population.worldArrivals??[]).map(r=>({...r,index:-1}))];
  for(const entry of entries){
   if(processed>=budget)break;const source=byId.get(entry.source);if(!source||locks.has(source.key)||source.key===target.key)continue;
   const a=islandDevelopment(source.hero),named=a.residents.find(w=>w.citizen?.uid===entry.uid)?.movePlan,household=a.population.citizens?.find(c=>c.id===entry.uid)?.mobility?.move,move=entry.index>=0?named:household;
   if(move&&move.destination===target.id&&move.targetHome===entry.home&&(move.phase==='notice'||move.phase==='journey')&&!move.returning)continue;
   locks.add(source.key);locks.add(target.key);processed++;
   try{
    const b=islandDevelopment(target.hero);if(entry.index>=0){const incoming=b.residents[entry.index].incoming;if(incoming&&!refundOfferFunding(b,incoming))continue;delete b.residents[entry.index].incoming;}else{const incoming=b.population.worldArrivals?.find(r=>r.uid===entry.uid&&r.source===entry.source);if(incoming&&!refundOfferFunding(b,incoming))continue;b.population.worldArrivals=b.population.worldArrivals?.filter(r=>r.uid!==entry.uid||r.source!==entry.source);}
    const next=write(target,b);await save([[target.key,next]]);target.hero.combatLoot=next.combatLoot;
   }catch{failed++;}finally{locks.delete(source.key);locks.delete(target.key);}
  }
 }return {processed,failed};
}

/** Common eligibility diagnostics for household workers: real work, wages and a physical address. */
export function householdWorkplace(d:IslandDevelopment,job:CitizenJob){return job==='cook'?hasIslandBuilding(d,'kitchen'):job==='farmer'?hasIslandBuilding(d,'vegetable-patch'):job==='wood'?hasIslandBuilding(d,'lumberyard')&&islandTrees.length>0:job==='stone'?hasIslandBuilding(d,'stoneworks'):job==='build'?!!d.population.housing?.homes.some(h=>!citizenHomeBuilt(d,h.id)):false;}
export function householdWorkOffer(d:IslandDevelopment,c:HouseholdCitizen,at:number,own=false,promised?:CitizenJob):CitizenJob|undefined{
 if(!d.population.workforce?.enabled||!d.steward.enabled||!d.economy.startedAt)return;const reservedOffer=d.population.worldArrivals?.find(r=>r.uid===c.id&&(r.funding??0)>=householdOfferWages&&(!promised||r.job===promised));if(reservedOffer&&householdWorkplace(d,reservedOffer.job))return reservedOffer.job;if(own){const job=c.work?.settlement&&at<c.work.settlement.until?c.work.settlement.job:c.work?.job;if(job&&job!=='rest'&&householdWorkplace(d,job as CitizenJob)&&((c.work?.settlement?.credit??0)>0||d.economy.treasury>d.steward.reserve+4))return job as CitizenJob;}
 const payroll=d.residents.reduce((n,w)=>n+w.arrears+Math.ceil(w.wageAccrued),0),active=adults(d,at).filter(c=>c.work?.task).length,reserved=d.population.worldArrivals?.length??0;
 if(d.economy.treasury-d.steward.reserve-payroll<(active+reserved+2)*2)return;
 const preferred=promised??c.work?.manual??(c.work?.job!=='rest'?c.work?.job:undefined),choices:CitizenJob[]=promised?[promised]:[...(demandHouseholdJob(d,at)?[demandHouseholdJob(d,at)!]:[]),...(preferred?[preferred]:[]),'cook','farmer','wood','stone','build'];
 for(const job of [...new Set(choices)]){
  const taken=adults(d,at).filter(v=>(!own||v.id!==c.id)&&(v.work?.job===job||v.work?.settlement?.job===job&&at<v.work.settlement.until)&&!citizenWorldAway(v,at)).length+(d.population.worldArrivals??[]).filter(r=>r.uid!==c.id&&r.job===job).length;
  if(taken>=(job==='cook'?2+(d.hall.tier>=3?2:0)+(hasIslandBuilding(d,'granary')?2:0):4))continue;
  if(job==='cook'&&hasIslandBuilding(d,'kitchen')&&d.vegetables>=2||job==='farmer'&&hasIslandBuilding(d,'vegetable-patch')||job==='wood'&&hasIslandBuilding(d,'lumberyard')&&islandTrees.length||job==='stone'&&hasIslandBuilding(d,'stoneworks')||job==='build'&&d.population.housing?.homes.some(h=>!citizenHomeBuilt(d,h.id)))return job;
 }
}
function migrationHome(d:IslandDevelopment,uid:string){
 if((d.population.citizens?.length??0)>=citizenRosterLimit)return;
 return citizenHomeSites(d).find(h=>citizenHomeBuilt(d,h.id)&&homeOccupants(d,h.id)+reservedHomeSpaces(d,h.id,uid)<3&&residentStreetReachable(d,mooring,islandCottageDoor(h)));
}
export function householdKingdomFit(source:IslandDevelopment,c:HouseholdCitizen,target:IslandDevelopment,at:number,promised?:CitizenJob){
 const p=c.personalityProfile??seededNpcPersonality(c.id),q=kingdomQuality(target,at),food=householdFoodReliability(target,at),job=householdWorkOffer(target,c,at,source===target,promised);
 const gift=food>=40&&q.safety>=70?citizenGiftAttraction(target,c.life,p,job??'rest'):0,bond=source===target?citizenGiftBond(source,c.life,c.work?.job??'rest',at).retention:0;const belief=philosophyFit(food>=40&&q.safety>=70?target.steward.cards:undefined,p);return {score:belief.score+gift+bond+(source===target?Math.min(5,citizenLivingBenefit(c,source,at)):0)+livingCostInfluence(target,at,job?2.5:0)+food*(.25+p.caution*.001)+q.safety*.2+(job?25:0)+(source!==target&&job&&job===demandHouseholdJob(target,at)?8:0)+q.services*.15+q.surroundings*.1,job,food,reason:(job?'A ready home, reliable meals and funded '+job+' work.':'No funded work matching available workplaces.')+(gift?' Suitable facilities for my awakened gift.':'')+(belief.reason?' '+belief.reason:'')};
}
export function householdMigrationReadiness(d:IslandDevelopment,c:HouseholdCitizen,at:number){
 if((c.mobility?.nextReviewAt??0)>at)return 'Reviewing the previous decision before considering another move.';
 if(!available(d,c,at)||c.mobility?.move)return 'Finishing local work, care or a journey.';
 if(dependentChildren(d,c.id,at).length)return 'Dependent children need their parent at home.';
 if(c.life?.partners.some(id=>(d.population.citizens??[]).some(v=>v.id===id)||d.residents.some(w=>w.present&&w.citizen?.uid===id)))return 'A resident partner needs a coordinated household move.';
 if(at-Math.max(c.joinedAt,c.mobility?.lastMoveAt??0)<worldDayDurationMs)return 'Still settling into this kingdom.';
 return '';
}

/** Household identities use their own savings, stock and addresses; no synthetic resident slots. */
export async function advanceHouseholdTravelShopping(parties:MigrationParty[],locks:Set<string>,save:Save,at:number,budget:number,routes:FerryRoute[]){
 let processed=0,failed=0;const byId=new Map(parties.map(p=>[p.id,p])),cache=new Map<string,IslandDevelopment>(),get=(p:MigrationParty)=>{let d=cache.get(p.id);if(!d){d=islandDevelopment(p.hero);cache.set(p.id,d);}return d;};
 for(const source of parties.slice(0,32)){
  if(processed>=budget)break;if(locks.has(source.key))continue;let d=get(source);if(!hallBuilt(d)||!d.kingdom.startedAt)continue;const reachable=[...reachableCitizenKingdoms(routes,source.id)],offset=Math.floor(at/60000)%Math.max(1,reachable.length),destinations=reachable.length<=8?reachable:[...reachable.slice(0,4),...[...reachable.slice(offset),...reachable.slice(0,offset)].filter(id=>!reachable.slice(0,4).includes(id)).slice(0,4)];
  for(const old of orderedCitizens(d,at,'shopping')){
   if(processed>=budget)break;const existing=old.mobility?.shopping;let selected:ResidentTravelShopping|undefined,host=existing?byId.get(existing.destination):undefined;
   if(existing&&!existing.returnedAt){if(at<existing.buyAt||existing.outcome!=='pending'&&at<existing.endAt)continue;}
   else{
    const phase=worldDayProgress(at);if(!available(d,old,at)||old.mobility?.move||existing&&at-existing.endAt<cooldown||(old.work?.savings??0)<6||phase<.08||phase>=.65||d.population.unhappyTicks>0)continue;
    const persona=old.personalityProfile??seededNpcPersonality(old.id),preference=residentVisitorPreference(persona),homeFit=visitorPreferenceFit(d,preference,at),local=residentShopOffers(d,at),home=citizenHomeSites(d).find(h=>h.id===old.home);if(!home)continue;
    const choices:{trip:ResidentTravelShopping;host:MigrationParty;score:number}[]=[];
    for(const id of destinations){
     const p=byId.get(id);if(!p||locks.has(p.key))continue;const target=get(p);if(!hallBuilt(target)||kingdomSafety(target,at)<85)continue;const attraction=(visitorPreferenceFit(target,preference,at)-homeFit)*.08+kingdomCharacterFit(target,persona,at)-kingdomCharacterFit(d,persona,at);
     for(const offer of residentShopOffers(target,at)){
      const loyalty=shopPreference(old.mobility?.shopMemories,p.id,offer.store,offer.price,at);if(loyalty.blocked)continue;
      const favourite=offer.store==='kitchen'&&loyalty.returning&&persona.sociability>=60&&(old.work?.savings??0)>=offer.price+15&&d.population.shopping.packedMeals<Math.max(1,d.population.households);
      if(offer.store==='kitchen'?(enoughFood(d)&&!favourite)||!!old.mobility?.fedUntil&&old.mobility.fedUntil>at:(old.mobility?.goods[offer.store]??0)>=offer.quality)continue;
      if(offer.price>(old.work?.savings??0)-5)continue;
      const here=local.filter(o=>o.store===offer.store&&o.price<=(old.work?.savings??0)-5).sort((a,b)=>shoppingValue(b,persona.ambition)-shoppingValue(a,persona.ambition))[0],score=attraction+(here?shoppingValue(offer,persona.ambition)-shoppingValue(here,persona.ambition)-4:20-offer.price*.1)+loyalty.bonus-(here?shopPreference(old.mobility?.shopMemories,source.id,offer.store,here.price,at).bonus:0)+shopperReputation(target,offer.store,at)-(here?shopperReputation(d,offer.store,at):0);
      if(score<=0)continue;const outwardLegs=planCitizenFerryJourney(routes,source.id,p.id,at+60000);if(!outwardLegs)continue;const out=outwardLegs[0],arrive=outwardLegs.at(-1)!.arrivalAt,buyAt=arrive+38000,returnLegs=planCitizenFerryJourney(routes,p.id,source.id,buyAt+32000);if(!returnLegs)continue;
      const back=returnLegs[0],endAt=returnLegs.at(-1)!.arrivalAt+60000,shop=visitorShopPoint(target,offer.store),door=islandCottageDoor(home);if(endAt-at>900000||worldDayProgress(endAt)>=.72||!shop||!residentStreetReachable(d,door,mooring)||!residentStreetReachable(d,mooring,door)||!residentStreetReachable(target,mooring,shop)||!residentStreetReachable(target,shop,mooring))continue;
      choices.push({host:p,score,trip:{id:source.id+'/'+old.id+'/'+at,destination:p.id,destinationName:country(p,target),destinationSlot:p.slot,store:offer.store,priceLimit:offer.price,reserve:5,startedAt:at,buyAt,endAt,outwardLegs,returnLegs,outbound:{id:out.id,variant:out.variant,departureAt:out.departureAt,arrivalAt:arrive},inbound:{id:back.id,variant:back.variant,departureAt:back.departureAt,arrivalAt:returnLegs.at(-1)!.arrivalAt},home:door,mooring,hostMooring:mooring,shop,outcome:'pending',paid:0,reason:((attraction>0?'I chose this island for '+preferenceLabels[preference].reason+'. ':'')+(loyalty.returning?loyalty.reason+' ':'')+shoppingReason(offer,here,shopperReputation(target,offer.store,at))).slice(0,160),...(loyalty.returning?{returningCustomer:true as const}:{}),...(offer.good?{good:offer.good,listing:offer.listing}:{})}});
     }
    }
    const best=choices.sort((a,b)=>b.score-a.score||a.host.id.localeCompare(b.host.id)||a.trip.store.localeCompare(b.trip.store))[0];if(!best)continue;host=best.host;selected=best.trip;
   }
   if(host&&locks.has(host.key))continue;locks.add(source.key);if(host)locks.add(host.key);processed++;
   try{
    const a=islandDevelopment(source.hero),c=a.population.citizens!.find(c=>c.id===old.id)!,m=mobility(c),b=host?islandDevelopment(host.hero):undefined;
    if(selected){if(!b||!reserveShopStock(b,{id:selected.id,source:source.id,store:selected.store,createdAt:at,expiresAt:selected.endAt,...(selected.good?{good:selected.good,listing:selected.listing}:{})}))continue;m.shopping=selected;}
    else if(m.shopping){const t=m.shopping;
     if(t.outcome==='pending'&&at>=t.buyAt){
      const listing=t.good?b?.market.listings.find(l=>l.id===t.listing&&l.good===t.good):undefined,shelf=b?.visitors.shelves[t.store],price=t.good?listing?.price??t.priceLimit:shelf?.price??t.priceLimit,stock=t.good?!!b&&!!listing&&availableListingStock(b,listing,at,t.id)>0:!!b&&availableShelfStock(b,t.store,at,t.id)>0,shop=b&&visitorShopPoint(b,t.store);
      let outcome:ResidentTravelShopping['outcome']='bought';
      if(!b||!host)outcome='cancelled';else if(!hasIslandBuilding(b,t.store))outcome='closed';else if(kingdomSafety(b,at)<65||!shop||Math.hypot(shop.x-t.shop.x,shop.z-t.shop.z)>2||!residentStreetReachable(b,t.hostMooring,shop)||!residentStreetReachable(b,shop,t.hostMooring))outcome='unreachable';else if(!stock)outcome='empty';else if(price>t.priceLimit||(c.work?.savings??0)-price<t.reserve)outcome='expensive';else if(b.economy.treasury+price>4294967295||(t.good?!businessListingCanSell(b,listing!,price):!businessCanSell(b,t.store,price)))outcome='full';
      if(outcome==='bought'){
       c.work!.savings-=price;noteHouseholdBudget(a,at,t.store==='kitchen'||t.store==='potions'?'essentials':t.store==='blacksmith'?'investment':'comforts',price);t.paid=price;const income=t.good?businessListingRevenue(b!,listing!,price,at):businessSale(b!,t.store,price,at);b!.economy.treasury+=income;b!.economy.localSales++;recordTradeProof(b!,t.good??t.store,1,at);
       if(t.good){listing!.quantity--;b!.market.listings=b!.market.listings.filter(l=>l.quantity>0);if(listing!.maker)t.maker=listing!.maker;b!.market.receipts=[...b!.market.receipts,{at,side:'sale' as const,good:t.good,quantity:1,gold:price,partner:c.name,kingdom:country(source,a),source:'npc' as const,...(t.maker?{maker:t.maker}:{})}].slice(-16);}else shelf!.stock--;
       b!.economy.ledger=[...b!.economy.ledger,{at,kind:'foreign-resident-sale' as const,payer:c.name+' from '+country(source,a),amount:income,store:t.store}].slice(-96);
      }
      t.outcome=outcome;rememberShopExperience(m,b?.visitors,{id:c.id,name:c.name},{country:t.destination,source:source.id,store:t.store,trip:t.id,at,outcome,gold:t.paid,quality:t.good?kitQuality(t.good):1});if(b){releaseShopStock(b,t.id);if(outcome==='empty')noteRetailDemand(b,t.store,at,'missed',t.good);}if(b&&outcome!=='cancelled')b.visitors.receipts=[...b.visitors.receipts,{at,name:c.name,store:t.store,outcome,gold:t.paid,source:'resident' as const,...(t.returningCustomer?{returning:true as const}:{}),trip:t.id,note:t.reason,...(t.good?{good:t.good}:{})}].slice(-12);
     }
     if(at>=t.endAt&&t.outcome!=='pending'){
      if(t.outcome==='bought'){if(t.store==='kitchen'){m.fedUntil=at+300000;a.population.shopping.packedMeals++;}else m.goods[t.store]=Math.max(m.goods[t.store],t.good?kitQuality(t.good):1);}
      if(b)completeTravellingVisitor(b,t,at);t.returnedAt=at;if(c.work)c.work.lastAt=at;
     }
    }
    const left=write(source,a),right=host&&b?write(host,b):undefined;await save([[source.key,left],...(host&&right?[[host.key,right] as [string,Record<string,any>]]:[])]);source.hero.combatLoot=left.combatLoot;d=a;cache.set(source.id,a);if(host&&right&&b){host.hero.combatLoot=right.combatLoot;cache.set(host.id,b);}
   }catch{failed++;}finally{locks.delete(source.key);if(host)locks.delete(host.key);}
  }
 }return {processed,failed};
}

export async function advanceHouseholdMigration(parties:MigrationParty[],locks:Set<string>,save:Save,at:number,budget:number,routes:FerryRoute[]){
 let processed=0,failed=0;const byId=new Map(parties.map(p=>[p.id,p])),cache=new Map<string,IslandDevelopment>(),get=(p:MigrationParty)=>{let d=cache.get(p.id);if(!d){d=islandDevelopment(p.hero);cache.set(p.id,d);}return d;};
 for(const source of parties.slice(0,64)){
  if(processed>=budget)break;if(locks.has(source.key))continue;let d=get(source);if(!hallBuilt(d)||!d.kingdom.startedAt)continue;const reachable=[...reachableCitizenKingdoms(routes,source.id)],offset=Math.floor(at/60000)%Math.max(1,reachable.length),destinations=reachable.length<=8?reachable:[...reachable.slice(0,4),...[...reachable.slice(offset),...reachable.slice(0,offset)].filter(id=>!reachable.slice(0,4).includes(id)).slice(0,4)];
  for(const old of orderedCitizens(d,at,'move')){
   if(processed>=budget)break;let destination=old.mobility?.move?byId.get(old.mobility.move.destination):undefined,selected:{host:MigrationParty;home:string;job:CitizenJob;reason:string}|undefined;
   if(!old.mobility?.move){
    if(householdMigrationReadiness(d,old,at))continue;const own=householdKingdomFit(d,old,d,at),attachment=8+Math.min(8,(at-old.joinedAt)/worldDayDurationMs),choices:NonNullable<typeof selected>[]=[];
    for(const id of destinations){
     const host=byId.get(id);if(!host||locks.has(host.key))continue;const target=get(host),fit=householdKingdomFit(d,old,target,at);
     if(!hallBuilt(target)||!target.kingdom.startedAt||!fit.job||fit.food<70||kingdomSafety(target,at)<85||fit.score<own.score+attachment+12)continue;const home=migrationHome(target,old.id);if(!home)continue;
     choices.push({host,home:home.id,job:fit.job,reason:fit.reason});
    }
    selected=choices.sort((a,b)=>householdKingdomFit(d,old,get(b.host),at).score-householdKingdomFit(d,old,get(a.host),at).score||a.host.id.localeCompare(b.host.id))[0];if(!selected)continue;destination=selected.host;
   }else if(old.mobility.move.phase==='journey'&&at<old.mobility.move.arrivesAt)continue;
   if(!destination||locks.has(destination.key))continue;locks.add(source.key);locks.add(destination.key);processed++;
   try{
    const a=islandDevelopment(source.hero),b=islandDevelopment(destination.hero),c=a.population.citizens!.find(c=>c.id===old.id)!,m=mobility(c);let changed=false;
    const clearReservation=(refund=true)=>{const offer=b.population.worldArrivals?.find(r=>r.uid===c.id&&r.source===source.id);if(refund&&offer&&!refundOfferFunding(b,offer))return false;b.population.worldArrivals=(b.population.worldArrivals??[]).filter(r=>r.uid!==c.id||r.source!==source.id);return true;};const decision=(text:string)=>{m.decision={at,text:text.slice(0,240)};};
    if(selected){
     if(b.economy.treasury-b.steward.reserve<householdOfferWages)continue;b.economy.treasury-=householdOfferWages;
     m.move={phase:'notice',destination:destination.id,destinationName:country(destination,b),targetHome:selected.home,startedAt:at,leavesAt:at+departureGrace,arrivesAt:at+departureGrace,reason:selected.reason,job:selected.job};
     b.population.worldArrivals=[...(b.population.worldArrivals??[]),{uid:c.id,source:source.id,home:selected.home,startedAt:at,job:selected.job,funding:householdOfferWages}];decision('Considering '+country(destination,b)+' for '+selected.job+' work; a home and the first '+householdOfferWages+' productive wages are reserved.');event(a,at,'warning',c.name+' is considering '+country(destination,b)+': '+selected.reason);changed=true;
    }else if(m.move){const move=m.move,reservation=b.population.worldArrivals?.find(r=>r.uid===c.id&&r.source===source.id&&r.home===move.targetHome),room=!!reservation&&citizenHomeBuilt(b,move.targetHome)&&homeOccupants(b,move.targetHome)+reservedHomeSpaces(b,move.targetHome,c.id)<3&&(b.population.citizens?.length??0)<citizenRosterLimit;
     if(move.phase==='notice'){
      const own=householdKingdomFit(a,c,a,at),fit=householdKingdomFit(a,c,b,at,move.job),attachment=8+Math.min(8,(at-c.joinedAt)/worldDayDurationMs);
      const structural=!room?'The reserved home is no longer available.':!householdWorkOffer(b,c,at,false,move.job)?'The promised workplace closed or employment was paused.':dependentChildren(a,c.id,at).length?'My dependent children need me at home.':'';
      const reconsider=fit.food<40?'The destination has had unreliable meal service.':fit.score<own.score+attachment+8?'Food, work or connections at home now make staying a better choice.':'';
      if(!structural&&reconsider){if(!move.reconsiderAt){move.reconsiderAt=at;move.reconsiderReason=reconsider;decision('Reviewing my move: '+reconsider);changed=true;}}else if(!reconsider&&move.reconsiderAt){delete move.reconsiderAt;delete move.reconsiderReason;changed=true;}
      if(structural||reconsider&&move.reconsiderAt&&at-move.reconsiderAt>=180000){if(!clearReservation())continue;delete m.move;m.nextReviewAt=at+600000;const reason=structural||reconsider;decision('Decided to stay. '+reason);event(a,at,'warning',c.name+' decided to stay: '+reason);changed=true;}
      else if(!reconsider&&at>=move.leavesAt&&!localCommitment(a,c,at)){
       const home=citizenHomeSites(a).find(h=>h.id===c.home),legs=planCitizenFerryJourney(routes,source.id,destination.id,at+60000);
       if(home&&residentStreetReachable(a,islandCottageDoor(home),mooring)&&legs){move.phase='journey';move.leavesAt=at;move.legs=legs;move.arrivesAt=legs.at(-1)!.arrivalAt;if(c.work){delete c.work.task;c.work.job='rest';c.work.lastAt=at;c.work.status='Moving to '+move.destinationName;}decision('Moving to '+move.destinationName+' for reserved '+move.job+' work. '+move.reason);event(a,at,'departure',c.name+' is travelling to '+move.destinationName+'.',1);recount(a);changed=true;}
      }
     }else if(at>=move.arrivesAt){
      if(move.returning){if(!clearReservation())continue;delete m.move;m.lastMoveAt=at;if(c.work)c.work.lastAt=at;event(a,at,'arrival',c.name+' returned home: the destination could no longer honour the move.',1);recount(a);changed=true;}
      else if(room&&householdWorkOffer(b,c,at,false,move.job)===move.job&&householdFoodReliability(b,at)>=40&&!b.population.citizens?.some(v=>v.id===c.id)&&!b.residents.some(w=>w.present&&w.citizen?.uid===c.id)){
       const funding=reservation?.funding??0;if(!clearReservation(false))continue;const incoming=structuredClone(c);incoming.home=move.targetHome;incoming.joinedAt=at;if(incoming.life){incoming.life.home=incoming.home;incoming.life.movedAt=at;}incoming.mobility!.lastMoveAt=at;delete incoming.mobility!.move;delete incoming.mobility!.shopping;incoming.work??={job:'rest',lastAt:at,savings:0,xp:0,completed:0,status:'Arriving'};if(incoming.work){delete incoming.work.manual;delete incoming.work.task;incoming.work.job=move.job;incoming.work.lastAt=at;incoming.work.status='Settling in; funded '+move.job+' work.';incoming.work.settlement={job:move.job,until:at+settlementEmploymentDuration,credit:funding};}
       incoming.mobility!.decision={at,text:'Moved to '+move.destinationName+' for '+move.job+' work. Starting wages were reserved by this kingdom.'};b.population.citizens=[...(b.population.citizens??[]),incoming];a.population.citizens=a.population.citizens!.filter(v=>v.id!==c.id);event(b,at,'arrival',c.name+' moved from '+country(source,a)+'.',1);recount(a);recount(b);changed=true;
      }else{
       const legs=planCitizenFerryJourney(routes,destination.id,source.id,at+60000);if(legs){if(!clearReservation())continue;move.returning=true;decision('Returning home: the promised home or workplace became unavailable.');move.legs=legs;move.arrivesAt=legs.at(-1)!.arrivalAt;event(a,at,'warning',c.name+' is returning: the reserved home or funded work is unavailable.');changed=true;}
      }
     }
    }
    if(changed){const left=write(source,a),right=write(destination,b);await save([[source.key,left],[destination.key,right]]);source.hero.combatLoot=left.combatLoot;destination.hero.combatLoot=right.combatLoot;d=a;cache.set(source.id,a);cache.set(destination.id,b);}
   }catch{failed++;}finally{locks.delete(source.key);locks.delete(destination.key);}
  }
 }return {processed,failed};
}
