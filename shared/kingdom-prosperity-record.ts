import type {IslandDevelopment} from './island-development';

export const prosperityDay=86400000;
const limit=1e12;
export type ProsperityDay={day:number;earned:number;spent:number;sales:number;deliveries:number};
export type ProsperityRecord={version:1;startedAt:number;days:ProsperityDay[]};
const whole=(v:unknown,max=limit)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
export function readProsperityRecord(raw:unknown):ProsperityRecord|undefined{
 const r=raw as any;if(r?.version!==1||!whole(r.startedAt,Number.MAX_SAFE_INTEGER))return;
 const seen=new Set<number>();const days:ProsperityDay[]=(Array.isArray(r.days)?r.days:[]).slice(-16).flatMap((d:any)=>{if(!Number.isSafeInteger(d?.day)||d.day<0||seen.has(d.day))return [];seen.add(d.day);return [{day:d.day,earned:whole(d.earned),spent:whole(d.spent),sales:whole(d.sales,1e9),deliveries:whole(d.deliveries,1e9)}];}).sort((a:ProsperityDay,b:ProsperityDay)=>a.day-b.day).slice(-8);
 return {version:1,startedAt:r.startedAt,days};
}

/** Call only inside the existing successful, durable economic transaction. No ledger backfill. */
export function recordProsperityTrade(d:IslandDevelopment,side:'export'|'import',gold:number,at:number,delivery=false){
 if(!['export','import'].includes(side)||!Number.isSafeInteger(gold)||gold<=0||gold>limit||!Number.isSafeInteger(at)||at<=0)return false;
 const book=d.prosperityTrade??{version:1 as const,startedAt:at,days:[]},day=Math.floor(at/prosperityDay),latest=book.days.at(-1)?.day??day;
 if(day<latest-7)return false;
 let row=book.days.find(r=>r.day===day);if(!row){row={day,earned:0,spent:0,sales:0,deliveries:0};book.days.push(row);book.days.sort((a,b)=>a.day-b.day);book.days=book.days.slice(-8);}
 book.startedAt=Math.min(book.startedAt,at);
 if(side==='export'){row.earned=Math.min(limit,row.earned+gold);row.sales=Math.min(1e9,row.sales+1);if(delivery)row.deliveries=Math.min(1e9,row.deliveries+1);}else row.spent=Math.min(limit,row.spent+gold);
 d.prosperityTrade=book;return true;
}
export function prosperityTradeDay(d:IslandDevelopment,at:number){const day=Math.floor(at/prosperityDay),r=d.prosperityTrade?.days.find(r=>r.day===day);return {day,earned:r?.earned??0,spent:r?.spent??0,net:(r?.earned??0)-(r?.spent??0),sales:r?.sales??0,deliveries:r?.deliveries??0};}
