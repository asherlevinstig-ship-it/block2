import {advanceOutpostDefence} from './outpost-defence';
import {guildRoomActive} from './guild-dungeon-room-model';
import {snapshotProfile} from './profile';
import {guildKingdomNeed,guildNeedSupplyBlock} from './guild-kingdom-needs';
import {frontierTerms as needTerms} from './frontier-expeditions';
import {questEligibility as needEligibility,kingdomQuestLicence,rankAllows} from './quest-ranks';
import {ironreach,ironreachDeposit} from './ironreach-layout';
import {guildFieldActive} from './guild-field-model';
import {adventurerAmbitionBias} from './adventurer-ambition';
import {guildCrews,guildCrewStrength,guildCardDirection,guildCrewSafety} from './guildmaster';
import type {GuildTeam} from './adventurers-guild-model';
import {guildHomeMealReserve} from './guild-orders-model';
import {philosophyDecisionBias} from './kingdom-focus-model';
import {kingdomOrigin} from './kingdom-atlas';
import {assessQuestRank,questEligibility} from './quest-ranks';
import {elderwild,frontierSites} from './frontier-model';
import {frontierTerms,frontierWorkMs,frontierReturnWalkMs} from './frontier-expeditions';
import {islandDevelopment,type IslandDevelopment} from './island-development';
import {readCombatLoot} from './combat-loot';
import {hasIslandBuilding,islandProjectEntrance} from './island-planning';
import {adventurerRank} from './adventurers-guild-model';
import {currentGuildBudget} from './guild-orders-model';
import {guildCitizenReady,guildDispatch,guildDispatchFrontier,guildLocalAction,type GuildParty} from './adventurers-guild';
import {chooseNpcAction,seededNpcPersonality,type NpcOpportunity} from './npc-decisions';
import {planCitizenFerryJourney} from './citizen-ferry-journey';
import type {FerryRoute} from './kingdom-ferries';
import {dungeonAdvert} from './dungeon-adverts';

