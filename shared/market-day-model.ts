export const marketDayStores=['kitchen','bakery','tailor','blacksmith','potions','tavern'] as const;
export type MarketDayStore=typeof marketDayStores[number];
export const marketDayOffers=[
 {id:'sabre',name:'Crownwood Sabre',description:'Uncommon weapon · Equip it from your inventory.',price:90,quantity:1},
 {id:'leather',name:'Leather bundle',description:'6 cured leather for crafting and shop stock.',price:42,quantity:6},
 {id:'scrap',name:'Metalworker’s bundle',description:'4 iron scrap for equipment and workshop stock.',price:20,quantity:4}
] as const;
export type MarketDayGood=typeof marketDayOffers[number]['id'];
export type MarketDayResult={id:number;at:number;arrivals:number;served:number;sales:number;gold:number;treasury:number;wanted:Partial<Record<MarketDayStore,number>>;cancelled?:true};
export type MarketDayEvent=Omit<MarketDayResult,'at'>&{plannedAt:number;startsAt:number;endsAt:number;phase:'preparing'|'open'|'closing';stock:Record<MarketDayGood,number>};
export type MarketDay={nextAt:number;sequence:number;current?:MarketDayEvent;last?:MarketDayResult};
const n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&Number(v)>=0?Math.min(Number(v),max):0;
function counts(r:any){return {arrivals:n(r.arrivals,100000),served:n(r.served,100000),sales:n(r.sales,200000),gold:n(r.gold),treasury:n(r.treasury),wanted:Object.fromEntries(marketDayStores.filter(k=>n(r.wanted?.[k],100000)>0).map(k=>[k,n(r.wanted[k],100000)]))};}
export function readMarketDay(raw:unknown):MarketDay|undefined{const r=raw as any;if(!r||typeof r!=='object')return;const e=r.current,last=r.last,valid=e&&n(e.id,1e9)>0&&n(e.plannedAt)>0&&e.startsAt===e.plannedAt+90000&&e.endsAt===e.startsAt+240000&&['preparing','open','closing'].includes(e.phase),report=last&&n(last.id,1e9)>0&&n(last.at)>0;return {nextAt:n(r.nextAt),sequence:Math.max(n(r.sequence,1e9),valid?n(e.id,1e9):0,report?n(last.id,1e9):0),...(valid?{current:{id:e.id,plannedAt:e.plannedAt,startsAt:e.startsAt,endsAt:e.endsAt,phase:e.phase,...counts(e),stock:{sabre:n(e.stock?.sabre,1),leather:n(e.stock?.leather,1),scrap:n(e.stock?.scrap,1)}}}:{}),...(report?{last:{id:last.id,at:last.at,...counts(last),...(last.cancelled===true?{cancelled:true as const}:{})}}:{})};}
export function marketDayWorking(day:MarketDay|undefined,at:number){const e=day?.current;return !!e&&e.plannedAt<=at&&at<e.endsAt&&e.phase!=='closing';}
/** A postponed fair must be able to prepare its second shop before it can be scheduled again. */
export const marketDayPreparationLead=15*60000;
export function marketDayStocking(day:MarketDay|undefined,at:number){return marketDayWorking(day,at)||!!day&&!day.current&&at>=Math.max(0,day.nextAt-marketDayPreparationLead);}
export function marketDayDue(day:MarketDay|undefined){const e=day?.current;return e?.phase==='preparing'?e.startsAt:e?.phase==='open'?e.endsAt:Infinity;}

/** Bounded retail coverage includes the last tagged shoppers finishing after the advertised close. */
export function marketDayServing(day:MarketDay|undefined,at:number){const e=day?.current;return !!e&&at>=e.plannedAt&&at<e.endsAt+120000;}
