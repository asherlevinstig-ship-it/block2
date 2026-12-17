import type {IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {islandCottages} from './island-development';
import {residentName} from './resident-migration-model';
import {localSpecialistJob} from './kingdom-specialities';
import {enterpriseRecipe,enterpriseCraftStatus} from './kingdom-enterprise';
import {toolGoods,toolStockCount} from './tool-stock-model';
import {makerText} from './resident-craft-model';
export function toolChainView(d:IslandDevelopment,at:number){
 const history=d.steward.contracts?.history.filter(t=>t.at<=at)??[],ore=[...history].reverse().find(h=>h.good==='ironOre'),cargo=d.steward.contracts?.cargo,oreComing=cargo?.good==='ironOre',toolComing=cargo&&toolGoods.includes(cargo.good as any),recipe=enterpriseRecipe(d),smith=recipe&&toolGoods.includes(recipe.id as any),latestTool=[...history].reverse().find(h=>toolGoods.includes(h.good as any)),stored=toolGoods.reduce((n,g)=>n+toolStockCount(d,g),0),listed=d.market.listings.filter(l=>toolGoods.includes(l.good as any)).reduce((n,l)=>n+l.quantity,0),maker=d.market.listings.find(l=>toolGoods.includes(l.good as any)&&l.maker)?.maker??d.toolStock?.find(l=>l.maker)?.maker;
 const workers=d.residents.flatMap((w,i)=>residentPresent(d,i)&&['wood','stone','build','farmer','gardener'].includes(w.job)?[{id:w.id,name:residentName(d,i,islandCottages[i].resident),job:w.job,equipped:w.goods.blacksmith>0,bonus:w.goods.blacksmith*5,maker:w.equipmentMaker?makerText(w.equipmentMaker):'',supplier:w.equipmentOrigin?.supplier??''}]:[]),equipped=workers.filter(w=>w.equipped).length;
 return {steps:[{id:'iron',title:'Iron',icon:'ironOre',value:d.survey.iron+' stored',state:oreComing?'shipping':d.survey.iron>=3?'ready':'waiting',detail:oreComing?'Airship carrying '+cargo.quantity+' from '+cargo.supplierName:ore?'Last delivery: '+ore.quantity+' from '+ore.supplierName:localSpecialistJob(d.resources,'ironOre')?'Local deposit · Inspect it and assign miners':'Import from an ore-rich kingdom'},
 {id:'tools',title:'Tools',icon:'travelTools',value:stored+' stored · '+listed+' listed',state:toolComing?'shipping':stored||listed?'ready':'waiting',detail:toolComing?'Airship from '+cargo.supplierName:smith?(enterpriseCraftStatus(d,'smith')??recipe.name):latestTool?'Last delivery from '+latestTool.supplierName:d.steward.contracts?.tools?'Steward seeks tools within your import budget':'Enable tool supply in your Steward settings'},
 {id:'workers',title:'Faster gathering',icon:'workers',value:equipped+'/'+workers.length+' workers equipped',state:equipped?'ready':'waiting',detail:equipped?'Kits add +5%, +10% or +15% work speed':d.steward.contracts?.tools?'Kits equip gathering workers when they arrive':'Equip workers to benefit from the chain'}],workers,maker:maker?makerText(maker):'',enabled:!!d.steward.enabled&&!!d.steward.contracts?.enabled&&!!d.steward.contracts?.tools};
}