type Plan={purpose?:'gathering-tools';team?:GuildTeam;kind:'train'|'explore'|'dungeon'|'hunt'|'loot';frontier?:string;citizen:string;target?:GuildParty;revision?:number;reason:string};
const funds=(d:IslandDevelopment)=>Math.max(0,d.economy.treasury-d.steward.reserve-d.residents.reduce((n,w)=>n+w.arrears+Math.ceil(w.wageAccrued),0));
const store=(h:any,d:IslandDevelopment)=>({...snapshotProfile(h),...h,combatLoot:JSON.stringify({...readCombatLoot(h.combatLoot),island:d})});
/** A useful resource job competes on crew safety, rather than pretending ore is a gold reward. */
function planKingdomIron(source:GuildParty,d:IslandDevelopment,routes:FerryRoute[],at:number,members:NonNullable<IslandDevelopment['population']['citizens']>){
 const n=guildKingdomNeed(d,at),g=d.adventurersGuild!,o=currentGuildBudget(g.orders!,at);
 const safety=n.block.startsWith('Defend the kingdom');if(safety)return {reason:n.block};
 if(!n.purpose||n.purpose==='security'||!hasIslandBuilding(d,'blacksmith')||!n.workers.length)return;
 if(n.block)return {reason:n.label+': '+n.block};
 const kind=n.stage==='survey'?'explore' as const:'loot' as const,required=kind==='explore'?'E' as const:'D' as const;
 const licence=kingdomQuestLicence(d);if(!licence.active||!rankAllows(licence.rank,required))return {reason:'Kingdom '+required+'-Rank licence required for Ironreach. '+licence.requirements+'.'};
 const qualified=members.filter(c=>!needEligibility(d,required,c.life?.adventurer));
 if(!qualified.length){const trainee=members.filter(c=>(c.life?.adventurer?.xp??0)<(required==='D'?40:20)).sort((a,b)=>(b.life?.adventurer?.xp??0)-(a.life?.adventurer?.xp??0)||a.id.localeCompare(b.id))[0];if(trainee){const blocked=guildNeedSupplyBlock(d,1);if(blocked)return {reason:blocked};const reason=n.label+': '+trainee.name+' will train for '+required+'-Rank Ironreach work.';return {plan:{purpose:'gathering-tools' as const,kind:'train' as const,citizen:trainee.id,reason},reason};}return {reason:'Waiting for a rested '+required+'-Rank adventurer for Ironreach.'};}
 if(kind==='loot'&&o.risk==='controlled')return {reason:'Ironreach needs an Adventurous risk ceiling. Current standing orders remain Controlled.'};
 const options:{plan:Plan;score:number;key:string}[]=[];let reason='No suitable Ironreach crew is ready.';
 for(const crew of guildCrews(qualified)){
  if(kind==='explore'&&crew.length!==1)continue;
  if(kind==='loot'&&crew.some(c=>(c.personalityProfile??seededNpcPersonality(c.id)).caution>=75)){reason='The available adventurers prefer safer work. Waiting for a willing Ironreach crew.';continue;}
  if(crew.length*5>o.limit-o.spent)continue;const supply=guildNeedSupplyBlock(d,crew.length);if(supply){reason=supply;continue;}
  const strength=guildCrewStrength(crew),terms=needTerms(g,kind,'ironreach',strength.xp,at,o.risk);if(terms.reason||!terms.site){reason=terms.reason;continue;}
  const chance=Math.min(kind==='explore'?1:.95,terms.chance+strength.bonus),solo=Math.max(...crew.map(c=>Math.min(.95,(needTerms(g,kind,'ironreach',c.life!.adventurer!.xp,at,o.risk).chance??0)+guildCrewStrength([c]).bonus))),safe=guildCrewSafety(crew,kind==='loot',chance,solo);if(!safe.allowed)continue;
  const out=planCitizenFerryJourney(routes,source.id,ironreach.id,at+60000),arrival=out?.at(-1)?.arrivalAt,back=arrival&&planCitizenFerryJourney(routes,ironreach.id,source.id,arrival+frontierWorkMs(kind)+frontierReturnWalkMs);if(!out||!back){reason='Waiting for outward and return airship connections to Ironreach.';continue;}
  const who=crew.map(c=>c.name).join(' + '),why=n.label+': '+(kind==='explore'?'Survey Ironreach':'Recover iron')+' for '+n.workers.length+' gathering workers needing tools. '+who+(kind==='loot'?' / '+Math.round(chance*100)+'% estimated success.':'.');
  const plan:Plan={purpose:'gathering-tools',kind,citizen:crew[0].id,frontier:'ironreach',...(crew.length>1?{team:{name:'Ironreach equipment crew',members:crew.map(c=>c.id)}}:{}),reason:why.slice(0,240)};
  const personality=crew.reduce((v,c)=>v+(c.personalityProfile??seededNpcPersonality(c.id))[kind==='explore'?'curiosity':'diligence'],0)/crew.length;
  options.push({plan,score:chance*200-crew.length*8+personality*.05+adventurerAmbitionBias(crew,kind,0),key:crew.map(c=>c.id).join('+')});
 }
 const best=options.sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key))[0];return best?{plan:best.plan,reason:best.plan.reason}:{reason};
}
/** Decisions use real citizens, public adverts and timetables. Personality never overrides hard limits. */
export function planGuildOrder(source:GuildParty,parties:GuildParty[],routes:FerryRoute[],at:number,books=new Map<string,IslandDevelopment>(),modeOverride?:'explore'|'earn'|'train'):{plan?:Plan;reason:string}{
 const d=islandDevelopment(source.hero),g=d.adventurersGuild,raw=g?.orders&&currentGuildBudget(g.orders,at),o=raw&&{...raw,mode:modeOverride??raw.mode};
 if(!o?.enabled)return {reason:'Standing orders are paused.'};
 if(!hasIslandBuilding(d,'adventurers-guild'))return {reason:'Waiting for a completed Adventurers Guild.'};
 if(g!.cooperation||g!.training||g!.mission||guildFieldActive(g!.field)||d.alliances.support?.defence)return {reason:'Finishing the current training or expedition.'};
 if(o.limit-o.spent<5)return {reason:'Hourly gold limit reached. Waiting for the next budget window.'};
 if(funds(d)<5)return {reason:'Waiting for treasury gold above reserves and outstanding wages.'};
 if(d.meals<2+guildHomeMealReserve)return {reason:'Waiting for expedition meals plus 2 meals kept at home.'};
 const members=(d.population.citizens??[]).filter(c=>g!.members.includes(c.id)&&guildCitizenReady(d,c.id,at));
 if(!members.length)return {reason:'Waiting for an available recruit; work, family care and injury recovery take priority.'};
 if(o.mode==='cards'){const useful=planKingdomIron(source,d,routes,at,members);if(useful)return useful;const direction=guildCardDirection(d.steward.cards);let reason='';for(const mode of direction.modes){const result=planGuildOrder(source,parties,routes,at,books,mode);if(result.plan){result.plan.reason=(direction.label+': '+result.plan.reason).slice(0,240);return {plan:result.plan,reason:result.plan.reason};}reason=result.reason;}return {reason:'Following '+direction.label+'. '+reason};}
 const targets=parties.filter(p=>p.id!==source.id&&p.slot>=0).slice().sort((a,b)=>a.id.localeCompare(b.id));
 const options:{plan:Plan;score:number;key:string}[]=[],journeys=new Map<string,{at:number}|null>();
 for(const crew of guildCrews(members)){
  const c=crew[0],size=crew.length,identity=crew.map(c=>c.name).join(' + '),team:GuildTeam|undefined=size>1?{name:'Guild party',members:crew.map(c=>c.id)}:undefined,strength=guildCrewStrength(crew),xp=strength.xp,profiles=crew.map(c=>c.personalityProfile??seededNpcPersonality(c.id)),traits={...profiles[0]},jobs:NpcOpportunity<Plan>[]=[];for(const key of Object.keys(traits) as (keyof typeof traits)[])traits[key]=profiles.reduce((n,p)=>n+p[key],0)/size;
  if(5*size>funds(d)||5*size>o.limit-o.spent||2*size+guildHomeMealReserve>d.meals)continue;
  const qualified=(rank:ReturnType<typeof assessQuestRank>)=>crew.every(c=>!questEligibility(d,rank,c.life!.adventurer));

  const training=xp<20||o.mode==='train'&&xp<40;
  if(training&&size===1){const reason=c.name+' chose training to '+(xp<20?'reach Novice before travelling.':'build experience before another safe expedition.');jobs.push({key:c.id+':train',value:{kind:'train',citizen:c.id,reason},base:100,reason,weights:{diligence:10,caution:10}});}
  if(xp>=20&&!training&&routes.some(r=>r.a.id===elderwild.id||r.b.id===elderwild.id)){
   for(const site of [...frontierSites,ironreachDeposit]){if(site.id==='ironreach'&&(g!.ironreach?.cargo||at<(g!.ironreach?.nextAt??0)||g!.ironreach?.reserved))continue;const destination=site.id==='ironreach'?ironreach:elderwild;const kind=o.mode==='explore'?'explore':site.id==='fangwood'?'hunt':'loot';if(o.mode==='explore'&&(size>1||site.id!=='landing'||g!.frontier?.chartedAt))continue;if(o.mode!=='explore'&&site.id==='landing')continue;if(o.mode==='train'&&site.id!=='fangwood')continue;if(profiles.some(p=>p.caution>=75)&&site.risk!=='controlled')continue;const terms=frontierTerms(g!,kind,site.id,xp,at,o.risk);if(terms.reason||!terms.site||!qualified(assessQuestRank({kind,level:terms.site.level,risk:terms.site.risk,distance:kind==='explore'?1000:0})))continue;const out=planCitizenFerryJourney(routes,source.id,destination.id,at+60000),arrival=out?.at(-1)?.arrivalAt,back=arrival&&planCitizenFerryJourney(routes,destination.id,source.id,arrival+frontierWorkMs(kind)+frontierReturnWalkMs);if(!back)continue;const chance=Math.min(kind==='explore'?1:.95,terms.chance+strength.bonus),solo=Math.max(...crew.map(v=>Math.min(.95,(frontierTerms(g!,kind,site.id,v.life!.adventurer!.xp,at,o.risk).chance??0)+guildCrewStrength([v]).bonus))),safety=guildCrewSafety(crew,site.risk==='adventurous'||site.level>=3,chance,solo);if(!safety.allowed)continue;const expected=terms.gold*chance-5*size;if(o.mode==='earn'&&expected<=0)continue;const reason=identity+' chose Elderwild · '+site.name+': '+(kind==='explore'?'an uncharted frontier landing and new hunting trails.':Math.round(chance*100)+'% estimated success; '+expected.toFixed(1)+' expected gold after dispatch.');jobs.push({key:crew.map(c=>c.id).join('+')+':frontier:'+site.id,value:{kind,team,citizen:c.id,frontier:site.id,reason},base:(kind==='explore'?90:40+expected+safety.score)+adventurerAmbitionBias(crew,kind,expected),reason,weights:kind==='explore'?{curiosity:25}:{ambition:14,caution:site.risk==='controlled'?12:-25},distance:(back.at(-1)!.arrivalAt-at)/60000});}
  }
  if(xp>=20&&!training){
   for(const t of targets){
    let other=books.get(t.id);if(!other){other=islandDevelopment(t.hero);books.set(t.id,other);}
    const ad=o.mode==='explore'?undefined:dungeonAdvert(t.id,t.hero.name??'Island',t.hero.name??'Owner',other);
    const known=g!.discoveries.some(v=>v.id===t.id);
    if(o.mode==='explore'&&(known||size>1))continue;
    if(o.mode!=='explore'&&(!ad||ad.level>adventurerRank(xp).level||!['controlled','adventurous'].includes(ad.risk)||o.risk==='controlled'&&ad.risk!=='controlled'||o.mode==='train'&&ad.risk!=='controlled'||profiles.some(p=>p.caution>=75)&&ad.risk!=='controlled'))continue;
    if(!qualified(assessQuestRank({kind:ad?'dungeon':'explore',level:ad?.level,risk:ad?.risk,distance:Math.hypot(kingdomOrigin(source.slot).x-kingdomOrigin(t.slot).x,kingdomOrigin(source.slot).z-kingdomOrigin(t.slot).z)})))continue;const cost=5*size+(ad?.fee??0);if(cost>o.limit-o.spent||cost>funds(d))continue;
    const odds=(xp:number,bonus:number)=>Math.max(.2,Math.min(.9,.65+xp*.002-(ad?.level??1)*.035-(ad?.risk==='adventurous'?.12:0)+bonus)),chance=odds(xp,strength.bonus),solo=Math.max(...crew.map(v=>odds(v.life!.adventurer!.xp,guildCrewStrength([v]).bonus))),safety=guildCrewSafety(crew,!!ad&&(ad.risk==='adventurous'||ad.level>=3),chance,solo),expected=ad?(ad.gold+(ad.bounty?.reward??0))*chance-cost:0;if(!safety.allowed)continue;
    if(ad&&(chance<.45||o.mode==='earn'&&expected<=0))continue;
    if(!journeys.has(t.id)){const out=planCitizenFerryJourney(routes,source.id,t.id,at+60000),arrival=out?.at(-1)?.arrivalAt,back=arrival&&planCitizenFerryJourney(routes,t.id,source.id,arrival+135000);journeys.set(t.id,back?{at:back.at(-1)!.arrivalAt}:null);}const journey=journeys.get(t.id);if(!journey)continue;
    const destination=other.visitorAccess.name==='Island Kingdom'?(t.hero.name??'Island')+' Kingdom':other.visitorAccess.name;
    const description=o.mode==='explore'?'an unsurveyed island; curiosity favours discovery':ad!.risk==='adventurous'?'a higher-risk opportunity within your ceiling; bravery favours challenge':'a controlled dungeon with a reliable return';
    const reason=(identity+' chose '+destination+': '+description+'. '+(ad?'Estimated '+Math.round(chance*100)+'% success; expected '+expected.toFixed(1)+' gold after entry and dispatch.'+(ad.bounty?' Includes a funded '+ad.bounty.reward+' gold bounty.':''):'A round-trip ferry route is available.')).slice(0,240);
    const plan:Plan={team,kind:ad?'dungeon':'explore',citizen:c.id,target:t,revision:ad?.revision,reason};
    jobs.push({key:crew.map(c=>c.id).join('+')+':'+t.id,value:plan,base:(ad?(o.mode==='train'?80-ad.level*8+safety.score:40+expected+safety.score):70)+adventurerAmbitionBias(crew,plan.kind,expected),reason,distance:(journey.at-at)/60000,weights:ad?{caution:ad.risk==='adventurous'?-28:16,ambition:ad.risk==='adventurous'?15:0,curiosity:known?0:5}:{curiosity:25,caution:4}});
   }
  }
  const chosen=chooseNpcAction(traits,jobs.map(j=>({...j,base:j.base+philosophyDecisionBias(d.steward.cards,traits,o.mode==='explore'?'explore':'train')})),at);if(chosen)options.push({plan:chosen.opportunity.value,score:chosen.score,key:chosen.opportunity.key});
 }
 const best=options.sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key))[0];
 return best?{plan:best.plan,reason:best.plan.reason}:{reason:o.mode==='explore'?'No unsurveyed destination with a round-trip ferry route fits the budget.':'No suitable profitable or safe advertised dungeon fits training, risk, budget and round-trip travel limits.'};
}

