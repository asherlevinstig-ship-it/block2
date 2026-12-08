import {businessProsperity} from './business-trading-model';
/** Lightweight shared rules: no world/profile imports, usable on the chronological server clock. */
import type {IslandDevelopment} from './island-development';
import {siegePhase} from './kingdom-siege-model';
import {shieldTiers} from './kingdom-shields-model';
import {islandBuildingTypes} from './island-building-types';
const clamp=(n:number)=>Math.max(0,Math.min(100,Math.round(n)));
export function kingdomSafety(d:IslandDevelopment,at=Date.now()){
 const s=d.sieges.incoming,phase=s&&at>=s.declaredAt?siegePhase(s,at):'none',danger=phase==='warning'?15:phase==='active'?35:phase==='capture'?40:phase==='occupied'?25:0;
 const disabled=d.shields.pillars.filter(p=>(p.damage??0)>=shieldTiers[p.tier-1].strength).length;
 return clamp(100-danger-Math.min(20,disabled*15));
}
export function visitorExperience(d:IslandDevelopment,at=Date.now()){
 const reviews=d.visitors.receipts.filter(v=>v.at<=at&&v.at>=at-1800000&&v.outcome!=='full'),satisfied=reviews.filter(v=>v.outcome==='bought').length;
 return {count:reviews.length,satisfied,failed:reviews.length-satisfied,score:reviews.length?clamp(satisfied/reviews.length*100):undefined};
}
export function reputationOutlook(d:IslandDevelopment,q:{appeal:number;happiness:number;safety:number},at=Date.now()){
 const experience=visitorExperience(d,at),people=d.residents.filter((w,i)=>w.present&&d.cottages[i].builtAt>0&&d.cottages[i].wood>=20).length,households=Math.min(d.population.households,people),general=d.population.citizens?d.population.citizens.filter(c=>d.residents.some((w,i)=>w.id===c.home&&w.present&&d.cottages[i].builtAt>0&&d.cottages[i].wood>=20)).length:households*2,happiness=people?Math.round((q.happiness*people+d.population.happiness*general)/(people+general)):q.happiness;
 const target=clamp(q.appeal*.5+happiness*.35+(experience.score??q.appeal)*.15-Math.max(0,100-q.safety)*.2),difference=target-d.kingdom.reputation;
 return {target,happiness,experience,trend:difference>0?'rising' as const:difference<0?'falling' as const:'steady' as const};
}
export const merchantStanding=(d:IslandDevelopment)=>d.kingdom.reputation>=80?{name:'Renowned',bonus:10,next:undefined as number|undefined}:d.kingdom.reputation>=60?{name:'Trusted',bonus:5,next:80 as number|undefined}:{name:'Local',bonus:0,next:60 as number|undefined};
const retail=[{id:'blacksmith',price:14},{id:'tailor',price:18},{id:'potions',price:12},{id:'kitchen',price:5}] as const;
export function kingdomVisitorAppeal(d:IslandDevelopment,base:number,at=Date.now()){
 const shops=retail.filter(g=>{const t=islandBuildingTypes.find(t=>t.id===g.id)!;return d.projects.some(p=>p.id===g.id&&p.builtAt>0&&p.builtAt<=at&&p.wood>=t.wood&&p.stone>=t.stone);}),stocked=shops.filter(g=>d.visitors.shelves[g.id].stock>0&&d.visitors.shelves[g.id].stockedAt<=at).length,fair=shops.filter(g=>d.visitors.shelves[g.id].price<=g.price).length;
 return {businessConfidence:businessProsperity(d,at).confidence,score:clamp(businessProsperity(d,at).confidence+base*.65+(shops.length?stocked/shops.length*20+fair/shops.length*10:0)+kingdomSafety(d,at)*.05),shops:shops.length,stocked,fair};
}
