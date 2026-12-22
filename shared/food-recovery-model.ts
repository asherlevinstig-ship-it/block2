export type FoodRecovery={site:string;name:string;startedAt:number;progress:number;restoredAt?:number;resumedAt?:number;finished?:true};
export function readFoodRecovery(raw:unknown):FoodRecovery|undefined{
 const r=raw as FoodRecovery|undefined;
 if(!r||typeof r.site!=='string'||!r.site||r.site.length>80||typeof r.name!=='string'||!r.name||r.name.length>60||
  !Number.isSafeInteger(r.startedAt)||r.startedAt<=0||!Number.isSafeInteger(r.progress)||r.progress<0||r.progress>10000)return;
 const result:FoodRecovery={site:r.site,name:r.name,startedAt:r.startedAt,progress:r.progress};
 if(Number.isSafeInteger(r.restoredAt)&&r.restoredAt!>=r.startedAt)result.restoredAt=r.restoredAt;
 if(result.restoredAt&&Number.isSafeInteger(r.resumedAt)&&r.resumedAt!>=result.restoredAt){
  result.resumedAt=r.resumedAt;if(r.finished===true)result.finished=true;
 }
 return result;
}
