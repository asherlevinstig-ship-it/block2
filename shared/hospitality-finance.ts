import {townUpgradeActiveAt} from './town-upgrades-model';
import {dayPhase,worldDayDurationMs,worldDayProgress} from './day-night';
import type {VisitOutcome} from './capital-visitors';
import type {IslandDevelopment,ResidentWork} from './island-development';

const bucketDuration=300000;
const bucketLimit=48;
const fields=['bakerySales','capitalLoaves','capitalBreadTreasury','tailorRouteSales','tailorRouteTreasury','tailorRouteMisses','tailorRouteSoldOut','tailorShopGold','tailorLeatherCost','tailorWages','tailorShiftCloaks','tailorBulkLeatherOrders','tailorRushLeatherOrders','tailorStockChecks','tailorReserveChecks','lodgeSales','lodgeLeatherSold','lodgeWages','innSales','credited','wages','supplies','sharedSupplies','repeatSales','bookings','flour','suppers','mealChecks','missedMeals','householdShortages','cookhouseExtraMeals','cookhouseNightBreaks','cookhouseNightFed','millExtraFlour','bakeryExtraLoaves'] as const;
type Amounts=Partial<Record<typeof fields[number],number>>;
type Bucket=Amounts&{at:number};
export type HospitalityFinance={tailorStockCheckedAt?:number;tailorWagesAt?:number;tailorBalance?:number;startedAt:number;buckets:Bucket[]};
export type HospitalityPay={accrued:number;owed:number};

const amount=(value:unknown)=>typeof value==='number'&&Number.isFinite(value)?Math.min(1e12,Math.max(0,value)):0;

export function readHospitalityFinance(raw:unknown):HospitalityFinance|undefined {
 const r=raw as Partial<HospitalityFinance>|undefined;
 if(!r||!Number.isSafeInteger(r.startedAt)||Number(r.startedAt)<=0||!Array.isArray(r.buckets))return;
 const buckets=new Map<number,Bucket>();
 for(const entry of r.buckets.slice(-bucketLimit)){
  if(!entry||!Number.isSafeInteger(entry.at)||entry.at<0||entry.at%bucketDuration)continue;
  const row:Bucket={at:entry.at};
  for(const field of fields){const value=amount(entry[field]);if(value)row[field]=value;}
  row.credited=Math.min(row.credited??0,(row.bakerySales??0)+(row.innSales??0));
  buckets.set(row.at,row);
 }
 return {...(Number.isSafeInteger(r.tailorStockCheckedAt)&&Number(r.tailorStockCheckedAt)>0?{tailorStockCheckedAt:r.tailorStockCheckedAt}:{}),...(Number.isSafeInteger(r.tailorWagesAt)&&Number(r.tailorWagesAt)>0?{tailorWagesAt:r.tailorWagesAt}:{}),...(typeof r.tailorBalance==='number'?{tailorBalance:amount(r.tailorBalance)}:{}),startedAt:r.startedAt!,buckets:[...buckets.values()].sort((a,b)=>a.at-b.at)};
}

/** Aggregate only committed work, meals and cash movements on the simulation clock. */
export function recordHospitality(d:IslandDevelopment,at:number,delta:Amounts){
 if(!Number.isSafeInteger(at)||at<=0)return;
 const book=d.economy.hospitality??={startedAt:at,buckets:[]};
 const start=Math.floor(at/bucketDuration)*bucketDuration;
 const latest=Math.max(start,book.buckets.at(-1)?.at??0);
 const earliest=latest-(bucketLimit-1)*bucketDuration;
 if(start<earliest)return;
 book.startedAt=Math.min(book.startedAt,at);
 book.buckets=book.buckets.filter(row=>row.at>=earliest);
 let row=book.buckets.find(row=>row.at===start);
 if(!row){row={at:start};book.buckets.push(row);book.buckets.sort((a,b)=>a.at-b.at);}
 for(const key of fields)if(delta[key])row[key]=amount((row[key]??0)+amount(delta[key]));
}

