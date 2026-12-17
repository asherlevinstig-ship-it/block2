import {readLeisureDemand,type LeisureDemand} from './leisure-demand';
export type CivicKind='path'|'village-square'|'bench'|'garden'|'lantern';
export type CivicTask={key:string;kind:CivicKind;x:number;z:number;rotation:number;tiles:{x:number;z:number}[];gold:number;wood:number;stone:number;work:number;queuedAt:number;reason:string};
export type StewardPublicWorks={demand?:LeisureDemand;nextAt:number;task?:CivicTask;done:string[];events:{at:number;text:string}[]};
const kinds:CivicKind[]=['path','village-square','bench','garden','lantern'];
const integer=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=max;
export function readStewardPublicWorks(raw:unknown):StewardPublicWorks|undefined{
 const r=raw as any;if(!r||typeof r!=='object')return;const t=r.task;
 const valid=t&&typeof t.key==='string'&&t.key.length<100&&kinds.includes(t.kind)&&Number.isInteger(t.x)&&Math.abs(t.x)<83&&Number.isInteger(t.z)&&t.z>=628&&t.z<=772&&[0,1,2,3].includes(t.rotation)&&['gold','wood','stone','work','queuedAt'].every(k=>integer(t[k],k==='queuedAt'?Number.MAX_SAFE_INTEGER:k==='work'?3:40));
 return {...(readLeisureDemand(r.demand)?{demand:readLeisureDemand(r.demand)}:{}),nextAt:integer(r.nextAt)?r.nextAt:0,done:Array.isArray(r.done)?r.done.filter((v:unknown)=>typeof v==='string'&&v.length<100).slice(-64):[],events:Array.isArray(r.events)?r.events.filter((e:any)=>integer(e?.at)&&typeof e.text==='string').slice(-5).map((e:any)=>({at:e.at,text:e.text.slice(0,160)})):[],...(valid?{task:{key:t.key,kind:t.kind,x:t.x,z:t.z,rotation:t.rotation,gold:t.gold,wood:t.wood,stone:t.stone,work:t.work,queuedAt:t.queuedAt,reason:typeof t.reason==='string'?t.reason.slice(0,100):'',tiles:(Array.isArray(t.tiles)?t.tiles:[]).filter((p:any)=>Number.isInteger(p?.x)&&Number.isInteger(p?.z)&&p.x%2===0&&p.z%2===0&&Math.abs(p.x)<83&&p.z>=628&&p.z<=772).slice(0,32).map((p:any)=>({x:p.x,z:p.z}))}}:{})};
}
