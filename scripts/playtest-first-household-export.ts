import {stewardBuildSuggestion} from '../shared/steward-build-suggestion';
import {contributeAtSite} from '../shared/construction';
import {startHouseholdPopulation} from '../shared/kingdom-population';
import {startVisitorCommerce} from '../shared/capital-visitors';
import {fulfilFoundingOrder,foundingOrder} from '../shared/kingdom-founding-income';
import {kingdomPopulation} from '../shared/kingdom-population';
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {characterStart,startCharacterAtHome} from '../shared/character-start';
import {homeAction} from '../shared/housing';
import {home} from '../shared/world';
import {islandDevelopment,storeIslandTrees,contributeIslandHall,islandCottageSites,islandCottageDoor} from '../shared/island-development';
import {startKingdom} from '../shared/kingdom';
import {startKingdomSteward} from '../shared/kingdom-steward';
import {startKingdomEnterprise} from '../shared/kingdom-enterprise';
import {startResidentEconomy} from '../shared/resident-economy';
import {startResidentProfiles} from '../shared/resident-profiles';
import {startResidentSchedules} from '../shared/resident-schedules';
import {advanceResidents,assignResident} from '../shared/resident-jobs';
import {planIslandBuilding,placementReason} from '../shared/island-planning';
import {Woodcutting,chopInterval,chopImpact} from '../shared/woodcutting';
import {islandTrees} from '../shared/personal-island';
import {seedIslandResources} from '../shared/island-resource-generation';
import {readCombatLoot} from '../shared/combat-loot';
import {renameKingdom} from '../shared/kingdom-visits';
import {foundingPreference} from '../shared/kingdom-founding-model';
import {firstKingdomStep} from '../shared/kingdom-founding-guide';
import {projectComplete} from '../shared/island-planning';
import {starterTradeGoods} from '../shared/starting-island-trade-model';
const output=process.env.SKYREACH_LOOP_OPENING_OUTPUT??'../../outputs/first-household-export';
mkdirSync(output,{recursive:true});
const pauseMinutes=Number(process.env.SKYREACH_PLAYTEST_PAUSE_MINUTES??10);
const start=Number(process.env.SKYREACH_OPENING_START??1797854280000),events:any[]=[];let now=start;
const h:any={name:'Fresh Founder',health:100,gold:0,fish:0,wood:0,woodcutting:0,combatLoot:'',fishCollection:'',homeItems:'[]',rideMode:'off',moving:false,castAt:0,woodcutTree:'',hitAt:0,chopAt:0,swordDrawn:false,...characterStart(null)};
function edit(fn:(d:ReturnType<typeof islandDevelopment>)=>void){const b=readCombatLoot(h.combatLoot),d=islandDevelopment(h);fn(d);b.island=d;h.combatLoot=JSON.stringify(b);}
function record(kind:string){const d=islandDevelopment(h);events.push({minute:+((now-start)/60000).toFixed(2),kind,wood:h.wood,gold:h.gold,treasury:d.economy.treasury,meals:d.meals,vegetables:d.vegetables,wages:d.economy.wagesPaid,status:d.steward.status,residents:d.residents.filter((w,i)=>w.present&&d.cottages[i].builtAt).map(w=>({id:w.id,job:w.job}))});}
startKingdomSteward(h,now);startKingdomEnterprise(h,now);startKingdom(h,now);startResidentEconomy(h,now);startResidentProfiles(h,now);startResidentSchedules(h,now);startHouseholdPopulation(h,now);startVisitorCommerce(h,now);startCharacterAtHome(h,now);assert(renameKingdom(h,{name:'First Voyage'},now).ok);record('player named the island');edit(d=>{d.resources=seedIslandResources(d,Number(process.env.SKYREACH_OPENING_SEED??101));});
Object.assign(h,home);assert.match(homeAction(h,{action:'craft',kind:'bed'}),/crafted/);assert.match(homeAction(h,{action:'place',id:1,cell:0}),/placed/);assert.equal(h.wood,30);Object.assign(h,{x:8,z:704});assert(contributeIslandHall(h,now,true).ok);record('player crafted and placed a bed, then supplied the Town Hall');
const locations=islandTrees.map((t,i)=>({...t,id:'island-tree-'+i,kind:'pine'})),trees=new Woodcutting(islandDevelopment(h).trees,locations);
function step(ms=30000){now+=ms;advanceResidents(h,now);observe();}
function gather(target:number,minimumImpacts=0){let turns=0;while(h.wood<target||h.woodcutting<minimumImpacts){assert(turns++<200);for(const saved of islandDevelopment(h).trees){const tree=trees.trees.find(t=>t.id===saved.id);if(tree)Object.assign(tree,saved);}trees.update(new Map(),now);storeIslandTrees(h,trees.trees);const t=locations.find(t=>!trees.trees.find(s=>s.id===t.id)!.regrowAt);if(!t){step(90000);continue;}Object.assign(h,{x:t.x,z:t.z+2,moving:false});assert(trees.start('founder',h,t.id,now));for(let i=0;i<4;i++){trees.update(new Map([['founder',h]]),now);now+=chopImpact;trees.update(new Map([['founder',h]]),now);now+=chopInterval-chopImpact;storeIslandTrees(h,trees.trees);advanceResidents(h,now);for(const saved of islandDevelopment(h).trees){const tree=trees.trees.find(t=>t.id===saved.id);if(tree)Object.assign(tree,saved);}} }record('player gathered timber');}

