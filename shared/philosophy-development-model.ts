import {isKingdomFocusId,kingdomFocusCards,type KingdomFocusId} from './kingdom-focus-model';
import {islandBuildingTypes,type IslandBuildingId} from './island-building-types';

/** Construction preferences, separate from each resident's cultural agreement. */
export const philosophyBuildingWeights:Partial<Record<KingdomFocusId,Partial<Record<IslandBuildingId,number>>>>={
 'everyone-has-a-home':{'lumberyard':30,'granary':20},
 'no-one-left-behind':{'tavern':30,'school':24,'granary':18},
 'our-island-our-future':{'farmhouse':30,'herb-garden':24,'granary':18},
 'trade-builds-bridges':{'tailor':30,'tavern':24,'inn':38,'trading-house':18},
 'fortune-favours-bold':{'adventurers-guild':32,'blacksmith':24,'warehouse':18},
 'earn-your-place':{'blacksmith':30,'tailor':24,'lumberyard':22},
 'strength-protects':{'guard-post':34,'blacksmith':28,'stoneworks':16},
 'knowledge-is-wealth':{'school':32,'potions':20,'herb-garden':14}
};
export const philosophyBuildingIds=islandBuildingTypes.filter(t=>Object.values(philosophyBuildingWeights).some(w=>!!w?.[t.id])).map(t=>t.id);
export type PhilosophyProject={id:IslandBuildingId;card:KingdomFocusId;at:number;baseline?:number;baselineGold?:number;amount?:number;gold?:number;outcomeAt?:number};
export type PhilosophyDevelopment={proposal?:PhilosophyProject;nextAt:number;declined:IslandBuildingId[];plans:PhilosophyProject[]};
const stamp=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
export function readPhilosophyDevelopment(raw:unknown):PhilosophyDevelopment|undefined{
 const r=raw as any;if(!r||typeof r!=='object')return;
 const seen=new Set<string>();const project=(p:any):PhilosophyProject|undefined=>p&&philosophyBuildingIds.includes(p.id)&&isKingdomFocusId(p.card)&&stamp(p.at)&&p.at>0?{id:p.id,card:p.card,at:p.at,...Object.fromEntries(['baseline','baselineGold','amount','gold','outcomeAt'].filter(k=>stamp(p[k])).map(k=>[k,p[k]]))}:undefined;return {...(project(r.proposal)?{proposal:project(r.proposal)}:{}),nextAt:stamp(r.nextAt)?r.nextAt:0,declined:philosophyBuildingIds.filter(id=>Array.isArray(r.declined)&&r.declined.includes(id)),plans:Array.isArray(r.plans)?r.plans.slice(0,64).flatMap((p:any)=>p&&philosophyBuildingIds.includes(p.id)&&isKingdomFocusId(p.card)&&stamp(p.at)&&p.at>0&&!seen.has(p.id)&&!!seen.add(p.id)?[project(p)!]:[]):[]};
}
export function philosophyProjectLabel(p:PhilosophyProject){return islandBuildingTypes.find(t=>t.id===p.id)!.name+' · '+kingdomFocusCards.find(c=>c.id===p.card)!.name;}
