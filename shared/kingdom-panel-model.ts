import {islandDevelopment,hallBuilt,type ResidentJob} from './island-development';
import {kingdomNeeds} from './kingdom-needs';
import {kingdomProsperity} from './kingdom-prosperity';
import {kingdomCitizenRegister} from './citizen-register';
import {islandBuildingTypes} from './island-building-types';
import {hasIslandBuilding} from './island-planning';
import {visitorDemand} from './capital-visitors';
import {availableShelfStock} from './retail-stock-model';
import {kingdomSafety,kingdomVisitorAppeal} from './kingdom-standing';
import {kingdomQuality} from './kingdom';
export type KingdomPage='home'|'people'|'food'|'visitors'|'reputation';
export type KingdomTask={label:string;action:'construction'|'jobs'|'shops'|'treasury'|'defences'|'automation';target?:string;resident?:string;job?:ResidentJob;build?:boolean;local?:boolean;cost?:string};
export function kingdomPanelModel(owner:{wood:number;combatLoot?:string},now=Date.now()){
 const d=islandDevelopment(owner),needs=kingdomNeeds(owner,now),scores=kingdomProsperity(owner,now),roster=kingdomCitizenRegister(d,now),hall=hallBuilt(d),dock=hasIslandBuilding(d,'airship-dock'),retail=kingdomVisitorAppeal(d,kingdomQuality(d,now).appeal,now);
 function build(target:string):KingdomTask{
  if(!hall)return {label:'Find Town Hall site',action:'construction',target:'hall',build:true,cost:'Town Hall · 30 timber'};
  const type=islandBuildingTypes.find(t=>t.id===target),site=d.projects.find(p=>p.id===target);
  return {label:(site&&!site.builtAt?'Finish ':'Build ')+(type?.name??'a home'),action:'construction',target,build:true,cost:type?Math.max(0,type.wood-(site?.wood??0))+' timber · '+Math.max(0,type.stone-(site?.stone??0))+' stone':undefined};
 }
 const noPeople=scores.population===0&&roster.length===0,food=needs.food;
 const foodWorker=needs.issues.find(i=>i.id==='needs-food-worker'),idleWorker=roster.find(p=>p.workSlot&&d.residents.find(w=>w.id===p.workSlot)?.job==='rest')?.workSlot;
 const foodTask:KingdomTask=!hall?build('kitchen'):!food.kitchen?build('kitchen'):!food.cook?{label:'Assign a Cook',action:'jobs',resident:foodWorker?.resident??idleWorker,job:'cook',build:true,local:true}:!food.farmer&&d.vegetables+d.survey.grain<2&&foodWorker?.action==='construction'?build('vegetable-patch'):!food.farmer&&d.vegetables+d.survey.grain<2?{label:'Assign a Farmer',action:'jobs',resident:foodWorker?.resident??idleWorker,job:'farmer',build:true,local:true}: {label:'Review food workers',action:'jobs',build:true,local:true};
 const foodStatus=!food.kitchen?(noPeople?'No shared meals needed yet':'Basic provisions · Kitchen needed to grow'):!food.demand?'No residents need meals yet':food.meals<food.demand?'Not enough for the next meal break':food.balanced?'Food supply is keeping up':'Pantry stocked · Production needs help';
 const stages=[{id:'grow',icon:'🌱',name:'Grow',value:d.vegetables+d.survey.grain+' crops',okay:!!food.farmer||d.vegetables+d.survey.grain>=2,detail:food.farmer??'Farmer needed'}, {id:'cook',icon:'🍲',name:'Cook',value:food.kitchen?'Kitchen built':'No Kitchen',okay:food.kitchen&&!!food.cook,detail:food.cook??'Cook needed'}, {id:'store',icon:'📦',name:'Store',value:food.meals+' meals',okay:food.meals>=Math.max(1,food.demand),detail:food.demand?food.cover+' breaks covered':'No meal demand'}, {id:'eat',icon:'🙂',name:'Eat',value:food.demand?food.demand+' meals / break':'No demand',okay:!food.demand||food.meals>=food.demand,detail:noPeople?'Waiting for residents':'Residents eat automatically'}];
 const growBlocked=stages.find(s=>!s.okay),foodBlock=!hall?'Complete your Town Hall first':!food.kitchen?'Build a Kitchen':growBlocked?growBlocked.name==='Grow'?'Ingredients need a Farmer':growBlocked.name==='Cook'?'The Kitchen needs a Cook':'Stock the pantry':'Food chain ready';
 const shopping=visitorDemand(d,now),stocked=shopping.shops.some(g=>availableShelfStock(d,g.id,now)>0),safe=kingdomSafety(d,now)>=55;
 const visitorTask:KingdomTask=!dock?build('airship-dock'):!shopping.shops.length?build('blacksmith'):!safe?{label:'Review defences',action:'defences',local:true}:{label:retail.stocked<retail.shops?'Stock shop shelves':'Manage shops',action:'shops',local:true};
 const readiness=[{label:'Airship Dock',okay:dock},{label:'Shops open',okay:shopping.shops.length>0},{label:'Goods on shelves',okay:stocked},{label:'Safe arrival route',okay:safe},{label:'Visitor appeal 40+',okay:shopping.appeal>=40},{label:'Reputation 35+',okay:scores.reputation>=35}];
 const active=d.visitors.active.filter(v=>now>=v.arrivalAt&&now<v.endAt),next=dock&&scores.visitors.size>0&&d.visitors.nextWaveAt>now?Math.ceil((d.visitors.nextWaveAt-now)/60000):undefined;
 const relevantHurts=scores.hurting.filter(c=>!noPeople||!['food','wages'].includes(c.id)),cause=relevantHurts[0],taskByCause:KingdomTask|undefined=!hall?build('kitchen'):cause?cause.id==='food'?foodTask:cause.action==='construction'?(cause.id==='arrival'?build('airship-dock'):{label:'Place a public bench',action:'construction',target:'decor:bench',build:true}):{label:cause.id==='food'?'Improve food supply':cause.id==='wages'?'Fund resident wages':cause.action==='shops'?'Review shop shelves':cause.action==='defences'?'Review defences':'Review jobs',action:cause.action,local:true,build:cause.action==='jobs'}:undefined;
 const events=[...d.visitors.receipts.filter(e=>e.at<=now&&e.at>now-1800000).slice(-3).reverse().map(e=>({label:e.outcome==='bought'?e.name+' bought goods':e.name+' left without buying',good:e.outcome==='bought'}))];
 return {d,needs,scores,roster,noPeople,hall,dock,retail,
  people:{status:noPeople?'Welcome your first neighbours':scores.atRisk?scores.atRisk+' residents need care':roster.length+' people live here',mood:noPeople?'—':scores.happiness+'%',requirements:[{label:'Town Hall complete',okay:hall},{label:'Vacant finished home',okay:needs.housing.vacancies>0},{label:'Island appeal 55+',okay:scores.settlerAppeal>=55},{label:'Reputation 45+',okay:scores.reputation>=45}],task:!hall?build('kitchen'):needs.housing.vacancies===0?{label:'Build a home',action:'construction' as const,build:true}:undefined},
  food:{status:foodStatus,block:foodBlock,stages,task:foodTask},
  visitors:{status:!dock?'Shopping route is closed':scores.visitors.reason||'Ready for shoppers',active:active.length,next:next===undefined?'Not scheduled':next+' min',readiness,task:visitorTask},
  reputation:{status:scores.trend==='falling'?'Reputation is falling':scores.trend==='rising'?'Reputation is growing':'Reputation is steady',cause:!hall?'Complete your Town Hall':cause?.label??'Your kingdom’s foundations are healthy',drivers:{positive:scores.helping.slice(0,2),negative:relevantHurts.slice(0,2)},events,task:taskByCause,nextReward:scores.merchant.next?'+ '+(scores.merchant.next===60?5:10)+'% sale prices at '+scores.merchant.next+' reputation':'Top sale bonus unlocked'}
 };
}
