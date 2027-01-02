import type {IslandDevelopment} from './island-development';

export type ProtectedLand={id:number;x:number;z:number;w:number;d:number};
export const stewardSiteReasons=['housing','essentials','demand','direction','values'] as const;
export type StewardSiteChoice={id:string;x:number;z:number;rotation:number;at:number;reason?:typeof stewardSiteReasons[number]};
export type StewardSiting={automatic:boolean;sequence:number;protected:ProtectedLand[];last?:StewardSiteChoice;sites?:StewardSiteChoice[];blocked?:{id:string;at:number}};
export const protectedLandLimit=12;
const integer=(v:unknown)=>typeof v==='number'&&Number.isSafeInteger(v);
export function readStewardSiting(raw:unknown):StewardSiting|undefined{
 const r=raw as Partial<StewardSiting>|undefined;if(!r||typeof r!=='object')return;
 const seen=new Set<number>(),protectedAreas:ProtectedLand[]=[];
 for(const p of Array.isArray(r.protected)?r.protected.slice(0,protectedLandLimit):[]){
  if(!p||!integer(p.id)||p.id<1||p.id>1e9||seen.has(p.id)||!integer(p.x)||!integer(p.z)||Math.abs(p.x)>120||p.z<580||p.z>820||!integer(p.w)||!integer(p.d)||p.w<2||p.d<2||p.w>40||p.d>40)continue;
  seen.add(p.id);protectedAreas.push({id:p.id,x:p.x,z:p.z,w:p.w,d:p.d});
 }
 const choice=(v:StewardSiteChoice|undefined):StewardSiteChoice|undefined=>v&&typeof v.id==='string'&&v.id.length<60&&integer(v.x)&&integer(v.z)&&integer(v.rotation)&&v.rotation>=0&&v.rotation<=3&&integer(v.at)&&v.at>0?{id:v.id,x:v.x,z:v.z,rotation:v.rotation,at:v.at,...(stewardSiteReasons.includes(v.reason!)?{reason:v.reason}:{})}:undefined;
 const last=choice(r.last),blocked=r.blocked;const sites=(Array.isArray(r.sites)?r.sites.slice(-16):[]).map(choice).filter((v):v is StewardSiteChoice=>!!v);
 return {automatic:r.automatic!==false,sequence:Math.max(integer(r.sequence)?Math.min(1e9,Math.max(0,r.sequence!)):0,...protectedAreas.map(p=>p.id)),protected:protectedAreas,
  ...(last?{last}:{}),...(sites.length?{sites}:{}),
  ...(blocked&&typeof blocked.id==='string'&&blocked.id.length<60&&integer(blocked.at)&&blocked.at>0?{blocked:{id:blocked.id,at:blocked.at}}:{})};
}
export const automaticStewardPlacement=(d:IslandDevelopment)=>d.steward.siting?.automatic!==false;
/** Reservations constrain automation. The owner can deliberately build here manually. */
export function stewardLandReserved(d:IslandDevelopment,b:{x:number;z:number;w:number;d:number},gap=0){
 return (d.steward.siting?.protected??[]).some(p=>Math.abs(b.x-p.x)<(b.w+p.w)/2+gap&&Math.abs(b.z-p.z)<(b.d+p.d)/2+gap);
}
export function protectedLandBox(from:{x:number;z:number},to:{x:number;z:number}){
 const ax=Math.round(from.x/2)*2,az=Math.round(from.z/2)*2,bx=Math.round(to.x/2)*2,bz=Math.round(to.z/2)*2;
 return {x:(ax+bx)/2,z:(az+bz)/2,w:Math.abs(bx-ax)+2,d:Math.abs(bz-az)+2};
}