export function hospitalityFinanceView(d:IslandDevelopment,at:number){
 const counts=Object.fromEntries(fields.map(field=>[field,0])) as Required<Amounts>;
 const oldest=Math.floor(at/bucketDuration)*bucketDuration-(bucketLimit-1)*bucketDuration;
 const book=d.economy.hospitality;
 for(const row of book?.buckets??[])if(row.at>=oldest&&row.at<=at)for(const key of fields)counts[key]+=row[key]??0;
 return {...counts,startedAt:book?.startedAt,spending:counts.bakerySales+counts.innSales,costs:counts.wages+counts.supplies,kept:counts.credited-counts.wages-counts.supplies};
}

/** Keep daily counts even after newer receipts replace the original checkout records. */
export function bakeryVisitorUpdate(d:IslandDevelopment,at:number){
 const dawn=Math.round(at-worldDayProgress(at)*worldDayDurationMs);
 let loaves=0,gold=0;
 for(const row of d.economy.hospitality?.buckets??[]){
  if(row.at<dawn||row.at>at)continue;
  loaves+=row.capitalLoaves??0;
  gold+=row.capitalBreadTreasury??0;
 }
 const miss=d.visitors.receipts.filter(r=>r.source==='capital'&&r.store==='bakery'&&
  r.outcome!=='bought'&&r.at>=dawn&&r.at<=at).at(-1);
 const reasons:Partial<Record<VisitOutcome,string>>={
  empty:'the bread sold out',expensive:'the bread cost too much',closed:'the Bakery was closed',
  unreachable:'the path to the Bakery was blocked',full:'there was no room for the payment'
 };
 const reason=miss&&reasons[miss.outcome];
 const sales=loaves===1?'One visitor bought bread today.':loaves>1?loaves+' visitors bought bread today.':'';
 const income=gold?' '+gold+' gold went to the treasury.':'';
 return sales+income+(miss&&reason?(sales?' ':'')+miss.name+' left without bread because '+reason+'.':'');
}

export function tailorEarnedBudget(d:IslandDevelopment,at:number){
 const book=d.economy.hospitality;
 return book?.tailorBalance??(book?.buckets??[]).reduce((total,bucket)=>
  total+(bucket.at<=at?bucket.tailorRouteTreasury??0:0),0);
}

export function recordTailorCash(d:IslandDevelopment,at:number,earned:number,spent:number){
 const balance=tailorEarnedBudget(d,at);
 recordHospitality(d,at,{tailorShopGold:earned,tailorLeatherCost:spent});
 if(d.economy.hospitality)d.economy.hospitality.tailorBalance=amount(balance+earned-spent);
}

export function tailorVisitorTrade(d:IslandDevelopment,at:number){
 const dawn=Math.round(at-worldDayProgress(at)*worldDayDurationMs);
 let sales=0,gold=0,misses=0,soldOut=0,cloakGold=0,leatherCost=0;
 for(const row of d.economy.hospitality?.buckets??[]){
  if(row.at>at)continue;
  if(row.at>=dawn){
   sales+=row.tailorRouteSales??0;gold+=row.tailorRouteTreasury??0;misses+=row.tailorRouteMisses??0;
   cloakGold+=row.tailorShopGold??row.tailorRouteTreasury??0;leatherCost+=row.tailorLeatherCost??0;
  }
  if(row.at>=recentProductionStart(at))soldOut+=row.tailorRouteSoldOut??0;
 }
 return {sales,gold,misses,soldOut,cloakGold,leatherCost};
}

