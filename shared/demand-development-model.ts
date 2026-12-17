import {isKingdomFocusId,type KingdomFocusId} from './kingdom-focus-model';
import {islandBuildingTypes} from './island-building-types';
export type DemandProject={at:number;store:string;target:string;upgrade:boolean;card:KingdomFocusId};
export type DemandDevelopment={nextAt:number;declined:string[];plans:DemandProject[]};
const stores=['tavern','bakery','blacksmith','tailor','potions','kitchen'],targets=islandBuildingTypes.map(t=>t.id as string),stamp=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0;
export function readDemandDevelopment(raw:unknown):DemandDevelopment|undefined{const r=raw as any;if(!r||typeof r!=='object')return;return {nextAt:stamp(r.nextAt)?r.nextAt:0,declined:Array.isArray(r.declined)?[...new Set<string>(r.declined.filter((id:unknown)=>typeof id==='string'&&targets.includes(id)))].slice(0,32):[],plans:Array.isArray(r.plans)?r.plans.slice(-16).flatMap((p:any)=>p&&stamp(p.at)&&p.at>0&&stores.includes(p.store)&&targets.includes(p.target)&&typeof p.upgrade==='boolean'&&isKingdomFocusId(p.card)?[{at:p.at,store:p.store,target:p.target,upgrade:p.upgrade,card:p.card}]:[]):[]};}
