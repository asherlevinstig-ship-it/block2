import {innVisitorOffers,isInnVisitorKind,visitorCard,readInnVisitorTarget,type InnVisitorKind,type InnVisitorTarget} from './inn-visitor-model';
import type {KingdomFocusId} from './kingdom-focus-model';
export type MerchantPoint={x:number;z:number};
/** One finite cargo lot per kingdom. Retained after departure to prevent replay. */
export type InnMerchant={kind?:InnVisitorKind;card?:KingdomFocusId;target?:InnVisitorTarget;result?:string;startedAt:number;landAt:number;offerAt:number;leaveAt:number;departAt:number;endAt:number;dock:MerchantPoint;inn:MerchantPoint;path:MerchantPoint[];outcome:'offered'|'bought'|'declined'|'expired'|'cancelled';resolvedAt:number;stock:number;earned:number};
export const innMerchantOffer={name:'Sable · Travelling merchant',quantity:6,price:18,good:'ironOre'} as const;
const point=(p:any):p is MerchantPoint=>p&&Number.isFinite(p.x)&&Math.abs(p.x)<1000&&Number.isFinite(p.z)&&p.z>500&&p.z<900;
export function readInnMerchant(raw:unknown):InnMerchant|undefined{
 const r=raw as InnMerchant;if(!r||r.kind!==undefined&&!isInnVisitorKind(r.kind)||!['offered','bought','declined','expired','cancelled'].includes(r.outcome)||!point(r.dock)||!point(r.inn))return;
 const times=[r.startedAt,r.landAt,r.offerAt,r.leaveAt,r.departAt,r.endAt];
 if(!times.every(t=>Number.isSafeInteger(t)&&t>0)||times.some((t,i)=>i>0&&t<=times[i-1])||r.endAt-r.startedAt>1800000)return;
 if(!Array.isArray(r.path)||r.path.length<2||r.path.length>256||!r.path.every(point)||Math.hypot(r.path[0].x-r.dock.x,r.path[0].z-r.dock.z)>2||Math.hypot(r.path.at(-1)!.x-r.inn.x,r.path.at(-1)!.z-r.inn.z)>2)return;
 const kind=r.kind??'merchant',card=visitorCard(kind,r.card),target=readInnVisitorTarget(r.target);
 return {...(r.kind?{kind:r.kind}:{}),...(card?{card}:{}),...(target?{target}:{}),...(typeof r.result==='string'?{result:r.result.slice(0,160)}:{}),startedAt:r.startedAt,landAt:r.landAt,offerAt:r.offerAt,leaveAt:r.leaveAt,departAt:r.departAt,endAt:r.endAt,dock:{x:r.dock.x,z:r.dock.z},inn:{x:r.inn.x,z:r.inn.z},path:r.path.map(p=>({x:p.x,z:p.z})),outcome:r.outcome,resolvedAt:Number.isSafeInteger(r.resolvedAt)&&r.resolvedAt>=r.startedAt?r.resolvedAt:0,stock:r.outcome==='bought'?0:innVisitorOffers[kind].units,earned:r.outcome==='bought'?innVisitorOffers[kind].cost:0};
}
