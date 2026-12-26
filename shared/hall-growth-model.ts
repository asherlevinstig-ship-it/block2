import type {IslandDevelopment} from './island-development';
import {islandBuildingTypes} from './island-building-types';
import type {KingdomFocusId} from './kingdom-focus-model';

export type HallConstruction={tier:2|3;startedAt:number;wood:number;stone:number;work:number;completedAt:number};
export const hallFinishingWork=6;
export const hallPolicyBuildings:Record<string,KingdomFocusId[]>={
 school:['knowledge-is-wealth','no-one-left-behind'],
 inn:['trade-builds-bridges'],
 'adventurers-guild':['fortune-favours-bold'],
 'trading-house':['trade-builds-bridges','earn-your-place']
};
export const hallPolicyTier=(id:string)=>id==='trading-house'?3:2;
export function hallCardSupports(d:IslandDevelopment,id:string){return hallPolicyBuildings[id]?.some(card=>d.steward.cards?.includes(card))??true;}
/** Existing kingdoms retain their already-earned tier blueprints. New tier rewards persist. */
export function hallBuildingLock(d:IslandDevelopment,id:string){
 if(!hallPolicyBuildings[id]||d.hall.policyUnlocks===undefined||d.hall.policyUnlocks.includes(id)||hallCardSupports(d,id))return '';
 return 'Choose a matching kingdom card to unlock '+(islandBuildingTypes.find(t=>t.id===id)?.name??id)+'.';
}
export function unlockHallCards(d:IslandDevelopment){
 if(d.hall.policyUnlocks===undefined)return;
 for(const id of Object.keys(hallPolicyBuildings))if(hallPolicyTier(id)<=d.hall.tier&&hallCardSupports(d,id)&&!d.hall.policyUnlocks.includes(id))d.hall.policyUnlocks.push(id);
}
export function readHallConstruction(raw:unknown,tier:number):HallConstruction|undefined{
 const r=raw as HallConstruction;
 if(!r||![2,3].includes(r.tier)||!Number.isSafeInteger(r.startedAt)||r.startedAt<=0||r.startedAt>=Number.MAX_SAFE_INTEGER)return;
 const cost=r.tier===2?{wood:60,stone:30}:{wood:120,stone:70};
 if(![r.wood,r.stone,r.work,r.completedAt].every(n=>Number.isSafeInteger(n)&&n>=0)||r.wood>cost.wood||r.stone>cost.stone||r.work>hallFinishingWork)return;
 if(r.completedAt?(r.completedAt<r.startedAt||r.tier!==tier||r.wood!==cost.wood||r.stone!==cost.stone||r.work!==hallFinishingWork):r.tier!==tier+1)return;
 return {...r};
}
