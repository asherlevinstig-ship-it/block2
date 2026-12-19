export const lodgeLeatherLimit=12;
export type HuntingLodge={hides:number;leather:number;huntedAt:number;curedAt:number;produced:number;worker?:string};

export function readHuntingLodge(raw:unknown):HuntingLodge|undefined {
 if(!raw||typeof raw!=='object')return;
 const r=raw as Partial<HuntingLodge>;
 const integer=(value:unknown,limit:number)=>typeof value==='number'&&Number.isSafeInteger(value)?Math.max(0,Math.min(limit,value)):0;
 return {
  hides:integer(r.hides,2),leather:integer(r.leather,lodgeLeatherLimit),
  huntedAt:integer(r.huntedAt,Number.MAX_SAFE_INTEGER),curedAt:integer(r.curedAt,Number.MAX_SAFE_INTEGER),
  produced:integer(r.produced,Number.MAX_SAFE_INTEGER),
  ...(typeof r.worker==='string'&&/^[a-z]{1,16}$/.test(r.worker)?{worker:r.worker}:{})
 };
}
