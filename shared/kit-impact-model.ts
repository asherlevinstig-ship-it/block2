export type KitIssue={resident:string;person:string;name:string;kitAt:number;maker:string;equippedAt:number;expedition:boolean;credit:number;extra:number;lastAt:number;lastWood:number};
export type KitBuild={key:string;name:string;stamp:string;boundAt:number;delivered:number;expeditionDelivered:number;completedAt:number};
export type KitImpact={startedAt:number;legacy:number;issued:KitIssue[];extraWood:number;reserved:number;expeditionReserved:number;target?:KitBuild};
const n=(v:any,max=1e9)=>Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
const text=(v:any,max:number)=>typeof v==='string'?v.slice(0,max):'';
export function readKitImpact(r:any):KitImpact|undefined{
 if(!r||!n(r.startedAt,Number.MAX_SAFE_INTEGER))return;
 const issued:KitIssue[]=(Array.isArray(r.issued)?r.issued:[]).slice(0,3).flatMap((v:any)=>v&&['willow','meadow','sunrise','brook','cedar','fern','oak','starling'].includes(v.resident)&&text(v.person,180)&&n(v.equippedAt,Number.MAX_SAFE_INTEGER)?[{resident:v.resident,person:text(v.person,180),name:text(v.name,80),kitAt:n(v.kitAt,Number.MAX_SAFE_INTEGER),maker:text(v.maker,180),equippedAt:n(v.equippedAt,Number.MAX_SAFE_INTEGER),expedition:v.expedition===true,credit:Number.isFinite(v.credit)?Math.max(0,Math.min(1.999999,v.credit)):0,extra:n(v.extra),lastAt:n(v.lastAt,Number.MAX_SAFE_INTEGER),lastWood:n(v.lastWood,40)}]:[]);
 const extraWood=n(r.extraWood),reserved=Math.min(extraWood,n(r.reserved,80)),t=r.target;
 const target:KitBuild|undefined=t&&/^(?:[a-z][a-z-]{0,45}|cottage:(?:willow|meadow|sunrise|brook|cedar|fern|oak|starling)|home:[1-9][0-9]{0,5})$/.test(t.key)&&text(t.stamp,120)&&n(t.boundAt,Number.MAX_SAFE_INTEGER)?{key:t.key,name:text(t.name,80),stamp:text(t.stamp,120),boundAt:n(t.boundAt,Number.MAX_SAFE_INTEGER),delivered:Math.min(extraWood,n(t.delivered,1000)),expeditionDelivered:Math.min(n(t.delivered,1000),n(t.expeditionDelivered,1000)),completedAt:n(t.completedAt,Number.MAX_SAFE_INTEGER)}:undefined;
 const safeReserved=Math.min(reserved,Math.max(0,extraWood-(target?.delivered??0)));
 return {startedAt:n(r.startedAt,Number.MAX_SAFE_INTEGER),legacy:n(r.legacy,3),issued,extraWood,reserved:safeReserved,expeditionReserved:Math.min(safeReserved,n(r.expeditionReserved,80)),...(target?{target}:{})};
}
