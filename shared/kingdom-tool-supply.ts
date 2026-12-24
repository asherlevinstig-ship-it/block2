import {equipExpeditionTools} from './kit-impact';
import {toolStockBatch,consumeToolStock} from './tool-stock-model';
import type {MakerMark} from './resident-craft-model';
import type {IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {foreignShoppingAway} from './resident-travel-shopping-model';
/** Opt-in equipment demand ends when current gathering workers own tools. */
export function gatheringToolRecipients(d:IslandDevelopment,at:number){return d.residents.map((w,i)=>({w,i})).filter(({w,i})=>residentPresent(d,i)&&['wood','stone','build','farmer','gardener'].includes(w.job)&&w.goods.blacksmith<(d.steward.contracts?.toolTier==='tempered'?3:1)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<60000)&&!foreignShoppingAway(w,at));}
export function equipGatheringTools(d:IslandDevelopment,at:number){const local=equipExpeditionTools(d,at);if(!d.steward.enabled||!d.steward.contracts?.tools)return local;let count=local;for(const {w}of gatheringToolRecipients(d,at)){const good=d.steward.contracts.toolTier==='tempered'?'temperedKits':'travelTools',batch=toolStockBatch(d,good,1);if(!batch.quantity)break;consumeToolStock(d,good,1);if(good==='temperedKits'){d.industry.temperedKits--;w.goods.blacksmith=3;}else{d.travelTools--;w.goods.blacksmith=1;}if(batch.maker)w.equipmentMaker=batch.maker;else delete w.equipmentMaker;if(batch.supplier)w.equipmentOrigin={supplier:batch.supplier,at};else delete w.equipmentOrigin;count++;}return count;}