const milestones:Record<string,unknown>={};
const sales:{minute:number;gold:number;lines:unknown}[]=[];
const samples:unknown[]=[];
import {merchantVisit,surplusQuote} from '../shared/island-trade';
const blockers:{minute:number;title:string;detail:string;steward:string;wood:number;stone:number;treasury:number}[]=[];
let lastSale=0,lastStatus='',lastSample=-5,phase='opening',savedLumberyardHarvest=false;
function minute(at=now){return +((at-start)/60000).toFixed(2);}
function observe(){
 const d=islandDevelopment(h),pop=kingdomPopulation(d),step=firstKingdomStep(h,d,now);
 if(!savedLumberyardHarvest&&(d.lumberyardProduction?.extra??0)>0){
  savedLumberyardHarvest=true;
  const delivered=d.residents.find(w=>(w.timberDelivery?.lumberyardExtra??0)>0)!.timberDelivery!;
  writeFileSync(output+'/lumberyard-first-harvest.json',JSON.stringify({now:delivered.at+3000,h},null,2));
 }

 const set=(key:string,at=now)=>{if(!(key in milestones))milestones[key]=minute(at);};
 if(d.residents[0].present)set('firstResident');
 if(d.kingdom.founding?.opening?.deliveryAt)set('firstResidentDelivery',d.kingdom.founding.opening.deliveryAt);
 if(pop.households)set('firstHousehold');
 if(d.population.startingCottage?.arrivedAt)set('firstStarterHouseholdFerry',d.population.startingCottage.arrivedAt);
 if(d.population.startingCottage?.meal?.served)set('firstStarterMeal');
 for(const p of d.projects)if(projectComplete(p))set(p.id,p.builtAt);
 if(d.trade.last&&d.trade.last.at!==lastSale&&d.trade.last.gold>0){
  lastSale=d.trade.last.at;
  sales.push({minute:minute(lastSale),gold:d.trade.last.gold,lines:d.trade.last.lines});
 }
 const sale=merchantVisit(d,now),quote=sale?surplusQuote(h,d,true,now,true):undefined;
 if(!samples.length||Math.floor(minute()/5)>Math.floor(lastSample/5)){
  lastSample=minute();
  samples.push({minute:minute(),phase,wood:h.wood,stone:d.stone,vegetables:d.vegetables,meals:d.meals,people:pop.total,
   treasury:d.economy.treasury,reserves:d.trade.reserves,merchant:sale?.status,quote,
   jobs:d.residents.filter(w=>w.present).map(w=>({id:w.id,job:w.job,arrears:w.arrears})),
   projects:d.projects.map(p=>({id:p.id,wood:p.wood,stone:p.stone,complete:projectComplete(p)})),
   visit:d.population.visit?.reason,status:d.steward.status});
 }
 const status=[phase,step?.id,d.steward.status,d.population.visit?.outcome,d.population.visit?.reason].join('|');
 if(lastStatus!==status){lastStatus=status;if(blockers.length<160)blockers.push({minute:minute(),title:step?.title??phase,detail:[step?.detail,d.population.visit?.reason].filter(Boolean).join(' '),steward:d.steward.status,wood:h.wood,stone:d.stone,treasury:d.economy.treasury});}
}

