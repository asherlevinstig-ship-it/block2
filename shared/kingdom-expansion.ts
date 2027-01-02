import {planStewardBuildingUpgrade,planFoodworksPreview} from './steward-building-upgrades';
import type {IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {kingdomPopulation} from './kingdom-population';
import {kingdomFinance} from './kingdom-finance';
import {mealCapacity} from './island-food';
import {builderSites} from './resident-building';
import {planStewardHousing} from './steward-housing';
import {planDemandDevelopment} from './demand-development';
import {planPhilosophyDevelopment} from './philosophy-development';

/** Read actual operating receipts, not deposits, unsold goods or construction spending. */
export function kingdomExpansion(d:IslandDevelopment,at:number){
 const settled=d.residents.filter((w,i)=>residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<migrationDuration));
 const bootstrap=settled.length<3;
 const cash=kingdomFinance(d,at),food=kingdomPopulation(d).foodPerBreak;
 const operatingNet=cash.externalIncome-cash.wages-cash.imports;
 let reason='';
 if(!d.steward.enabled)reason='Steward help is paused.';
 else if(cash.arrears||cash.low||cash.available<Math.max(120,(cash.payroll+6)*6+36))reason='Build a safe wage buffer before expanding.';
 else if(d.population.unhappyTicks>0||d.population.happiness<55||d.meals+d.bread*2<Math.max(food+1,Math.min(food*2,mealCapacity(d)))||settled.some(w=>w.hunger<60||w.rest<25))reason='Keep current residents fed and rested first.';
 else if(!settled.some(w=>w.job!=='rest'&&w.job!=='guard'))reason='Put current residents to work before expanding.';
 else if(!cash.externalIncome||operatingNet<=0)reason='Earn more from trade than wages and imports before expanding.';
 const cards=d.steward.cards??[],homesFirst=cards.includes('everyone-has-a-home')||cards.includes('no-one-left-behind');
 return {bootstrap,ready:!reason,reason,operatingNet,homesFirst};
}

/** One existing planner wins a site; builders and the normal migration clock do the work. */
export function planKingdomExpansion(h:{wood:number;combatLoot?:string},d:IslandDevelopment,at:number){
 const growth=kingdomExpansion(d,at);
 // A proposal needs a new site; it must not stall safe upgrades to existing buildings.
 if(growth.ready&&planStewardBuildingUpgrade(d,at))return growth;
 planPhilosophyDevelopment(d,at);if(d.steward.philosophyDevelopment?.proposal)return growth;const project=d.steward.directionProject;
 // The player chooses the direction project's site before optional expansion resumes.
 if(project&&project.direction===d.steward.direction&&!project.completedAt&&!project.readyAt&&!builderSites(d).some(s=>s.key===project.target))return growth;
 if(d.steward.foodworksDemoAt){planFoodworksPreview(d,at);if(d.steward.foodworksDemoAt)return {...growth,bootstrap:false,ready:false};}
 if(growth.bootstrap){planStewardHousing(d,at);planDemandDevelopment(h,d,at);planPhilosophyDevelopment(d,at);return growth;}
 if(!growth.ready)return growth;
 if(growth.homesFirst)planStewardHousing(d,at);
 planDemandDevelopment(h,d,at);
 planPhilosophyDevelopment(d,at);
 if(!growth.homesFirst)planStewardHousing(d,at);
 return growth;
}
