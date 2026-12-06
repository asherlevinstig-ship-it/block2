export type DarkProgress={pvpKills:number;evil:number;lastKillAt:number};
const count=(v:unknown,max=1e8)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export function readDarkProgress(raw:unknown):DarkProgress{const r=raw&&typeof raw==='object'?raw as Partial<DarkProgress>:{};const pvpKills=count(r.pvpKills);return {pvpKills,evil:Math.min(pvpKills,count(r.evil)),lastKillAt:count(r.lastKillAt,Number.MAX_SAFE_INTEGER)};}
export const darkAwakeningGoal=3;
export const powerHotkey=(index:number)=>String((index+1)%10);