export function tailorProfit(d:IslandDevelopment,at:number){
 const dayStart=Math.round(at-worldDayProgress(at)*worldDayDurationMs);
 const trade=tailorVisitorTrade(d,at);
 const wages=(d.economy.hospitality?.buckets??[]).reduce((sum,row)=>
  row.at>=dayStart&&row.at<=at?sum+(row.tailorWages??0):sum,0);
 const profit=trade.cloakGold-trade.leatherCost-wages;
 const state=profit>=.005?'profit':profit<=-.005?'loss':'even';
 const explanation=state==='profit'?'Cloak sales covered leather and paid wages.':
  state==='loss'?trade.leatherCost>trade.cloakGold?'We bought more leather than cloak sales covered today.':
   'Paid wages are higher than what cloak sales left after leather.':
  trade.cloakGold||trade.leatherCost||wages?'The Tailor has covered its recorded costs.':'Waiting for sales or costs today.';
 return {sales:trade.cloakGold,leather:trade.leatherCost,wages,profit,state,explanation,
  wagesSince:d.economy.hospitality?.tailorWagesAt,
  partialWages:!d.economy.hospitality?.tailorWagesAt||d.economy.hospitality.tailorWagesAt>dayStart};
}

export function recordHospitalitySupply(d:IslandDevelopment,good:string,gold:number,at:number){
 // Flour is a Bakery input. The pantry's other ingredients can also feed residents or be resold.
 if(good==='leather'){if(d.projects.some(p=>p.id==='tailor'&&p.builtAt>0&&p.builtAt<=at))recordTailorCash(d,at,0,gold);return;}
 if(!['flour','grain','vegetables','bread','meals'].includes(good))return;
 const active=(id:string)=>d.projects.some(p=>p.id===id&&p.builtAt>0&&p.builtAt<=at);
 if(good==='flour'){if(active('bakery'))recordHospitality(d,at,{supplies:gold});}
 else if(active('bakery')||active('inn'))recordHospitality(d,at,{sharedSupplies:gold});
}

export function recordHospitalityMeal(d:IslandDevelopment,at:number,fed:boolean,household=false){
 const hospitality=d.projects.some(p=>(p.id==='bakery'||p.id==='inn')&&p.builtAt>0&&p.builtAt<=at);
 const night=household&&cookhouseActiveAt(d,at)&&dayPhase(worldDayProgress(at))==='Night';
 if(!hospitality&&!night)return;
 recordHospitality(d,at,{
  ...(hospitality?{mealChecks:1,...(fed?{}:household?{householdShortages:1}:{missedMeals:1})}:{}),
  ...(night?{cookhouseNightBreaks:1,cookhouseNightFed:fed?1:0}:{})
 });
}

export function cookhouseActiveAt(d:IslandDevelopment,at:number){
 return townUpgradeActiveAt(d,'kitchen',at);
}

const recentProductionStart=(at:number)=>Math.floor(at/bucketDuration)*bucketDuration-5*bucketDuration;

export function cookhouseOutcome(d:IslandDevelopment,at:number){
 if(!cookhouseActiveAt(d,at))return '';
 const nightEnd=Math.round(at-worldDayProgress(at)*worldDayDurationMs),nightStart=nightEnd-worldDayDurationMs/4;
 const recentStart=recentProductionStart(at);
 let extraMeals=0,breaks=0,fed=0;
 for(const bucket of d.economy.hospitality?.buckets??[]){
  if(bucket.at>=recentStart&&bucket.at<=at)extraMeals+=bucket.cookhouseExtraMeals??0;
  if(bucket.at>=nightStart&&bucket.at<nightEnd){breaks+=bucket.cookhouseNightBreaks??0;fed+=bucket.cookhouseNightFed??0;}
 }
 const cooking=extraMeals?'Cooked '+extraMeals+' extra meal '+(extraMeals===1?'portion':'portions')+' in recent batches':'';
 const coverage=breaks?Math.min(fed,breaks)+'/'+breaks+' household meal breaks covered last night':'';
 return [cooking,coverage].filter(Boolean).join(' · ');
}

export function breadworksOutcome(d:IslandDevelopment,target:'mill'|'bakery',at:number){
 if(!townUpgradeActiveAt(d,target,at))return '';
 const field=target==='mill'?'millExtraFlour':'bakeryExtraLoaves';
 const start=recentProductionStart(at);
 const extra=(d.economy.hospitality?.buckets??[]).reduce((sum,bucket)=>
  bucket.at>=start&&bucket.at<=at?sum+(bucket[field]??0):sum,0);
 if(!extra)return '';
 return target==='mill'?'Milled '+extra+' extra flour in recent batches'
  :'Baked '+extra+' extra '+(extra===1?'loaf':'loaves')+' in recent batches';
}