gather(20);
Object.assign(h,{x:8,z:704});
assert(planIslandBuilding(h,{id:'cottage:willow',x:-23,z:713,rotation:0},now).ok);
record('player placed Willow Cottage');
Object.assign(h,islandCottageDoor(islandCottageSites(islandDevelopment(h))[0]));
const contributed=contributeAtSite(h,{id:'cottage:willow',action:'contribute'},now);
assert(contributed.ok,contributed.message);
record('player delivered 20 timber to build the cottage');
for(let i=0;i<36&&!islandDevelopment(h).residents[0].present;i++)step();
assert(islandDevelopment(h).residents[0].present,'first resident must settle');
phase='waiting without assigning the first job';
for(let i=0;i<pauseMinutes*2;i++)step();
if(pauseMinutes)record('observed without assigning the first job');
Object.assign(h,{x:8,z:704});
if(process.env.SKYREACH_LOOP_AUTO_OPENING!=='1'){const assignment=assignResident(h,{id:'willow',job:'wood',founding:true},now);assert(assignment.ok,assignment.message);record('player assigned first resident to woodcutting');}else record('left first resident job automatic');
for(let i=0;i<36&&!islandDevelopment(h).kingdom.founding?.opening?.deliveryAt;i++)step();
assert(islandDevelopment(h).kingdom.founding?.opening?.deliveryAt,'first timber must be delivered');
step(10000);
const choice=islandDevelopment(h);
const acknowledged=foundingPreference(choice,'goal-trade');
assert(acknowledged.ok,acknowledged.message);
const book=readCombatLoot(h.combatLoot);book.island=choice;h.combatLoot=JSON.stringify(book);
record('player chose the trade goal after the first resident delivery');
phase='waiting without funding the Steward';
for(let i=0;i<pauseMinutes*2;i++)step();
if(pauseMinutes)record('observed before fulfilling the capital order');
if(h.wood<foundingOrder.wood)gather(foundingOrder.wood);
Object.assign(h,foundingOrder.point);
const order=fulfilFoundingOrder(h,now);
assert(order.ok,order.message);
record('player handed over 30 timber for 90 kingdom gold');
phase='hands off after the capital order';
for(let i=0;i<480&&!(sales.length>=2&&milestones.firstHousehold!==undefined);i++)step();
const followupMinutes=Number(process.env.SKYREACH_PLAYTEST_WORK_MINUTES??0);
const householdWork:unknown[]=[];
const growthLoop=process.env.SKYREACH_PLAYTEST_GROWTH==='1';
let growthBuilding:{id:string;name:string;placedAt:number;extraAtPlacement:number}|undefined;
if(followupMinutes){
 phase='watching automatic household work';
 const firstFamily=islandDevelopment(h).population.citizens?.map(c=>c.id)??[];
 assert.equal(firstFamily.length,2);
 const development=islandDevelopment(h),suggestion=stewardBuildSuggestion(h,development,now);
 assert(suggestion&&suggestion.state==='suggested','The Steward must offer one useful next building');
 const next=suggestion!.id;
 writeFileSync(output+'/work-start.json',JSON.stringify({now,h},null,2));
 assert.equal(development.stone,0,'Start with the actual empty stone stock');
 const sites=[];
 for(let x=-34;x<=38;x+=6)for(let z=670;z<=730;z+=6)
  if(!placementReason(development,next,x,z,0))sites.push({id:next,x,z,rotation:0});
 assert(sites.length,'A legal next building location must be available');
 Object.assign(h,{x:8,z:704});
 assert(planIslandBuilding(h,sites[0],now).ok);
 record('player placed the suggested '+suggestion!.name+' with zero stone and no job changes');
 writeFileSync(output+'/work-placed.json',JSON.stringify({now,h},null,2));
 for(let i=0;i<followupMinutes*2;i++){
  const before=islandDevelopment(h);
  const previous=new Map((before.population.citizens??[]).map(c=>[c.id,c]));
  step();
  const after=islandDevelopment(h);
  if(growthLoop&&!growthBuilding&&(after.lumberyardProduction?.extra??0)>0&&after.projects.some(p=>p.id===next&&projectComplete(p))){
   const recommendation=stewardBuildSuggestion(h,after,now);
   if(recommendation?.state==='suggested'){
    const locations=[];
    for(let x=-34;x<=38;x+=6)for(let z=670;z<=730;z+=6)
     if(!placementReason(after,recommendation.id,x,z,0))locations.push({id:recommendation.id,x,z,rotation:0});
    if(locations.length){
     assert(planIslandBuilding(h,locations[0],now).ok);
     growthBuilding={id:recommendation.id,name:recommendation.name,placedAt:now,extraAtPlacement:after.lumberyardProduction!.extra};
     record('player placed the next suggested '+recommendation.name+'; job assignments stayed automatic');
    }
   }
  }
  for(const c of after.population.citizens??[]){
   if(!firstFamily.includes(c.id))continue;
   assert(!c.work?.manual,'Household jobs must remain automatic');
   const old=previous.get(c.id)?.work,w=c.work;
   if(w?.task&&w.task.startedAt!==old?.task?.startedAt)
    householdWork.push({minute:minute(),name:c.name,kind:'assignment',job:w.task.job,target:w.task.target});
   if(w&&(w.completed??0)>(old?.completed??0))
    householdWork.push({minute:minute(),name:c.name,kind:'delivery',job:old?.task?.job,target:old?.task?.target,
     timber:h.wood,stone:after.stone,completed:w.completed,
     sites:[...after.projects.map(v=>({id:v.id,wood:v.wood,stone:v.stone,builtAt:v.builtAt})),...after.cottages.map(v=>({id:v.id,wood:v.wood,builtAt:v.builtAt})),...(after.population.housing?.homes??[])],
     siteMaterialsAdded:old?.task?.job==='build'?
      after.projects.filter(p=>p.id===old.task!.target).reduce((n,p)=>{
       const previous=before.projects.find(v=>v.id===p.id);
       return n+p.wood+p.stone-(previous?.wood??0)-(previous?.stone??0);
      },0):0,
     treasury:after.economy.treasury,savings:w.savings});
  }
 }
 assert(firstFamily.every(id=>islandDevelopment(h).population.citizens?.some(c=>c.id===id&&c.work?.firstAssignment)),
  'Both neighbours must receive automatic jobs');
 assert(islandDevelopment(h).projects.some(p=>p.id===next&&projectComplete(p)),
  'The suggested building must finish using real gathered resources');
 assert(householdWork.some((event:any)=>event.kind==='delivery'&&event.job==='stone'),
  'The original neighbours must deliver quarried stone');
 assert(householdWork.some((event:any)=>event.kind==='delivery'&&event.job==='build'&&event.target===next&&event.siteMaterialsAdded>0),
  'The original neighbours must deliver materials to the suggested building');
}
const final=islandDevelopment(h);
if(growthLoop){
 assert((final.lumberyardProduction?.extra??0)>0,'Completed Lumberyard must produce recorded additional timber');
 assert(growthBuilding,'The Steward must suggest a following building once the Lumberyard is productive');
 const target=growthBuilding!.id;
 const completed=final.projects.some(p=>p.id===target&&projectComplete(p))||
  target.startsWith('cottage:')&&final.cottages.some(c=>'cottage:'+c.id===target&&c.wood===20&&c.builtAt>0);
 assert(completed,'The following building must finish without manual work assignments');
 assert(!final.steward.locks.length,'No manually locked specialist jobs may remain in the growth loop');
}

const result={
 growthBuilding,lumberyardProduction:final.lumberyardProduction,manualJobChangesDuringGrowth:0,followupMinutes,householdWork,scope:'Headless rules playtest from a new character. Interactions use production rules and validated positions. No browser movement or live saves.',
 biome:final.resources?.biome,
 speciality:final.resources&&starterTradeGoods[final.resources.biome],
 pauseMinutes,minute:minute(),events,milestones,sales,samples,blockers,population:kingdomPopulation(final),
 guideAtFinish:firstKingdomStep(h,final,now),treasury:final.economy.treasury,wagesPaid:final.economy.wagesPaid,meals:final.meals,
 projects:final.projects.map(({id,builtAt,wood,stone})=>({id,builtAt,wood,stone})),
 arrivals:final.population.events,
};
if(followupMinutes)writeFileSync(output+'/work-final.json',JSON.stringify({now,h,householdWork},null,2));
writeFileSync(output+(pauseMinutes?'/paused.json':'/direct.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({...result,samples:undefined,blockers:blockers.filter((_,i)=>i<12||i>=blockers.length-6),arrivals:undefined},null,2));


export {h,now,step,record,gather};