/** Existing world clock only. A minute between decisions; one paid action per update, no offline catch-up spending. */
export async function advanceGuildOrders(parties:GuildParty[],routes:FerryRoute[],locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number,budget=8){
 let processed=0,failed=0;const books=new Map<string,IslandDevelopment>();
 for(const source of parties){
  if(processed>=budget)break;if((!source.hero.combatLoot?.includes('"orders"')&&!source.hero.combatLoot?.includes('"raiderStronghold"')&&!source.hero.combatLoot?.includes('"dragonNursery"')&&!source.hero.combatLoot?.includes('"miningOutpost"'))||locks.has(source.key))continue;
  const d=islandDevelopment(source.hero),g=d.adventurersGuild,o=g?.orders;
  const defence=await advanceOutpostDefence(source,routes,locks,save,at,d);if(defence.handled){processed++;failed+=defence.failed;continue;}
  const nursery=d.dragonNursery;
  if(d.steward.enabled&&nursery?.mode==='guild'&&!nursery.found?.length&&!nursery.wild&&!nursery.collectedAt&&!nursery.mission&&nursery.nextTryAt<=at){processed++;let reason='Build an Adventurers Guild first.';const busy=g&&(g.cooperation||g.training||g.mission||guildRoomActive(g.roomTrial)||guildFieldActive(g.field));if(busy)reason='Waiting for the current Guild assignment.';else if(g&&hasIslandBuilding(d,'adventurers-guild')){const c=(d.population.citizens??[]).filter(c=>g.members.includes(c.id)&&guildCitizenReady(d,c.id,at)&&(c.life?.adventurer?.xp??0)>=40).sort((a,b)=>(b.life?.adventurer?.xp??0)-(a.life?.adventurer?.xp??0))[0];if(c){const r=await guildDispatchFrontier(source,{kind:'loot',site:'old-watch',citizen:c.id},{x:0,z:0},routes,locks,save,at,{purpose:'dragon-egg',reason:'Rescue the guarded dragon egg at Old Watch.'});if(r.ok)continue;reason=r.message;}else reason='Waiting for a rested D-Rank adventurer with at least 40 training XP.';}if(!locks.has(source.key)){locks.add(source.key);try{const fresh=islandDevelopment(source.hero),n=fresh.dragonNursery;if(n&&!n.mission&&!n.collectedAt){n.status=reason;n.nextTryAt=at+60000;const draft=store(source.hero,fresh);await save([[source.key,draft]]);source.hero.combatLoot=draft.combatLoot;}}catch{failed++;}finally{locks.delete(source.key);}}continue;}
  const fort=d.steward.raiderStronghold;
  if(d.steward.enabled&&fort?.mode==='guild'&&fort.acceptedAt&&!fort.collectedAt&&!fort.mission&&!fort.dispatchPaused&&(fort.nextDispatchAt??0)<=at){
   processed++;let reason='';
   if(!hasIslandBuilding(d,'adventurers-guild'))reason='Build an Adventurers Guild first.';
   else if(g?.cooperation||guildRoomActive(g?.roomTrial)||g?.training||g?.mission||guildFieldActive(g?.field)||d.alliances.support?.defence)reason='Waiting for the current Guild assignment to finish.';
   else{const candidate=(d.population.citizens??[]).filter(c=>g?.members.includes(c.id)&&guildCitizenReady(d,c.id,at)).sort((a,b)=>(b.life?.adventurer?.xp??0)-(a.life?.adventurer?.xp??0))[0];
    if(!candidate)reason='Waiting for a free, qualified Guild adventurer.';
    else{const result=await guildDispatchFrontier(source,{kind:'loot',site:'raider-stronghold',citizen:candidate.id},{x:0,z:0},routes,locks,save,at,{reason:'Carry out your order to clear the raider stronghold.',stronghold:true});if(result.ok)continue;reason=result.message;}
   }
   if(!locks.has(source.key)){locks.add(source.key);try{const fresh=islandDevelopment(source.hero),e=fresh.steward.raiderStronghold;if(e&&!e.mission&&!e.collectedAt&&e.mode==='guild'){e.nextDispatchAt=at+60000;e.dispatchStatus=reason.slice(0,180);const draft=store(source.hero,fresh);await save([[source.key,draft]]);source.hero.combatLoot=draft.combatLoot;}}catch{failed++;}finally{locks.delete(source.key);}}
   continue;
  }
  if(!o?.enabled||o.nextAt>at||g!.cooperation||g!.training||g!.mission||guildFieldActive(g!.field))continue;processed++;
  const result=planGuildOrder(source,parties,routes,at,books),p=result.plan;
  if(p?.frontier){const r=await guildDispatchFrontier(source,{kind:p.kind,citizen:p.citizen,site:p.frontier},{x:0,z:0},routes,locks,save,at,{reason:p.reason,team:p.team,purpose:p.purpose});if(r.ok)continue;result.reason=r.message;}
  if(p?.target){const r=await guildDispatch(source,p.target,{kind:p.kind,citizen:p.citizen,revision:p.revision},{x:0,z:0},routes,locks,save,at,{reason:p.reason,team:p.team});if(r.ok)continue;result.reason=r.message;}
  locks.add(source.key);
  try{
   const fresh=islandDevelopment(source.hero),guild=fresh.adventurersGuild,order=guild?.orders&&currentGuildBudget(guild.orders,at);if(!order?.enabled||guild!.cooperation||guild!.training||guild!.mission||guildFieldActive(guild!.field))continue;
   order.nextAt=at+60000;order.reason=result.reason;guild!.orders=order;let draft=store(source.hero,fresh);
   if(p?.kind==='train'){
    const door=islandProjectEntrance(fresh.projects.find(p=>p.id==='adventurers-guild')!),local={...draft,x:door.x,z:door.z,health:100,rideMode:'off',castAt:0,woodcutTree:''};
    const trained=guildLocalAction(local,{action:'train',citizen:p.citizen},at,true);if(!trained.ok){order.reason=trained.message;draft=store(source.hero,fresh);}else{const trainedBook=islandDevelopment(local);trainedBook.adventurersGuild!.orders!.spent+=5;draft=store(source.hero,trainedBook);}
   }
   await save([[source.key,draft]]);source.hero.combatLoot=draft.combatLoot;
  }catch{failed++;}finally{locks.delete(source.key);}
 }
 return {processed,failed};
}
