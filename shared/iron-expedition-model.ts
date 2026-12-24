import {readKitImpact,type KitImpact} from './kit-impact-model';
export type IronExpedition={impact?:KitImpact;acceptedAt:number;collectedAt:number;returnedAt:number;work:number;kits:number;lastWorkAt:number;lastCraftAt:number;maker?:string};
export function readIronExpedition(r:any):IronExpedition|undefined{
 if(!r||!Number.isSafeInteger(r.acceptedAt)||r.acceptedAt<=0)return;
 const time=(v:any,min:number)=>Number.isSafeInteger(v)&&v>=min?v:0;
 const collectedAt=time(r.collectedAt,r.acceptedAt),returnedAt=collectedAt?time(r.returnedAt,collectedAt):0;
 return {...(returnedAt&&readKitImpact(r.impact)?{impact:readKitImpact(r.impact)}:{}),acceptedAt:r.acceptedAt,collectedAt,returnedAt,work:returnedAt&&Number.isSafeInteger(r.work)?Math.max(0,Math.min(2,r.work)):0,kits:returnedAt&&Number.isSafeInteger(r.kits)?Math.max(0,Math.min(3,r.kits)):0,lastWorkAt:returnedAt?time(r.lastWorkAt,returnedAt):0,lastCraftAt:returnedAt?time(r.lastCraftAt,returnedAt):0,...(typeof r.maker==='string'?{maker:r.maker.slice(0,80)}:{})};
}
