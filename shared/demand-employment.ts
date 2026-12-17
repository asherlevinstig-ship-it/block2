import {citizenWorldAway} from './citizen-world-mobility-model';
import {citizenAge} from './citizen-life-model';
import {householdOfferWages} from './settlement-offer-model';
import {citizenJobs,type CitizenJob} from './citizen-workforce-model';
import type {IslandDevelopment,ResidentJob} from './island-development';
import {islandCottages} from './island-development';
import {sustainedShopDemand} from './demand-development';
import {shopReplenishment,retailProductionTargets} from './shop-replenishment';
import {retailAutomatic} from './retail-stock-model';
import {hasIslandBuilding} from './island-planning';
import {residentPresent,kingdomQuality} from './kingdom';
import {kingdomCashPosition} from './kingdom-finance';
import {residentWage} from './resident-wages-model';
import {businessForStore} from './resident-business-model';
import {shopkeeperShortage} from './shopkeepers';
import {settlementEmploymentDuration} from './settlement-offer-model';
import {newAdultLife} from './citizen-life-model';
import type {VisitorStore} from './capital-visitors';
export type DemandEmployment={store:VisitorStore;job:ResidentJob;needed:number;funding:number;reason:string};
/** Bounded earned demand persists while a committed shop expansion is being staffed.
 * Existing capable idle residents are preferred to immigration. */
export function businessWorkDemand(d:IslandDevelopment,at:number,exclude=-1):DemandEmployment|undefined{
 if(!d.steward.enabled||!d.economy.startedAt||!d.kingdom.startedAt)return;
 const q=kingdomQuality(d,at),cash=kingdomCashPosition(d);if(q.food<60||q.safety<85||q.appeal<55||d.population.happiness<55||d.kingdom.reputation<45||cash.low||cash.arrears)return;
 if(d.residents.some((w,i)=>i!==exclude&&residentPresent(d,i)&&w.job==='rest'&&!d.steward.locks.includes(w.id)&&!w.movePlan&&w.migration!=='departing'&&w.hunger>=60&&w.rest>=35))return;
 const stores=[...new Set<VisitorStore>([...sustainedShopDemand(d,at).map(s=>s.store),...(d.steward.demandDevelopment?.plans??[]).filter(p=>p.at<=at&&at-p.at<1800000&&d.steward.cards?.includes(p.card)).map(p=>p.store as VisitorStore)])],retail=retailProductionTargets(d,at);
 for(const store of stores){if(!hasIslandBuilding(d,store)||!d.projects.some(p=>p.id===store&&p.builtAt<=at)||businessForStore(d,store)||!retailAutomatic(d.visitors.shelves[store])||!d.visitors.shelves[store].target)continue;
 const choices:{job:ResidentJob;limit:number}[]=[];
 if(store==='potions'){if(d.herbs>=2&&d.potions<retail.potions)choices.push({job:'alchemist',limit:2});if(hasIslandBuilding(d,'herb-garden')&&d.herbs<retail.herbs)choices.push({job:'gardener',limit:1});}
 if(store==='kitchen'||store==='tavern'){if(hasIslandBuilding(d,'kitchen')&&d.meals<retail.meals&&(d.vegetables>=2||d.survey.grain>=2))choices.push({job:'cook',limit:2});if(hasIslandBuilding(d,'vegetable-patch')&&d.vegetables<12)choices.push({job:'farmer',limit:2});}
 if(store==='bakery'){if(hasIslandBuilding(d,'mill')&&d.survey.grain>=2&&d.flour<12)choices.push({job:'miller',limit:1});if(d.flour>=2)choices.push({job:'baker',limit:2});}
 if(!d.residents.some((w,i)=>i!==exclude&&residentPresent(d,i)&&w.job==='shopkeeper'&&w.shopStore===store)&&shopReplenishment(d,store,at).reorder&&(['blacksmith','tailor'].includes(store)?d.visitors.shelves[store].stock>0:!shopkeeperShortage({wood:0},d,store)))choices.push({job:'shopkeeper',limit:1});
 for(const c of choices){if(citizenJobs.includes(c.job as CitizenJob)&&d.population.workforce?.enabled&&(d.population.citizens??[]).some(person=>person.joinedAt<at&&(!person.life||citizenAge(person.life,at)>=18)&&!citizenWorldAway(person,at)&&(!person.work||person.work.job==='rest')&&!person.work?.manual&&!person.mobility?.move))continue;const employed=d.residents.filter((w,i)=>i!==exclude&&residentPresent(d,i)&&w.job===c.job&&(c.job!=='shopkeeper'||w.shopStore===store)).length+(d.population.citizens??[]).filter(cit=>cit.work?.job===c.job||cit.work?.settlement?.job===c.job&&at<cit.work.settlement.until).length+d.residents.filter(w=>w.incoming?.job===c.job).length+(d.population.worldArrivals??[]).filter(r=>r.job===c.job).length,funding=residentWage(c.job)*2;if(employed>=c.limit||cash.available-funding<Math.max(120,(cash.payroll+residentWage(c.job))*6+36))continue;return {store,job:c.job,needed:c.limit-employed,funding,reason:'Busy '+store+' needs '+c.job+' work; starting wages and a comfortable home are required.'};}
 }
}
/** The ordinary arrival owns the population change. This only accepts its funded job. */
export function hireDemandResident(d:IslandDevelopment,i:number,offer:DemandEmployment,at:number){const current=businessWorkDemand(d,at,i),w=d.residents[i];if(w.settlement&&at<w.settlement.until)return false;if(!current||current.job!==offer.job||current.store!==offer.store||!residentPresent(d,i))return false;d.economy.treasury-=current.funding;w.job=current.job;w.shopStore=current.job==='shopkeeper'?current.store:undefined;w.assignedAt=w.lastAt=w.wageCursor=at;w.workCredit=0;w.settlement={job:current.job,until:at+settlementEmploymentDuration,credit:current.funding};const uid=w.citizen?.uid??'recruit/'+(d.kingdom.publicId??d.worldSlot??'local')+'/'+w.id+'/'+at;w.citizen??={uid,name:islandCottages[i].resident,talent:current.job,settledAt:at,origin:'capital',life:newAdultLife(uid,at)};w.citizen.talent=current.job;(d.steward.recruitment??={nextHomeAt:0,homes:[],hires:[]}).hires=[...(d.steward.recruitment?.hires??[]),{at,resident:w.id,job:current.job,store:current.store,funding:current.funding}].slice(-8);return true;}

export function demandHouseholdJob(d:IslandDevelopment,at:number){if(d.population.workforce?.enabled===false)return;const offer=businessWorkDemand(d,at);return offer&&citizenJobs.includes(offer.job as CitizenJob)?offer.job as CitizenJob:undefined;}
export function hireDemandHousehold(d:IslandDevelopment,home:string,job:CitizenJob,at:number){if(demandHouseholdJob(d,at)!==job)return false;const citizen=d.population.citizens?.find(c=>c.home===home&&c.joinedAt===at);if(!citizen||citizen.work?.settlement)return false;d.economy.treasury-=householdOfferWages;d.population.workforce??={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};citizen.work={job,lastAt:at,savings:0,xp:0,completed:0,status:'Settling in for funded '+job+' work',settlement:{job,until:at+settlementEmploymentDuration,credit:householdOfferWages}};return true;}
