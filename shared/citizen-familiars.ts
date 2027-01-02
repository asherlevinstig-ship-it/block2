import {invasionShelter} from './kingdom-invasion-model';
import {familiarVisit,type FamiliarVisit} from './citizen-familiar-encounters';
import {citizenLeisureTraits} from './leisure-preferences';
import {residentPath} from './resident-navigation';
import type {NpcPersonality} from './npc-decisions';
import {citizenFamiliarScouting} from './familiar-scouting';
import {citizenAnimalAffinity,localFamiliarName} from './citizen-familiar-model';import type {CitizenLife} from './citizen-life-model';import {citizenAge} from './citizen-life-model';import type {IslandDevelopment} from './island-development';import {residentLifePlan,residentLifeWalkTime,residentDoorTime,residentLifeTargetSafe} from './resident-life';import {householdCitizenPlan} from './household-citizens';import {residentPersonality} from './resident-personality';import {raidShelter} from './kingdom-raid-model';import {dungeonBreakShelter} from './dungeon-threat-model';import {kingdomPopulation} from './kingdom-population';import {citizenWorldAway} from './citizen-world-mobility-model';import {activeChildCare} from './citizen-families-model';
export const citizenFamiliarInterval=60000;
/** At most one observed free-time interaction per citizen per minute. No offline bond catch-up, job overrides or treasury gifts. */
export function advanceCitizenFamiliars(d:IslandDevelopment,at:number){if(!d.resources||!d.hall.builtAt||invasionShelter(d,at)||raidShelter(d.raid,at)||dungeonBreakShelter(d.dungeon,at))return false;let changed=false;const seen=new Set<string>();
 const due=(life:CitizenLife|undefined,traits:NpcPersonality,role:string)=>!!life&&citizenAge(life,at)>=18&&at>=(life.familiarReviewAt??0)&&(at>=(life.familiar?.nextAt??0)||life.familiar?.bondedAt&&life.familiar.kind==='fox'&&at>=(life.familiar.help?.readyAt??0))&&(!!life.familiar||citizenAnimalAffinity(life.id,d.resources!.seed,traits,role));
 const interact=(life:CitizenLife|undefined,wallet:{savings:number}|undefined,quiet:boolean,visit:FamiliarVisit|undefined)=>{if(!life||seen.has(life.id)||citizenAge(life,at)<18)return;seen.add(life.id);const f=life.familiar;life.familiarReviewAt=(Math.floor(at/citizenFamiliarInterval)+1)*citizenFamiliarInterval;changed=true;if(f&&at<f.nextAt)return;if(!quiet)return;if(!f?.bondedAt&&!visit)return;
 if(!f){const kind=visit!.kind;life.familiar={meeting:{...visit!.point,site:visit!.site},kind,name:localFamiliarName(kind,life.id),metAt:at,lastAt:at,nextAt:at+citizenFamiliarInterval,trust:0,bondedAt:0,care:0,spent:0,reason:visit!.reason+'. Returning here will build trust.'};changed=true;return;}
 if(!f.bondedAt&&visit&&!f.meeting)f.meeting={...visit.point,site:visit.site};const due=f.nextAt;f.nextAt=at+citizenFamiliarInterval;changed=true;
 // A long absence resets the observation window; it cannot count as repeated contact.
 if(at>due+120000){f.lastAt=at;f.reason='Getting reacquainted during free time.';return;}
 if(d.meals+d.bread*2<Math.max(2,kingdomPopulation(d).foodPerBreak)||!wallet||wallet.savings<9){f.lastAt=at;f.reason='Keeping money for meals before buying a treat.';return;}
 if(f.spent>=1000000||f.care>=1000000)return;
 // Treat purchase is real personal spending into the local economy, bounded like other local sales.
 if(d.economy.treasury>=4294967295)return;wallet.savings--;d.economy.treasury++;d.economy.localSales++;d.economy.ledger=[...d.economy.ledger,{at,kind:'household-sale' as const,amount:1,payer:'Familiar treat'}].slice(-96);f.spent++;f.lastAt=at;
 if(!f.bondedAt){f.trust=Math.min(3,f.trust+1);if(f.trust===3){f.bondedAt=at;f.care=1;f.reason='We became friends through repeated visits near '+visit!.place+'.';}else f.reason='Trust '+f.trust+'/3. '+visit!.reason+'.';}else{f.care++;f.nextAt=at+300000;f.reason='Companion cared for during free time.';}
 };
 // Only stationary, reachable leisure visits count. Neither a future target nor an offline interval is contact.
 const arrived=(from:{x:number;z:number},to:{x:number;z:number})=>{const route=residentPath(d,from,to),last=route.at(-1);return !!last&&Math.hypot(last.x-to.x,last.z-to.z)<2.5;};
 for(const [i,w]of d.residents.entries()){
  if(!w.present||w.migration||!w.citizen?.life||w.hunger<40||w.rest<35)continue;
  const traits=residentPersonality(d,i),life=w.citizen.life;if(!due(life,traits,w.job))continue;
  const plan=residentLifePlan(d,i,at),quiet=!!plan&&!plan.inside&&at>=Math.max(plan.moveUntil??0,plan.startedAt+residentLifeWalkTime+residentDoorTime)&&!['meal-wait','child-care','school','opening','sleep','nap','moving-home'].includes(plan.activity)&&!activeChildCare(d,w.citizen.uid,at);
  const visit=quiet&&plan?.activity==='animal-visit'?familiarVisit(d,life,traits,w.job,at,p=>residentLifeTargetSafe(d,p)):undefined;
  const contact=visit&&plan&&Math.hypot(plan.target.x-visit.point.x,plan.target.z-visit.point.z)<.1&&arrived(plan.origin,plan.target)?visit:undefined;
  if(quiet&&plan&&life.familiar?.kind==='fox'&&arrived(plan.origin,plan.target)&&citizenFamiliarScouting(d,life,plan.target,at))changed=true;
  interact(life,w,quiet,contact);
 }
 for(const [i,c]of (d.population.citizens??[]).entries()){
  if(citizenWorldAway(c,at)||c.work?.task||c.work?.manual||c.life?.adventurer?.duty&&c.life.adventurer.duty!=='guild-member'||activeChildCare(d,c.id,at))continue;
  const traits=citizenLeisureTraits(c),role=c.life?.adventurer?.duty==='guard'?'guard':c.work?.manual??c.work?.job??'rest';if(!due(c.life,traits,role))continue;
  const plan=householdCitizenPlan(d,c,i,at),quiet=!!plan&&!plan.inside&&!plan.working&&at>=(plan.moveUntil??at)&&!plan.eating&&!plan.bag;
  const visit=quiet&&plan?.activity.includes('Getting to know ')?familiarVisit(d,c.life,traits,role,at,p=>residentLifeTargetSafe(d,p)):undefined;
  const contact=visit&&plan&&Math.hypot(plan.to.x-visit.point.x,plan.to.z-visit.point.z)<.1&&arrived(plan.from,plan.to)?visit:undefined;
  if(quiet&&plan&&c.life?.familiar?.kind==='fox'&&arrived(plan.from,plan.to)&&citizenFamiliarScouting(d,c.life,plan.to,at))changed=true;
  interact(c.life,c.work,quiet,contact);
 }
 return changed;
}
