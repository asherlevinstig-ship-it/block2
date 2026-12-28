import type {IslandDevelopment} from './island-development';
import {kingdomCashPosition} from './kingdom-finance';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {residentPresent} from './kingdom';
import {hasIslandBuilding} from './island-planning';
import {kingdomFocusCards} from './kingdom-focus-model';
import {quarryThreatBlocked} from './resource-threat-model';
import {quarryDefenceActive} from './quarry-defence-model';
export type GuildKingdomPurpose='growth'|'commerce'|'security';
/** Values choose the priority; completed workplaces and actual workers establish the need. */
export function guildKingdomNeed(d:IslandDevelopment,at:number){
 const cards=[...new Set(d.steward.cards?.filter(Boolean)??[])],weights:Record<string,{purpose:GuildKingdomPurpose;weight:number}>={
  'earn-your-place':{purpose:'growth',weight:12},'everyone-has-a-home':{purpose:'growth',weight:10},
  'trade-builds-bridges':{purpose:'commerce',weight:12},'fortune-favours-bold':{purpose:'commerce',weight:10},
  'strength-protects':{purpose:'security',weight:14}
 },ranked=cards.filter(id=>weights[id!]).map((id,index)=>({id:id!,index,...weights[id!]})).sort((a,b)=>b.weight-a.weight||a.index-b.index),chosen=ranked[0],purpose=chosen?.purpose;
 const workers=d.residents.filter((w,i)=>residentPresent(d,i)&&(['wood','stone','build'].includes(w.job)||d.adventurersGuild?.ironreach?.target===w.id||!!d.adventurersGuild?.ironreach?.recipients?.includes(w.id))&&w.tools<3),ore=Math.max(0,workers.length*6-d.survey.iron),e=d.adventurersGuild?.ironreach;
 const label=chosen?kingdomFocusCards.find(c=>c.id===chosen.id)!.name:'Kingdom values',unsafe=quarryThreatBlocked(d,at)||!!quarryDefenceActive(d,at)||!!d.raid&&d.raid.phase!=='finished';
 const block=!d.steward.enabled?'Resume the Steward before commissioning equipment expeditions.':!chosen?'Choose kingdom cards to guide useful expeditions.':unsafe?'Defend the kingdom first. The Guild is keeping adventurers near the threatened workers.':purpose==='security'?'Security cards favour local defence and training before overseas resource trips.':!hasIslandBuilding(d,'blacksmith')?'Complete a Blacksmith before bringing ore home for worker tools.':!workers.length?'Gathering workers already have iron tools.':e?.cargo?'Your iron cargo is still travelling. Bring it home before another expedition.':(e?.reserved??0)>=6?'The Blacksmith has an iron allocation. Finish those worker tools before another ore trip.':!ore?'Enough iron is already home for these worker tools.':at<(e?.nextAt??0)?'The Ironreach seam is recovering. The Guild will check again.':'';
 return {purpose,label,workers:workers.map(w=>w.id),ore,blocked:!!block,block,stage:e?.discoveredAt?'recover' as const:'survey' as const,reason:label+': '+(purpose==='commerce'?'Improve gathering for workshops and trade. ':'Improve gathering for kingdom construction. ')+workers.length+' workers need iron tools; '+ore+' more ore is needed.'};
}
/** A resource trip keeps a full household meal and two payrolls after dispatch costs. */
export function guildNeedSupplyBlock(d:IslandDevelopment,crew:number){const cash=kingdomCashPosition(d),gold=5*crew,meals=2*crew;if(cash.available-gold<Math.max(24,cash.payroll*2))return 'Protecting kingdom wages and the treasury buffer before the iron expedition.';if(d.meals<meals+Math.max(2,kingdomFoodPlan(d).demand))return 'Restore the home meal reserve before packing the iron expedition.';return '';}
export function guildKingdomNeedText(d:IslandDevelopment,at:number){const n=guildKingdomNeed(d,at),m=d.adventurersGuild?.mission,e=d.adventurersGuild?.ironreach;if(m?.purpose==='gathering-tools')return m.kind==='explore'?'Scouts are charting Ironreach for worker equipment.':m.phase==='return'?'Adventurers are bringing iron home for gathering workers.':'Adventurers are recovering iron for gathering workers.';if(e?.tools&&!n.workers.length)return e.tools+' workers equipped from '+e.delivered+' ore brought home.';return n.block||n.reason;}
