import {readCitizenFerryJourney,type CitizenFerryLeg} from './citizen-ferry-journey-model';
export const colonyPurposes=['mining','farming','frontier'] as const;
export type ColonyPurpose=typeof colonyPurposes[number];
export const colonyNames={mining:'Mining colony',farming:'Farming colony',frontier:'Fortified frontier'};
export type ColonyTrip={kind:'settlers'|'supplies'|'goods';startedAt:number;readyAt:number;legs:CitizenFerryLeg[];amount:number};
export type RealmExpansion={seed:number;offeredAt:number;scoutedAt:number;claimedAt:number;purpose?:ColonyPurpose;landing?:{x:number;z:number};waitingWorkers:string[];crew:{id:string;name:string;appearance:number;builder:boolean}[];trip?:ColonyTrip;fundedAt:number;work:number;completedAt:number;nextAt:number;paid:boolean;stock:number;delivered:number;shipments:number;spent:number;enabled:boolean;status:string};
export function colonyLandingReason(seed:number,x:number,z:number,water?:{kind:string;x:number;z:number;rx:number;rz:number}){
 if(!Number.isFinite(x)||!Number.isFinite(z)||x%2||z%2)return 'Choose a spot on the two-metre grid.';
 const edge=Math.hypot(x/55,(z-700)/43);if(edge<.35||edge>.78)return 'Choose clear ground near the island shore.';
 if(water&&water.kind!=='none'&&Math.hypot((x-water.x)/(water.rx+7),(z-water.z)/(water.rz+7))<1)return 'Leave water and its banks clear.';
 if(Math.hypot(x-33,z-716)<11)return 'Leave the public mooring clear.';
 return '';
}
export function readRealmExpansion(r:any):RealmExpansion|undefined{
 const n=(v:any,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
 if(!r||!Number.isInteger(r.seed)||r.seed<0||r.seed>0xffffffff||!n(r.offeredAt))return;
 const purpose=colonyPurposes.includes(r.purpose)?r.purpose:undefined,landing=r.landing&&!colonyLandingReason(r.seed,r.landing.x,r.landing.z)?{x:r.landing.x,z:r.landing.z}:undefined;
 const scoutedAt=n(r.scoutedAt),claimedAt=scoutedAt&&purpose&&landing?n(r.claimedAt):0,seen=new Set<string>(),crew=(Array.isArray(r.crew)?r.crew:[]).slice(0,3).flatMap((c:any)=>{if(typeof c?.id!=='string'||!c.id||c.id.length>96||seen.has(c.id)||typeof c.name!=='string')return [];seen.add(c.id);return [{id:c.id,name:c.name.slice(0,40),appearance:n(c.appearance,255),builder:c.builder===true}];});
 const t=r.trip,legs=readCitizenFerryJourney(t?.legs),trip:ColonyTrip|undefined=legs&&['settlers','supplies','goods'].includes(t.kind)&&n(t.startedAt)&&n(t.readyAt)===legs.at(-1)!.arrivalAt?{kind:t.kind,startedAt:n(t.startedAt),readyAt:n(t.readyAt),legs,amount:n(t.amount,100)}:undefined;
 return {seed:r.seed,offeredAt:n(r.offeredAt),scoutedAt,claimedAt,...(purpose?{purpose}:{}),...(landing?{landing}:{}),waitingWorkers:[...new Set<string>((Array.isArray(r.waitingWorkers)?r.waitingWorkers:[]).filter((id:any)=>typeof id==='string'&&id.length>0&&id.length<=96))].slice(0,3),crew,...(trip?{trip}:{}),fundedAt:n(r.fundedAt),work:n(r.work,6),completedAt:n(r.completedAt),nextAt:n(r.nextAt),paid:r.paid===true,stock:n(r.stock,100),delivered:n(r.delivered,4294967295),shipments:n(r.shipments,1000000),spent:n(r.spent,4294967295),enabled:r.enabled!==false,status:typeof r.status==='string'?r.status.slice(0,180):'Ready to scout.'};
}
