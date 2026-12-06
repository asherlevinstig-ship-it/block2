import type {MakerMark} from './resident-craft-model';
import type {IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {foreignShoppingAway} from './resident-travel-shopping-model';
/** Opt-in equipment demand ends when current gathering workers own tools. */
export function gatheringToolRecipients(d:IslandDevelopment,at:number){return d.residents.map((w,i)=>({w,i})).filter(({w,i})=>residentPresent(d,i)&&['wood','stone','build','farmer','gardener'].includes(w.job)&&w.goods.blacksmith<(d.steward.contracts?.toolTier==='tempered'?3:1)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<60000)&&!foreignShoppingAway(w,at));}
export function equipGatheringTools(d:IslandDevelopment,at:number,provenance?:{maker:MakerMark;quantity:number}){if(!d.steward.enabled||!d.steward.contracts?.tools)return 0;let count=0;for(const {w}of gatheringToolRecipients(d,at)){if(d.steward.contracts.toolTier==='tempered'){if(d.industry.temperedKits<=0)break;d.industry.temperedKits--;w.goods.blacksmith=3;}else{if(d.travelTools<=0)break;d.travelTools--;w.goods.blacksmith=1;}if(provenance&&count<provenance.quantity&&provenance.maker.good===(d.steward.contracts.toolTier==='tempered'?'temperedKits':'travelTools'))w.equipmentMaker=provenance.maker;else delete w.equipmentMaker;count++;}return count;}
