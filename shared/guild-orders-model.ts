export type GuildOrderMode='cards'|'explore'|'earn'|'train';
export type GuildOrders={sharedTeams?:true;enabled:boolean;mode:GuildOrderMode;risk:'controlled'|'adventurous';limit:number;spent:number;windowAt:number;nextAt:number;reason:string};
export const guildBudgetWindow=3600000;
export function readGuildOrders(r:any):GuildOrders|undefined{
 if(!r||!['cards','explore','earn','train'].includes(r.mode)||!['controlled','adventurous'].includes(r.risk)||!Number.isSafeInteger(r.limit)||r.limit<0||r.limit>10000)return;
 const n=(v:any)=>Number.isSafeInteger(v)&&v>=0?v:0;
 return {...(r.sharedTeams===true?{sharedTeams:true as const}:{}),enabled:r.enabled===true,mode:r.mode,risk:r.risk,limit:r.limit,spent:Math.min(10000,n(r.spent)),windowAt:n(r.windowAt),nextAt:n(r.nextAt),reason:typeof r.reason==='string'?r.reason.slice(0,240):''};
}
export function currentGuildBudget(o:GuildOrders,at:number){return at>=o.windowAt+guildBudgetWindow?{...o,windowAt:at,spent:0}: {...o};}

/** Automatic expeditions leave a small meal stock for people at home. */
export const guildHomeMealReserve=2;