export function isHospitalityJob(job:string,store?:string){return job==='miller'||job==='baker'||job==='innkeeper'||job==='shopkeeper'&&store==='bakery';}

export function readHospitalityPay(raw:unknown,accrued:number,owed:number):HospitalityPay|undefined {
 const r=raw as Partial<HospitalityPay>|undefined;
 const share={accrued:Math.min(amount(r?.accrued),amount(accrued)),owed:Math.min(amount(r?.owed),amount(owed))};
 if(share.accrued||share.owed)return share;
}

const payShares=['hospitalityPay','tailorPay','lodgePay'] as const;
const wageFields={hospitalityPay:'wages',tailorPay:'tailorWages',lodgePay:'lodgeWages'} as const;

export function recordTailorStockCheck(d:IslandDevelopment,at:number,available:number){
 const minute=Math.floor(at/60000)*60000;
 if(minute<=0||minute<=(d.economy.hospitality?.tailorStockCheckedAt??0))return false;
 recordHospitality(d,minute,{tailorStockChecks:1,tailorReserveChecks:available>=2?1:0});
 d.economy.hospitality!.tailorStockCheckedAt=minute;
 return true;
}

export function recordLodgeSale(d:IslandDevelopment,quantity:number,unitPrice:number,at:number){
 if(quantity>0&&unitPrice>0)recordHospitality(d,at,{lodgeLeatherSold:quantity,lodgeSales:quantity*unitPrice});
}

export function lodgeProfit(d:IslandDevelopment,at:number,since=at-worldDayProgress(at)*worldDayDurationMs){
 let sales=0,wages=0,quantity=0;
 for(const row of d.economy.hospitality?.buckets??[]){
  if(row.at<Math.round(since)||row.at>at)continue;
  sales+=row.lodgeSales??0;
  wages+=row.lodgeWages??0;
  quantity+=row.lodgeLeatherSold??0;
 }
 const profit=sales-wages;
 return {sales,wages,quantity,profit,state:profit>=.005?'profit' as const:profit<=-.005?'loss' as const:'even' as const};
}
export const isTailorJob=(w:Pick<ResidentWork,'job'|'shopStore'>)=>w.job==='tailor'||w.job==='shopkeeper'&&w.shopStore==='tailor';

export function accrueHospitalityPay(w:ResidentWork,earned:number){
 if(earned<=0)return;
 for(const key of payShares){
  if(key==='lodgePay'?w.job!=='hunter':key==='tailorPay'?!isTailorJob(w):!isHospitalityJob(w.job,w.shopStore))continue;
  const share=readHospitalityPay(w[key],w.wageAccrued,w.arrears)??{accrued:0,owed:0};
  share.accrued+=earned;w[key]=share;
 }
}

export function invoiceHospitalityPay(w:ResidentWork,due:number){
 if(!due)return;
 for(const key of payShares){
  const share=readHospitalityPay(w[key],w.wageAccrued,w.arrears);
  if(!share)continue;
  // Carry the share earned at each workplace through job changes and delayed pay.
  const billed=w.wageAccrued>0?share.accrued*Math.min(1,due/w.wageAccrued):0;
  share.accrued-=billed;share.owed=Math.min(1000000,share.owed+billed);w[key]=share;
 }
}

export function settleHospitalityPay(d:IslandDevelopment,w:ResidentWork,paid:number,at:number){
 if(!paid||!w.arrears)return;
 for(const key of payShares){
  const share=readHospitalityPay(w[key],w.wageAccrued,w.arrears);
  if(!share)continue;
  const cash=share.owed*Math.min(1,paid/w.arrears);
  share.owed-=cash;w[key]=share;
  if(cash>0)recordHospitality(d,at,{[wageFields[key]]:cash});
 }
}
