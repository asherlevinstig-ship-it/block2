import {foundingOrder,foundingOrderAvailable} from './kingdom-founding-income';
import {enterpriseActive} from './kingdom-enterprise-model';
import {kingdomCashPosition} from './kingdom-finance';
import {builderSites} from './resident-building';
import type {FoundingStep} from './kingdom-founding-guide';
import {islandCottageSites,islandCottageDoor,cottageBuilt,cottageUnlocked,type IslandDevelopment} from './island-development';
import {islandBuildingTypes} from './island-building-types';import {islandProjectEntrance,projectComplete} from './island-planning';
import {islandTrees,islandDeparture} from './personal-island';import {islandDeposits} from './island-deposits';import {residentPresent,kingdomQuality} from './kingdom';import {settlerJourney} from './settler-arrivals';
import {merchantVisit,surplusQuote} from './island-trade';
type Hero={x:number;z:number;wood:number;gold:number;combatLoot?:string};
export function kingdomGoalChoices(d:IslandDevelopment):NonNullable<FoundingStep['choices']>{const home=d.cottages.find((c,i)=>cottageUnlocked(d,i)&&!cottageBuilt(c)),type=islandBuildingTypes.find(t=>t.id==='airship-dock')!,dock=d.projects.find(p=>p.id===type.id);return [{id:'grow',title:'Grow the village',cost:home?(20-home.wood)+' timber for the next cottage':'Upgrade the Hall for more cottage plots',benefit:'Room for another resident. Settlers need appeal 55 and reputation 45.',disabled:!home},{id:'trade',title:'Start earning gold',cost:(foundingOrderAvailable(d)?'First: deliver 30 timber for 90 treasury gold. ':'')+(!dock||!projectComplete(dock)?Math.max(0,type.wood-(dock?.wood??0))+' timber + '+Math.max(0,type.stone-(dock?.stone??0))+' stone for a Dock. ':'Dock already built. '),benefit:'Sell surplus goods to visiting merchants. The kingdom keeps its reserves.'}];}
export function kingdomGoalStep(h:Hero,d:IslandDevelopment,now:number):FoundingStep{
 const goal=d.kingdom.founding!.goal!,board={x:8,z:704};
 const step=(id:string,title:string,detail:string,action:FoundingStep['action'],label:string,point=board,target?:string,job?:string):FoundingStep=>({id:'goal-'+goal.kind+'-'+id,title,detail,action,label,point,target,job,done:goal.done?1:0,complete:false,goal:goal.kind,progress:{label:goal.kind==='grow'?'Grow the village':'Earn gold from trade',value:goal.done?1:0,max:1}});
 const gather=(required:number,what:string)=>{const tree=islandTrees.filter((_,i)=>!d.trees[i]?.regrowAt||d.trees[i].regrowAt<=now).sort((a,b)=>Math.hypot(h.x-a.x,h.z-a.z)-Math.hypot(h.x-b.x,h.z-b.z))[0];if(!tree){const next=d.trees.map((t,i)=>({t,i})).filter(v=>v.t.regrowAt>now).sort((a,b)=>a.t.regrowAt-b.t.regrowAt)[0];return step('regrowth','Your trees are regrowing','The next tree returns in '+Math.max(1,Math.ceil(((next?.t.regrowAt??now+1000)-now)/1000))+' seconds. Your woodcutter can resume when it is ready; you can explore meanwhile.','watch','Watch regrowth',islandTrees[next?.i??0]??board);}return {...step('timber-'+what,'Gather timber for '+what,'You need '+required+' timber in your bag; you have '+h.wood+'. Your woodcutter keeps helping while you gather.','locate','Chop at the marked tree',tree??board),progress:{label:'Timber in bag',value:Math.min(h.wood,required),max:required}};};
 if(goal.done)return step('complete',goal.kind==='grow'?'Your village has grown':'Your first export sold',goal.kind==='grow'?'Another resident has arrived at the home you built. You now have more help to develop the kingdom.':'Merchants paid for your surplus goods. Keep trading or grow the village next.','goal-complete','Choose another goal');
 if(goal.kind==='grow'){
  const i=d.cottages.findIndex(c=>c.id===goal.home);if(i<0)return step('missing','Choose an available cottage','This cottage is unavailable. Choose another goal.','goal-complete','Choose another goal');const c=d.cottages[i],site=islandCottageSites(d)[i];
  if(!c.layout&&!c.wood&&!c.builtAt)return step('place','Choose your next cottage site','Place a clear blueprint. Its arrows mark the front entrance. Placing it spends no timber.','plan','Place '+site.name,board,'cottage:'+c.id);
  if(!cottageBuilt(c)){const need=20-c.wood;if(h.wood<need)return gather(need,site.name);return step('build','Build '+site.name,'Take timber to the entrance. Finish this home to make room for another resident.','construction','Build at the cottage entrance',islandCottageDoor(site),'cottage:'+c.id);}
  const q=kingdomQuality(d,now);if(!residentPresent(d,i)&&(q.appeal<55||d.kingdom.reputation<45))return step('appeal','Make your new home inviting','The cottage is finished. Arrival appeal '+q.appeal+'/55 · Reputation '+d.kingdom.reputation+'/45. Review food, happiness and surroundings to attract a settler.','needs','Review living conditions',islandCottageDoor(site));
  const journey=settlerJourney(d,i,now);return step('arrival','Welcome your next resident',journey.settled?'The arrival will be confirmed by the kingdom.':'Watch the mooring. Your home is ready; the next arrival review is in '+Math.max(0,Math.ceil((d.kingdom.nextArrivalAt-now)/1000))+' seconds.','watch','Watch for the arrival',islandDeparture);
 }
 if(foundingOrderAvailable(d)){if(h.wood<foundingOrder.wood)return gather(foundingOrder.wood,'the capital order');return step('capital-order','Earn '+foundingOrder.gold+' gold for your kingdom','The capital pays 90 gold for 30 timber, once. Deliver at your free public mooring; payment goes into the kingdom treasury so your Steward can employ residents. No cargo Dock is needed for this first order.','founder-sale','Deliver 30 timber · Earn 90 treasury gold',foundingOrder.point);}
 const type=islandBuildingTypes.find(t=>t.id==='airship-dock')!,dock=d.projects.find(p=>p.id===type.id);
 const status=(id:string,title:string,detail:string):FoundingStep=>({...step(id,title,detail,'watch',''),point:undefined});
 const automated=d.steward.enabled&&d.steward.initializedAt>0&&d.steward.enterprise?.startedAt!==undefined&&d.steward.enterprise.startedAt<=now;
 if(d.kingdom.founding?.capitalOrderAt&&!d.steward.enabled&&(!dock||!projectComplete(dock)))return step('resume-steward','Your Steward is paused','Enable the Steward to plan construction and staff the work.','steward','Open Steward');
 if(automated&&(!dock||!projectComplete(dock))){
  if(!d.residents.some((worker,index)=>residentPresent(d,index)))return status('settlers','Waiting for a resident','A resident needs to settle before the Steward can start the next project.');
  const workers=d.residents.filter((worker,index)=>residentPresent(d,index)&&worker.job!=='guard');
  if(!workers.some(worker=>!d.steward.locks.includes(worker.id))&&(!dock||!d.population.workforce?.enabled))return step('unlock-workers','The Steward needs a worker','Free a resident from a locked job so the Steward can assign this work.','steward','Open Steward');
  const cash=kingdomCashPosition(d);
  if(!dock&&d.steward.essentialPlans?.includes('airship-dock'))return step('replace-dock','Choose a new Dock site','The previous Dock plan was removed. Place a replacement when you are ready.','plan','Place Dock blueprint',board,type.id);
  const queued=builderSites(d)[0];
  const needsPlanFunds=!dock&&!queued&&(cash.arrears>0||cash.available<Math.max(24,cash.payroll*2+12));
  if(needsPlanFunds||cash.available<6)return step('fund-workers','The Steward needs work funds','Add treasury gold for wages and construction. The gold reserve stays protected.','treasury','Open treasury');
  if(!dock){
   if(queued)return status('queued-dock','Steward is preparing the Dock','Current project: '+queued.name+'. The Steward will plan the Dock after this work.');
   return status('prepare-dock','Steward is planning the Dock','The Steward will choose a site and assign residents to supply it.');
  }
  const detail=dock.stone<type.stone&&d.resources&&!d.survey.found.includes('quarry')
   ?'A worker can inspect the outcrop and gather stone for the Dock.'
   :d.steward.status.startsWith('Waiting for a rested')?'Waiting for a resident to be ready for the next job.':'Residents gather supplies and build when ready.';
  return status('steward-dock','Steward is building your Dock',dock.wood+'/'+type.wood+' timber · '+dock.stone+'/'+type.stone+' stone. '+detail);
 }
 if(!dock)return step('plan','Place your Airship Dock','A cargo Dock costs '+type.wood+' timber and '+type.stone+' stone. Your free passenger mooring stays available.','plan','Place Dock blueprint',board,type.id);
 const door=islandProjectEntrance(dock);
 if(!projectComplete(dock)){const need=Math.max(0,type.wood-dock.wood);if(h.wood<need)return gather(need,'the Dock');const stone=Math.max(0,type.stone-dock.stone);if(d.stone<stone){const quarry=islandDeposits(d.resources).find(p=>p.id==='quarry');if(quarry&&!d.survey.found.includes('quarry'))return step('survey','Discover a stone supply','Inspect the marked outcrop so a resident can gather stone for the Dock.','locate','Inspect the marked outcrop',quarry);const worker=d.residents.find((w,i)=>residentPresent(d,i));if(worker&&worker.job!=='stone')return step('miner','Let a resident gather stone','Assign Mining while you keep gathering timber. This job can be changed again later.','first-job','Assign a miner',board,worker.id,'stone');return {...step('stone','Stone for your Dock','Your miner gathers automatically. The Dock needs '+stone+' stone; you have '+d.stone+'.','jobs','Review the miner',board,worker?.id,'stone'),progress:{label:'Stone in storage',value:d.stone,max:stone}};}return step('build','Finish your cargo Dock','Contribute the timber and stone at the marked entrance. Merchant trading begins when construction is finished.','construction','Build at the Dock',door,type.id);}
 const visit=merchantVisit(d,now)!;
 const autoSell=d.trade.auto||enterpriseActive(d);
 const quote=surplusQuote(h,d,autoSell,now,autoSell);
 if(!quote.gold)return status('surplus','Waiting for goods to sell','Merchants buy goods above your kingdom reserves. The next shipment can use timber, vegetables or other surplus goods.');
 if(autoSell)return status('auto-sale','Surplus ready to export','The next merchant can buy surplus worth '+quote.gold+' gold. Your reserves stay protected.');
 return step('sell',visit.available?'Sell your surplus goods':'A merchant is on the way','Surplus worth '+quote.gold+' gold is ready. Your reserves stay protected.','trade','Open merchant trading',door);
}
