import type {IslandDevelopment} from './island-development';
import type {ExportGood} from './kingdom-export-orders-model';
import {tradeDisciplines} from './kingdom-trade-reputation';
/** Only authoritative confirmed arrivals count. Retail purchases, selected goals
 * and departures cannot unlock supplier privileges. Existing per-discipline,
 * five-minute arrival deduplication is retained. */
export const supplierTierForDeliveries=(deliveries:number)=>deliveries>=15?3:deliveries>=8?2:deliveries>=3?1:0;
export function tradeOrderStanding(d:IslandDevelopment){
 const deliveries=Math.max(0,...tradeDisciplines.map(id=>d.tradeReputation?.tracks[id]?.deliveries??0));
 const tier=supplierTierForDeliveries(deliveries),next=tier===0?3:tier===1?8:tier===2?15:undefined;
 return {tier,deliveries,next,name:['New supplier','Established supplier','Trusted supplier','Renowned supplier'][tier],opportunity:tier===0?'Material orders':tier===1?'Workshop orders':tier===2?'Renowned supplier standing':'Highest supplier standing'};
}
export function exportRequiredTier(good:ExportGood){return ['travelTools','temperedKits'].includes(good)?2:['heartwood','ironOre','medicinal','grain','sunGlass'].includes(good)?1:0;}
export function exportOrderUnlocked(d:IslandDevelopment,good:ExportGood){return tradeOrderStanding(d).tier>=exportRequiredTier(good);}
