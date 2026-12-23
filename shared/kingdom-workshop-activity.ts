import {residentOnDuty} from './resident-schedules';
import {ironExpeditionView,ironExpeditionBlock} from './iron-expedition';
import type {IslandDevelopment} from './island-development';

import {enterpriseActive} from './kingdom-enterprise-model';

import {enterpriseWorkCycles,enterpriseOutput,enterpriseStockTarget,enterpriseRecipe,enterpriseCraftStatus,enterpriseLocalReserve} from './kingdom-enterprise';

import {islandProjectEntrance,projectComplete} from './island-planning';

import {specialistStock,type SpecialistGood} from './island-industry-model';

import {marketGoods} from './kingdom-market';

import {residentPresent} from './kingdom';



/** Presentation reads only authoritative stock and successful work timestamps. */

export function kingdomWorkshopActivity(d:IslandDevelopment,at:number){

 const iron=d.steward.ironExpedition,forge=d.projects.find(p=>p.id==='blacksmith'&&projectComplete(p));
 if(iron?.returnedAt&&forge&&(iron.kits<3||at-iron.lastCraftAt<12000)){
 const workers=d.residents.map((w,i)=>({w,i})).filter(({w,i})=>residentPresent(d,i)&&w.job==='smith'),offDuty=workers.length>0&&workers.every(({i})=>!residentOnDuty(d,i,at)),staffed=workers.some(({w})=>w.hunger>35&&w.rest>20),block=ironExpeditionBlock(d);
 const phase=iron.kits===3||iron.lastCraftAt>0&&at>=iron.lastCraftAt&&at-iron.lastCraftAt<12000?'complete':block||d.smithOrder?'waiting':offDuty?'paused':!staffed?'unstaffed':iron.work>0&&at-iron.lastWorkAt<30000?'working':'ready';
 return {id:'blacksmith',name:'Blacksmith',product:'Ironwood Gathering Kit',point:islandProjectEntrance(forge),rotation:forge.rotation,phase,reason:ironExpeditionView(d,at).text,materials:[{good:'ironOre',name:'Expedition iron (reserved)',quantity:9-iron.kits*3,needed:0},{good:'heartwood',name:'Heartwood',quantity:d.industry.heartwood,needed:Math.max(0,2-d.industry.heartwood)}],stock:d.travelTools,listed:0,progress:iron.work,lastCraftAt:iron.lastCraftAt};
 }
 const r=enterpriseRecipe(d),e=d.steward.enterprise;if(!r||!e||at<e.startedAt)return;

 const site=d.projects.find(p=>p.id===r.building&&projectComplete(p));if(!site)return;

 const role=r.building==='lumberyard'?'carpenter':r.building==='blacksmith'?'smith':r.building==='tailor'?'tailor':'alchemist';

 const staff=d.residents.some((w,i)=>residentPresent(d,i)&&w.job===role&&w.hunger>35&&w.rest>20);

 const materials=Object.keys(r.cost).map(g=>({good:g,name:marketGoods.find(v=>v.id===g)!.name,quantity:specialistStock(d,g as SpecialistGood),needed:Math.max(0,enterpriseLocalReserve(d,g)+((r.cost as Record<string,number>)[g]??0)-specialistStock(d,g as SpecialistGood))}));

 const stock=enterpriseOutput(d),status=enterpriseCraftStatus(d,role),blocked=status?.startsWith('Waiting')?status:undefined;

 const recent=(t:number|undefined,ms:number)=>!!t&&t<=at&&at-t<ms&&e.recipe===r.id;

 const phase=!enterpriseActive(d)?'paused':recent(e.lastCraftAt,12000)?'complete':stock>=enterpriseStockTarget(d)?'stocked':blocked?'waiting':!staff?'unstaffed':e.work>0&&recent(e.lastWorkAt,30000)?'working':'ready';

 const reason=phase==='paused'?'Steward export production is paused.':phase==='unstaffed'?'Waiting for an available '+role+'.':phase==='complete'?r.name+' completed. Local reserves retained.':phase==='stocked'?'Finished export stock is ready for buyers.':blocked?(blocked+' '+materials.filter(m=>m.needed>0).map(m=>'Needs '+m.needed+' more '+m.name).join(' · ')): (phase==='working'?'Crafting '+r.name+' · '+e.work+'/'+enterpriseWorkCycles(d)+' work cycles':'Materials ready for the next '+r.name+'.');

 const listed=d.market.listings.filter(l=>l.good===r.id).reduce((n,l)=>n+l.quantity,0);

 return {id:r.building,name:r.workshop,product:r.name,point:islandProjectEntrance(site),rotation:site.rotation,phase,reason,materials,stock,listed,progress:e.recipe===r.id?e.work:0,lastCraftAt:e.lastCraftAt??0};

}

