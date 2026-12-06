/** Save-safe Light familiar progression. Runtime rules live in kindred-bond.ts. */
export const dawnGrove = {x:124,z:-85,radius:6.5};
export type KindredKind = 'stag'|'fox'|'wolf'|'boar';
export type KindredCommand = {mode:'follow'|'stay'|'help';kind:KindredKind;x:number;z:number;at:number};
export type KindredBond = {
 care:number;offeredAt:number;acceptedAt:number;
 ritual?:{stage:'waiting'|'choice'|'cancelled';kind:KindredKind;at:number;x:number;z:number;hitAt:number};
 command?:KindredCommand;
 lesson?:{stage:'follow'|'stay'|'help'|'done';followAt:number;stayAt:number;helpAt:number;completedAt:number};
};
const num=(n:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
const kind=(k:unknown):k is KindredKind=>['stag','fox','wolf','boar'].includes(String(k));
export function readKindred(raw:unknown):KindredBond|undefined {
 if(!raw||typeof raw!=='object')return;const r=raw as any;
 const b:KindredBond={care:num(r.care,1000000),offeredAt:num(r.offeredAt),acceptedAt:num(r.acceptedAt)};
 const t=r.ritual;if(t&&['waiting','choice','cancelled'].includes(t.stage)&&kind(t.kind)&&num(t.at)>0&&Number.isFinite(t.x)&&Number.isFinite(t.z)&&Math.hypot(t.x-dawnGrove.x,t.z-dawnGrove.z)<=dawnGrove.radius)b.ritual={stage:t.stage,kind:t.kind,at:num(t.at),x:t.x,z:t.z,hitAt:num(t.hitAt)};
 const c=r.command;if(c&&['follow','stay','help'].includes(c.mode)&&kind(c.kind)&&Number.isFinite(c.x)&&Number.isFinite(c.z)&&Math.abs(c.x)<10000&&Math.abs(c.z)<10000&&num(c.at)>0)b.command={mode:c.mode,kind:c.kind,x:c.x,z:c.z,at:num(c.at)};
 const l=r.lesson;if(l&&['follow','stay','help','done'].includes(l.stage))b.lesson={stage:l.stage,followAt:num(l.followAt),stayAt:num(l.stayAt),helpAt:num(l.helpAt),completedAt:num(l.completedAt)};
 return b;
}
export const newKindred=():KindredBond=>({care:0,offeredAt:0,acceptedAt:0});
