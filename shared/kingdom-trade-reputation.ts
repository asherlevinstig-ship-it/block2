import {recordSpecialitySale} from './kingdom-craft-specialities-model';
import {craftBuyerInterest} from './kingdom-craft-specialities';
import type {IslandDevelopment} from './island-development';

export const tradeDisciplines=['woodcraft','forgecraft','hearthcraft','apothecary','glasscraft'] as const;
export type TradeDiscipline=typeof tradeDisciplines[number];
export const tradeNames:Record<TradeDiscipline,string>={woodcraft:'Woodcraft',forgecraft:'Forgecraft',hearthcraft:'Hearthcraft',apothecary:'Apothecary',glasscraft:'Glasscraft'};
export const tradeProofInterval=300000;
type Track={xp:number;proofs:number;deliveries:number;lastWindow:number;deliveryWindows?:number[]};
export type TradeReputation={version:1;tracks:Record<TradeDiscipline,Track>;windows:number[]};
export type PublicTradeReputation={name:string;rank:string;xp:number;next?:number;reliability:number;proofs:number;deliveries:number;delivery:ReturnType<typeof publicDeliveryReputation>};
const count=(v:unknown,max=1000000)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const blank=():Track=>({xp:0,proofs:0,deliveries:0,lastWindow:-1});
export function readTradeReputation(raw:unknown):TradeReputation|undefined{
 const r=raw as any;if(r?.version!==1)return;
 return {version:1,tracks:Object.fromEntries(tradeDisciplines.map(id=>{const t=r.tracks?.[id];return [id,{...(Array.isArray(t?.deliveryWindows)?{deliveryWindows:[...new Set<number>(t.deliveryWindows.filter((w:unknown)=>typeof w==='number'&&Number.isSafeInteger(w)&&w>=0))].sort((a,b)=>a-b).slice(-12)}:{}),xp:count(t?.xp),proofs:count(t?.proofs),deliveries:count(t?.deliveries),lastWindow:typeof t?.lastWindow==='number'&&Number.isSafeInteger(t.lastWindow)&&t.lastWindow>=0?t.lastWindow:-1}];})) as TradeReputation['tracks'],windows:[...new Set<number>(Array.isArray(r.windows)?r.windows.filter((v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0):[])].sort((a,b)=>a-b).slice(-12)};
}
export function tradeDiscipline(good:string):TradeDiscipline|undefined{
 if(['wood','heartwood','oakBenches','fineBenches','royalBenches'].includes(good))return 'woodcraft';
 if(['stone','ironOre','temperedKits','masterworkKits','travelTools','blacksmith'].includes(good))return 'forgecraft';
 if(['leather','grain','vegetables','meals','regalCloaks','heartweaveCloaks','travelCloaks','tailor','kitchen'].includes(good))return 'hearthcraft';
 if(['herbs','medicinal','potions','rejuvenationElixirs','restorativeTonics'].includes(good))return 'apothecary';
 if(good==='sunGlass')return 'glasscraft';
}
/** At most one proof per discipline per five-minute window. No historical receipts are backfilled. */
export function recordTradeProof(d:IslandDevelopment,good:string,quantity:number,at:number,delivery=false){
 const id=tradeDiscipline(good);if(!id||!Number.isInteger(quantity)||quantity<=0||!Number.isSafeInteger(at)||at<=0)return false;const specialityChanged=recordSpecialitySale(d,good,at);
 const window=Math.floor(at/tradeProofInterval),r=d.tradeReputation??{version:1 as const,tracks:Object.fromEntries(tradeDisciplines.map(id=>[id,blank()])) as TradeReputation['tracks'],windows:[]},t=r.tracks[id];
 if(window<t.lastWindow)return specialityChanged;
 let deliveryChanged=false;
 // Deliveries have their own deduplication: a retail sale in this window must not hide an actual arrival.
 if(delivery&&window>(t.deliveryWindows?.at(-1)??-1)){t.deliveryWindows=[...(t.deliveryWindows??[]),window].slice(-12);t.deliveries=Math.min(1000000,t.deliveries+1);d.tradeReputation=r;deliveryChanged=true;}
 if(window===t.lastWindow)return specialityChanged||deliveryChanged;
 t.lastWindow=window;t.proofs=Math.min(1000000,t.proofs+1);
 t.xp=Math.min(1000000,t.xp+(['regalCloaks','rejuvenationElixirs','royalBenches','temperedKits','fineBenches','masterworkKits','heartweaveCloaks','restorativeTonics'].includes(good)?2:1));
 r.windows=[...new Set([...r.windows,window])].sort((a,b)=>a-b).slice(-12);d.tradeReputation=r;return true;
}
export function tradeRank(xp:number){return xp>=40?{name:'Renowned',tier:3,next:undefined as number|undefined}:xp>=15?{name:'Trusted',tier:2,next:40 as number|undefined}:xp>=5?{name:'Established',tier:1,next:15 as number|undefined}:{name:'Emerging',tier:0,next:5 as number|undefined};}
/** Regular service during the last six five-minute windows, rather than an unsupported success percentage. */
export function tradeReliability(d:IslandDevelopment,at=Date.now()){const window=Math.floor(at/tradeProofInterval);return Math.round((d.tradeReputation?.windows.filter(w=>w<=window&&w>window-6).length??0)/6*100);}
export function publicTradeReputation(d:IslandDevelopment,at=Date.now()):PublicTradeReputation{
 const ranked=tradeDisciplines.map(id=>({id,t:d.tradeReputation?.tracks[id]??blank()})).sort((a,b)=>b.t.xp-a.t.xp),best=ranked[0],rank=tradeRank(best.t.xp);
 return {name:best.t.proofs?tradeNames[best.id]:'Unproven trader',rank:best.t.proofs?rank.name:'New',xp:best.t.xp,next:rank.next,reliability:tradeReliability(d,at),proofs:best.t.proofs,deliveries:best.t.deliveries,delivery:publicDeliveryReputation(d,at)};
}
export function tradeReputationText(r:PublicTradeReputation){return r.proofs?r.rank+' '+r.name+' · Regular trade '+r.reliability+'%':'Trade reputation not yet established';}
/** Interest breaks otherwise comparable offers; prices, safety and actual stock still govern purchases. */
export function specialistTradeInterest(d:IslandDevelopment,good:string,at:number){const id=tradeDiscipline(good),t=id&&d.tradeReputation?.tracks[id];return (t&&t.proofs>=5?tradeRank(t.xp).tier*tradeReliability(d,at):0)+craftBuyerInterest(d,good,at);}

/** Confirmed arrivals in distinct five-minute windows. Legacy receipt counts are never backfilled. */
export function deliveryTradeWindows(d:IslandDevelopment,good:string,at:number){const id=tradeDiscipline(good),window=Math.floor(at/tradeProofInterval);return id?(d.tradeReputation?.tracks[id]?.deliveryWindows??[]).filter(w=>w<=window&&w>window-6).length:0;}
export function deliveryTradeInterest(d:IslandDevelopment,good:string,at:number){return deliveryTradeWindows(d,good,at)>=3;}
export function publicDeliveryReputation(d:IslandDevelopment,at=Date.now()){
 const window=Math.floor(at/tradeProofInterval),rows=tradeDisciplines.map(id=>{const t=d.tradeReputation?.tracks[id];return {id,windows:(t?.deliveryWindows??[]).filter(w=>w<=window&&w>window-6).length,deliveries:t?.deliveries??0};}).sort((a,b)=>b.windows-a.windows||b.deliveries-a.deliveries),best=rows[0];
 return {name:best.deliveries?tradeNames[best.id]:'Supplier reputation',windows:best.windows,required:3,active:best.windows>=3,deliveries:best.deliveries};
}
