import type {IslandResources} from './island-resources';

export const starterTradeInterval=10*60_000;
export const starterTradeGoods={
 woodland:{good:'wood',label:'timber',job:'wood',building:'lumberyard',quantity:6},
 highland:{good:'stone',label:'stone',job:'stone',building:'stoneworks',quantity:5},
 meadow:{good:'vegetables',label:'vegetables',job:'farmer',building:'vegetable-patch',quantity:4},
 dryland:{good:'sunGlass',label:'sun glass',job:'stone',building:'stoneworks',quantity:2},
} as const satisfies Record<IslandResources['biome'],{good:string;label:string;job:string;building:string;quantity:number}>;

export type StarterTradeMode='gold'|'food';
export const starterTradePayout=(mode:StarterTradeMode,amount:number)=>
 amount+(mode==='gold'?' treasury gold':amount===1?' meal':' meals');
export type StarterTradeGood=typeof starterTradeGoods[keyof typeof starterTradeGoods]['good'];
export type StarterTrade={
 delivery:{good:StarterTradeGood;amount:number;resident:string;at:number};
 mode?:StarterTradeMode;
 nextAt?:number;
 last?:{at:number;mode:StarterTradeMode;quantity:number;received:number};
};
const positive=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>0;
const mode=(v:unknown):v is StarterTradeMode=>v==='gold'||v==='food';

export function readStarterTrade(raw:unknown):StarterTrade|undefined{
 const r=raw as StarterTrade|undefined,delivery=r?.delivery;
 if(!delivery||!Object.values(starterTradeGoods).some(v=>v.good===delivery.good)||
  !positive(delivery.amount)||delivery.amount>0xffffffff||!positive(delivery.at)||typeof delivery.resident!=='string')return;
 const next:StarterTrade={delivery:{good:delivery.good,amount:delivery.amount,at:delivery.at,resident:delivery.resident.slice(0,60)}};
 if(mode(r?.mode)&&positive(r?.nextAt)&&r.nextAt>=delivery.at){next.mode=r.mode;next.nextAt=r.nextAt;}
 const last=r?.last;
 if(last&&mode(last.mode)&&positive(last.at)&&last.at>=delivery.at&&positive(last.quantity)&&last.quantity<=12&&positive(last.received)&&last.received<=100){
  next.last={at:last.at,mode:last.mode,quantity:last.quantity,received:last.received};
 }
 return next;
}
