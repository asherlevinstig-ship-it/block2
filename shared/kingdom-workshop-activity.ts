import type {IslandDevelopment} from './island-development';

import {enterpriseActive} from './kingdom-enterprise-model';

import {enterpriseWorkCycles,enterpriseOutput,enterpriseStockTarget,enterpriseRecipe,enterpriseCraftStatus,enterpriseLocalReserve} from './kingdom-enterprise';

import {islandProjectEntrance,projectComplete} from './island-planning';

import {specialistStock,type SpecialistGood} from './island-industry-model';

import {marketGoods} from './kingdom-market';

import {residentPresent} from './kingdom';



/** Presentation reads only authoritative stock and successful work timestamps. */

export function kingdomWorkshopActivity(d:IslandDevelopment,at:number){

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

