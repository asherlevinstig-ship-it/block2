export type BloodboundProgress={damageSurvived:number;shield:number;shieldUntil:number;priceReadyAt:number};
export const bloodPrice={cost:12,shield:24,duration:8000,cooldown:30000,evil:3,vitality:5};
const number=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function readBloodbound(raw:any):BloodboundProgress{return {damageSurvived:number(raw?.damageSurvived,1e8),shield:number(raw?.shield,bloodPrice.shield),shieldUntil:number(raw?.shieldUntil),priceReadyAt:number(raw?.priceReadyAt)};}
export const vitalityLevel=(b:BloodboundProgress)=>Math.floor(b.damageSurvived/50);
export function absorbBloodPrice(b:BloodboundProgress,amount:number,now:number){const absorbed=b.shieldUntil>now?Math.min(b.shield,Math.max(0,amount)):0;b.shield=Math.max(0,b.shield-absorbed);return {absorbed,remaining:amount-absorbed,broken:absorbed>0&&b.shield===0};}
