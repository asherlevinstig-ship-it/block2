import type {IslandDevelopment} from './island-development';
import {islandBuildingTypes,projectComplete} from './island-planning';
import {builderSites} from './resident-building';
import {directionBuildings,directionFromCards,kingdomDirections} from './kingdom-direction';
import {philosophyBuildingWeights} from './philosophy-development-model';
import {kingdomFocusCards,type KingdomFocusId} from './kingdom-focus-model';
import {quarryGrowthPriority,quarryProjectStamp} from './quarry-growth-model';
import {townUpgradeComplete,townUpgradeRecipe} from './town-upgrades-model';

function project(d:IslandDevelopment,key:string){
 if(key.startsWith('town:')){const u=d.townUpgrades?.find(u=>'town:'+u.target===key),r=u&&townUpgradeRecipe(u.kind);return u&&r?{name:r.name,completedAt:townUpgradeComplete(d,u.target)?u.completedAt:0}:undefined;}
 if(key.startsWith('home:')){const h=d.population.housing?.homes.find(h=>h.id===key);return h?{name:'Neighbourhood Cottage',completedAt:h.builtAt}:undefined;}
 const p=d.projects.find(p=>p.id===key),t=islandBuildingTypes.find(t=>t.id===key);return p&&t?{name:t.name,completedAt:projectComplete(p)?p.builtAt:0}:undefined;
}
/** Follow an existing card-led construction project. Never commission, spend, assign or finish work here. */
export function advanceQuarryGrowth(d:IslandDevelopment,at:number){
 const g=d.steward.frontierResource?.growth;if(!g||at<g.wonAt)return false;const before=JSON.stringify(g),t=g.target;
 if(t){const p=project(d,t.key);if(quarryProjectStamp(d,t.key)===t.stamp&&p?.completedAt&&p.completedAt>=g.wonAt&&p.completedAt<=at){if(t.stone)t.completedAt=p.completedAt;else delete g.target;}else if(!p||quarryProjectStamp(d,t.key)!==t.stamp||!d.steward.cards?.includes(t.card)&&!t.completedAt)delete g.target;}
 if(!g.target&&d.steward.enabled){
  const cards=(d.steward.cards??[]).filter((c):c is KingdomFocusId=>!!c),direction=directionFromCards(d.steward.cards),dir=kingdomDirections.find(v=>v.id===direction),plans=d.steward.philosophyDevelopment?.plans??[];
  const candidates=builderSites(d).filter(s=>s.needStone>0&&!!quarryProjectStamp(d,s.key)).flatMap(s=>{
   const base=s.key.replace(/^town:/,''),plan=plans.find(p=>p.id===base&&cards.includes(p.card)),direct=d.steward.directionProject?.target===s.key&&dir?.policies.some(c=>cards.includes(c as KingdomFocusId)),card=plan?.card??cards.find(c=>!!(philosophyBuildingWeights[c] as Record<string,number>|undefined)?.[base]||direction==='industry'&&c==='earn-your-place'&&['mill','bakery','stoneworks'].includes(base)||direction==='trade'&&c==='trade-builds-bridges'&&['mill','bakery'].includes(base)||direction==='village'&&(dir?.policies as readonly string[]|undefined)?.includes(c)&&s.key.startsWith('home:')||direct&&(dir?.policies as readonly string[]|undefined)?.includes(c)||directionBuildings(direction,d.resources).includes(base)&&(dir?.policies as readonly string[]|undefined)?.includes(c));
   return card?[{s,card,rank:plan?0:direct?1:2}]:[];
  }).sort((a,b)=>a.rank-b.rank);
  const next=candidates[0];if(next)g.target={key:next.s.key,stamp:quarryProjectStamp(d,next.s.key),card:next.card,stone:0,completedAt:0};
 }
 return before!==JSON.stringify(g);
}
export function quarryGrowthView(d:IslandDevelopment){
 const g=d.steward.frontierResource?.growth;if(!g)return;const t=g.target,p=t&&quarryProjectStamp(d,t.key)===t.stamp?project(d,t.key):undefined,complete=!!(t?.stone&&p?.completedAt&&p.completedAt>=g.wonAt),site=t&&builderSites(d).find(s=>s.key===quarryGrowthPriority(d)),card=t&&kingdomFocusCards.find(c=>c.id===t.card)?.name;
 const o=d.steward.miningOutpost,u=t?.key.startsWith('town:')?d.townUpgrades?.find(u=>'town:'+u.target===t.key):undefined,r=u&&townUpgradeRecipe(u.kind);const progress=complete?1:site?u&&r?.work ? .85*(site.wood+site.stone)/(site.needWood+site.needStone)+.15*u.work/r.work:(site.wood+site.stone)/(site.needWood+site.needStone):0;
 const detail=complete?'Brightstone supplied '+t!.stone+' stone → '+p!.name+' '+(t!.key.startsWith('town:')?'upgraded':'built')+'.':!d.steward.enabled?'Steward paused · Existing cargo can still arrive.':o?.battleShelter?'Miners sheltered during the quarry battle.':o?.threatAt?'Clear the raiders so your miners can work.':!o?.enabled?'Mining paused · Resume your outpost.':!g.delivered?'Your miners are preparing the first post-victory delivery.':site?'Builders using Brightstone for '+site.name+'.':t&&!p?'Project changed · Choosing the next card-led building.':'Stone is home · Waiting for a card-led building project.';
 return {battle:g.battle,delivered:g.delivered,used:g.used,stone:t?.stone??0,complete,at:complete?p!.completedAt:g.deliveredAt,title:complete?'Victory helped us grow':'Brightstone → Kingdom',detail,card,target:p?.name,key:t?.key,progress,status:complete?'':o?.status??'',priority:quarryGrowthPriority(d)};
}
