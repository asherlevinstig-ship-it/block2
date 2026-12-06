import {loreMask} from './cloudrest-lore';
export type CacheRecovery={at:number;x:number;z:number;hitAt:number};
export type CloudrestBook={stormClaim?:number;lore?:number;camp:boolean;shortcut:boolean;clue:boolean;salvage:boolean;glass:number;claims:number;readyAt:number;recovery?:CacheRecovery;recoveredAt?:number;lastClaim?:{at:number;glass:number;bonus:boolean}};
export function readCloudrest(raw?:Partial<CloudrestBook>):CloudrestBook{
 const n=(v:unknown,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
 const b:CloudrestBook={lore:loreMask(raw?.lore),shortcut:raw?.shortcut===true,camp:raw?.camp===true,clue:raw?.clue===true,salvage:raw?.salvage===true,glass:n(raw?.glass,999),claims:n(raw?.claims,1e8),readyAt:n(raw?.readyAt,1e15)};
 if(typeof raw?.stormClaim==='number'&&Number.isSafeInteger(raw.stormClaim)&&raw.stormClaim>=0)b.stormClaim=raw.stormClaim;
 const r=raw?.recovery;if(r&&[r.at,r.x,r.z,r.hitAt].every(Number.isFinite)&&r.at>0&&r.hitAt>=0)b.recovery={at:n(r.at,1e15),x:r.x,z:r.z,hitAt:n(r.hitAt,1e15)};
 if(raw?.recoveredAt)b.recoveredAt=n(raw.recoveredAt,1e15);
 const c=raw?.lastClaim;if(c&&Number.isFinite(c.at)&&c.at>0)b.lastClaim={at:n(c.at,1e15),glass:n(c.glass,2),bonus:c.bonus===true};return b;
}
