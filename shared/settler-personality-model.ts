import {isSettlementAttraction,settlementAttractionReasons,type SettlementAttraction} from './settlement-attraction-model';
import {readNpcPersonality,type NpcPersonality} from './npc-decisions';
export const settlerTraits=['kind','aggressive','mercantile','scholarly'] as const;
export type SettlerTrait=typeof settlerTraits[number];
export type SettlerArrival={trait?:SettlerTrait;evidence?:SettlementAttraction;at:number;kingdom:string};
export const settlerReasons:Record<SettlerTrait,string>={kind:'I came because of this kingdom’s caring reputation.',aggressive:'I came because this kingdom is bold and ambitious.',mercantile:'I came because this kingdom has a growing trade reputation.',scholarly:'I came because this kingdom values learning and discovery.'};
export function readSettlerArrival(raw:unknown):SettlerArrival|undefined{const r=raw as any;return r&&(settlerTraits.includes(r.trait)||isSettlementAttraction(r.evidence))&&Number.isSafeInteger(r.at)&&r.at>0&&typeof r.kingdom==='string'&&r.kingdom.trim()?{...(settlerTraits.includes(r.trait)?{trait:r.trait}:{}),...(isSettlementAttraction(r.evidence)?{evidence:r.evidence}:{}),at:r.at,kingdom:r.kingdom.trim().slice(0,80)}:undefined;}
export function readSettlerProfiles(raw:unknown):NpcPersonality[]|undefined{if(!Array.isArray(raw)||raw.length<1||raw.length>2)return;const p=raw.map(readNpcPersonality);return p.every(Boolean)?p as NpcPersonality[]:undefined;}

export function settlerArrivalReason(arrival:SettlerArrival){return arrival.evidence?settlementAttractionReasons[arrival.evidence]:arrival.trait?settlerReasons[arrival.trait]:'';}
