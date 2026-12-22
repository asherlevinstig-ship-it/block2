import type {IslandDevelopment} from './island-development';

export type LumberyardProduction={since:number;harvests:number;timber:number;extra:number;baseline:Record<string,{worker:string;credit:number}>};
const residentIds=['willow','meadow','sunrise','brook','cedar','fern','oak','starling'];
const count=(value:unknown)=>Number.isSafeInteger(value)&&Number(value)>=0?Math.min(1e12,Number(value)):0;
export function readLumberyardProduction(raw:unknown):LumberyardProduction|undefined{
 const r=raw as LumberyardProduction|undefined;
 if(!r||!Number.isSafeInteger(r.since)||r.since<=0)return;
 const baseline:LumberyardProduction['baseline']={};
 for(const id of residentIds){
  const saved=r.baseline?.[id];
  if(saved&&typeof saved.worker==='string'&&saved.worker.length<=96&&Number.isFinite(saved.credit)&&saved.credit>=0&&saved.credit<1)
   baseline[id]={worker:saved.worker,credit:saved.credit};
 }
 const timber=count(r.timber);
 return {since:r.since,harvests:count(r.harvests),timber,extra:Math.min(timber,count(r.extra)),baseline};
}

/** Called only after a successful harvest. Compare the same tools, mastery,
 * island yield, fractional work credit and storage room without the Lumberyard. */
export function recordLumberyardHarvest(d:IslandDevelopment,i:number,at:number,amount:number,baseYield:number,rate:number,initialCredit:number,room:number){
 const yard=d.projects.find(p=>p.id==='lumberyard'&&p.wood>=20&&p.stone>=8&&p.builtAt>0&&p.builtAt<=at);
 if(!yard)return 0;
 const stats=d.lumberyardProduction??={since:at,harvests:0,timber:0,extra:0,baseline:{}};
 const w=d.residents[i],worker=w.citizen?.uid??w.id,saved=stats.baseline[w.id];
 const credit=(saved?.worker===worker?saved.credit:initialCredit)+baseYield*Math.max(0,rate-1);
 const whole=Math.floor(credit+1e-8),baseline=Math.min(room,baseYield+whole);
 const extra=Math.max(0,amount-baseline);
 stats.baseline[w.id]={worker,credit:Math.max(0,credit-whole)};
 if(amount<=0)return 0;
 stats.harvests=Math.min(1e12,stats.harvests+1);
 stats.timber=Math.min(1e12,stats.timber+amount);
 stats.extra=Math.min(1e12,stats.extra+extra);
 return extra;
}

export function lumberyardOutcome(d:IslandDevelopment){
 const stats=d.lumberyardProduction;
 return '+'+(stats?.extra??0)+' extra timber produced'+(stats?.harvests?' from '+stats.harvests+' harvest'+(stats.harvests===1?'':'s'):'');
}
