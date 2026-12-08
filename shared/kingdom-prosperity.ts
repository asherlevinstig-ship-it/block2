import {businessProsperity} from './business-trading-model';
import {publicResidentWage} from './resident-wages-model';
import {enterpriseActive} from './kingdom-enterprise-model';
import {islandDevelopment} from './island-development';
import {kingdomQuality,residentPresent} from './kingdom';
import {kingdomOutlook} from './kingdom-outlook';
import {kingdomPopulation} from './kingdom-population';
import {visitorDemand} from './capital-visitors';
import {reputationOutlook,merchantStanding,kingdomVisitorAppeal} from './kingdom-standing';
import {hasIslandBuilding} from './island-planning';
import {shieldRepairQueue} from './shield-repairs';
import {residentWage} from './resident-wages-model';
export type ProsperityAction='treasury'|'shops'|'construction'|'jobs'|'defences'|'automation';
export type ProsperityDriver={id:string;label:string;detail:string;action:ProsperityAction};
export function kingdomProsperity(h:{wood:number;combatLoot?:string},now=Date.now()){
 const d=islandDevelopment(h),q=kingdomQuality(d,now),outlook=kingdomOutlook(d,now),p=kingdomPopulation(d),standing=reputationOutlook(d,q,now),merchant=merchantStanding(d),retail=kingdomVisitorAppeal(d,q.appeal,now),demand=visitorDemand(d,now),residents=d.residents.filter((_,i)=>residentPresent(d,i)),arrears=d.residents.reduce((n,w)=>n+w.arrears,0),payroll=residents.reduce((n,w)=>n+publicResidentWage(d,w),0),obligations=d.residents.reduce((n,w)=>n+w.arrears+Math.ceil(w.wageAccrued),0)+payroll*2,dock=hasIslandBuilding(d,'airship-dock'),helping:ProsperityDriver[]=[],hurting:ProsperityDriver[]=[];
 function factor(good:boolean,id:string,label:string,detail:string,action:ProsperityAction){(good?helping:hurting).push({id,label,detail,action});}
 factor(outlook.foodSecure,'food',outlook.foodSecure?'Meals are reliable':'Food needs attention',outlook.conditions.find(c=>c.id==='food')!.detail,'jobs');
 factor(!arrears&&d.economy.treasury>=obligations+d.steward.reserve,'wages',arrears?'Wages are overdue':d.economy.treasury<obligations+d.steward.reserve?'Payroll is underfunded':'Wages are covered',arrears?arrears+' gold owed. Unpaid residents may leave.':d.economy.treasury+' treasury gold · '+obligations+' needed for debts and two paydays, before reserve.','treasury');
 factor(q.safety>=90,'safety',q.safety>=90?'Safe surroundings':'Frontier danger',q.safety+'/100 safety · '+(q.safety>=90?'No serious current threat to daily life.':'Conflict or disabled pillars reduce happiness and visitor confidence.'),'defences');
 factor(dock,'arrival',dock?'Capital route is open':'Capital route is missing',dock?'Your completed Airship Dock enables shopping visits.':'A completed Airship Dock is needed for capital shoppers.','construction');
 factor(retail.shops>0&&retail.stocked===retail.shops,'stock',retail.shops>0&&retail.stocked===retail.shops?'Stocked shops attract visitors':retail.shops?'Some shelves are empty':'Open and stock shops',retail.stocked+'/'+retail.shops+' completed shops have goods available. Empty shelves disappoint visitors.','shops');
 if(retail.shops)factor(retail.fair===retail.shops,'prices',retail.fair===retail.shops?'Prices are welcoming':'Some prices deter shoppers',retail.fair+'/'+retail.shops+' shops at or below standard price.','shops');
 factor(q.surroundings>=60,'surroundings',q.surroundings>=60?'Your island looks inviting':'Surroundings could improve',q.surroundings+'/100 · Paths, public decorations and Hall upgrades improve appeal.','construction');
 if(standing.experience.count)factor(standing.experience.score!>=60,'experience',standing.experience.score!>=60?'Visitors leave satisfied':'Recent shopping disappointments',standing.experience.satisfied+'/'+standing.experience.count+' recent shopping visits succeeded. Empty, closed or unaffordable shops harm reputation.','shops');
 const business=businessProsperity(d,now);if(business.shops)factor(!business.struggling,'businesses',business.struggling?'Some citizen shops are struggling':'Citizen businesses support local livelihoods',business.jobs+' real jobs · '+business.tax+' recent sales tax · '+business.supplies+' paid supplies · '+business.wages+' private wages. Successful stocked shops add up to 4 visitor confidence; ownership alone adds none.','shops');
 const automatic:{id:string;label:string;state:string;detail:string;action:ProsperityAction}[]=[
 {id:'staffing',label:'Staffing and supplies',state:d.steward.enabled?'Automatic':'Manual',detail:d.steward.enabled?d.steward.status:'Enable the Steward to balance staffing and gather essentials.',action:'automation'},
 {id:'food',label:'Food production',state:residents.some(w=>w.job==='cook')?'Cook assigned':d.steward.enabled?'Steward monitors':'Needs staffing',detail:residents.filter(w=>w.job==='farmer'||w.job==='cook').length+' farming/cooking workers · '+d.meals+' meals stored.',action:'jobs'},
 {id:'shops',label:'Visitor shop supplies',state:residents.some(w=>w.job==='shopkeeper')?'Shopkeeper assigned':d.steward.enabled?'Steward monitors':'Needs staffing',detail:retail.stocked+'/'+retail.shops+' shops stocked. Staff need materials and wages.',action:'shops'},
 {id:'guards',label:'Frontier defence',state:residents.some(w=>w.job==='guard')?'Guards assigned':'No guards',detail:residents.filter(w=>w.job==='guard').length+' guards · Actual coverage depends on their shift, health, food and wages.',action:'defences'},
 {id:'repairs',label:'Pillar repairs',state:d.shields.repairs?.enabled?'Automatic':'Off',detail:d.shields.repairs?.enabled?(shieldRepairQueue(d).length?d.shields.repairs.status:'All pillars are at full health.'): 'Enable repairs to let builders restore damaged pillars above your reserve.',action:'defences'},
 {id:'trade',label:'Surplus trading',state:d.trade.auto||enterpriseActive(d)?'Automatic':'Manual',detail:!dock?'Build an Airship Dock first.':'Merchant visits respect saved stock reserves. Reputation bonus: +'+merchant.bonus+'%.',action:'automation'}];
 return {business,happiness:standing.happiness,population:p.total,atRisk:outlook.atRisk,appeal:retail.score,settlerAppeal:q.appeal,reputation:d.kingdom.reputation,target:standing.target,trend:standing.trend,merchant,helping,hurting,automatic,visitors:{size:demand.size,reason:demand.reason,recent:standing.experience.count,satisfied:standing.experience.satisfied},settlers:{vacancies:q.vacancies,eligible:q.vacancies>0&&q.appeal>=55&&d.kingdom.reputation>=45},headline:outlook.headline,detail:outlook.detail};
}
