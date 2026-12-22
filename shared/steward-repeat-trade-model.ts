import {contractGoods,type ContractGood} from './kingdom-contracts-model';
export type KingdomShipment={key:string;side:'import'|'export';at:number;deliveredAt:number;good:ContractGood;quantity:number;gold:number;partner:string;project?:string;stamp?:string;building?:string;completedAt:number};
export type StewardRepeatTrade={shipments:KingdomShipment[]};
const n=(v:unknown)=>Number.isSafeInteger(v)&&Number(v)>=0?Math.min(Number(v),1e12):0;
export function readStewardRepeatTrade(raw:unknown):StewardRepeatTrade|undefined{
 const r=raw as StewardRepeatTrade|undefined;if(!Array.isArray(r?.shipments))return;
 const seen=new Set<string>();return {shipments:r.shipments.slice(-12).flatMap(s=>{
  if(!s||typeof s.key!=='string'||s.key.length>120||seen.has(s.key)||!['import','export'].includes(s.side)||!contractGoods.includes(s.good)||!n(s.at)||!n(s.quantity)||s.quantity>8||typeof s.partner!=='string')return [];
  seen.add(s.key);return [{key:s.key,side:s.side,at:n(s.at),deliveredAt:n(s.deliveredAt),good:s.good,quantity:n(s.quantity),gold:n(s.gold),partner:s.partner.slice(0,80),completedAt:n(s.completedAt),...(typeof s.project==='string'&&/^[a-z][a-z0-9:-]{0,60}$/.test(s.project)&&typeof s.stamp==='string'&&s.stamp.length<120?{project:s.project,stamp:s.stamp,building:typeof s.building==='string'?s.building.slice(0,80):'Building'}:{})}];
 })};
}
