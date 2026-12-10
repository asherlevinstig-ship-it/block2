import type {VisitorStore} from './capital-visitors';
export type StreetPoint={x:number;z:number};
export type ResidentRestock={at:number;store:VisitorStore;amount:number;from:StreetPoint;to:StreetPoint};
export type ShoppingRoute={origin:StreetPoint;shop:StreetPoint;home:StreetPoint};
export function streetPoint(raw:unknown):StreetPoint|undefined{const p=raw as any;return p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<5000&&Math.abs(p.z)<5000?{x:p.x,z:p.z}:undefined;}
export function readShoppingRoute(raw:unknown):ShoppingRoute|undefined{const r=raw as any,origin=streetPoint(r?.origin),shop=streetPoint(r?.shop),home=streetPoint(r?.home);return origin&&shop&&home?{origin,shop,home}:undefined;}
export function readResidentRestock(raw:unknown):ResidentRestock|undefined{const r=raw as any,from=streetPoint(r?.from),to=streetPoint(r?.to);return r&&Number.isSafeInteger(r.at)&&r.at>0&&['tavern','bakery','blacksmith','tailor','potions','kitchen'].includes(r.store)&&Number.isInteger(r.amount)&&r.amount>0&&r.amount<=20&&from&&to?{at:r.at,store:r.store,amount:r.amount,from,to}:undefined;}
