import type {IslandDevelopment} from './island-development';
export type TradePartner={id:string;name:string;deliveries:number;score:number;lastWindow:number;lastAt:number};
export function readTradePartners(raw:unknown):TradePartner[]|undefined{
 if(!Array.isArray(raw))return;const seen=new Set<string>(),n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
 return raw.slice(-12).flatMap((r:any)=>{if(typeof r?.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(r.id)||seen.has(r.id)||!n(r.lastAt)||!n(r.deliveries))return [];seen.add(r.id);return [{id:r.id,name:typeof r.name==='string'?r.name.slice(0,80):'Kingdom',deliveries:n(r.deliveries,1000000),score:n(r.score,100),lastWindow:n(r.lastWindow),lastAt:n(r.lastAt)}];});
}
/** Only called with a committed arrival draft, never at dispatch or when viewing a request. */
export function recordTradeTrust(d:IslandDevelopment,id:string,name:string,at:number){
 if(!/^[a-zA-Z0-9_-]{1,80}$/.test(id)||!Number.isSafeInteger(at)||at<=0)return false;
 const window=Math.floor(at/300000),partners=d.tradePartners??[],old=partners.find(v=>v.id===id);if(old&&window<=old.lastWindow)return false;
 const next:TradePartner={id,name:name.slice(0,80),deliveries:Math.min(1000000,(old?.deliveries??0)+1),score:Math.min(100,(old?.score??0)+5),lastWindow:window,lastAt:at};
 d.tradePartners=[...partners.filter(v=>v.id!==id),next].slice(-12);return true;
}
export function tradePartnerRank(score:number){return score>=60?'Trusted partner':score>=25?'Trading partner':'New trade link';}
export function tradePartnerTrust(d:IslandDevelopment,id:string){return d.tradePartners?.find(v=>v.id===id)?.score??0;}
