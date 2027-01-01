import type {IslandDevelopment} from './island-development';
import {hasIslandBuilding,islandProjectEntrance} from './island-planning';
import {residentPresent} from './kingdom';
export function dragonTradeDock(d:IslandDevelopment){const p=d.projects.find(p=>p.id==='airship-dock'&&hasIslandBuilding(d,'airship-dock'));return p?{...islandProjectEntrance(p),id:'dragon-trade-dock'}:undefined;}
export function dragonTradeNeedsUnloading(d:IslandDevelopment,at:number){const a=d.dragonTradeIncoming;return !!(a?.offeredAt&&!a.readyAt&&at<a.expiresAt&&dragonTradeDock(d));}
/** Called only by the normal resident work engine, after shifts, breaks and wages. */
export function advanceDragonTradeUnloading(d:IslandDevelopment,i:number,at:number){const a=d.dragonTradeIncoming,w=d.residents[i];if(!a||!w||w.job!=='courier'||!d.steward.enabled||!dragonTradeNeedsUnloading(d,at)||!residentPresent(d,i)||w.missedPaydays>=2||at-Math.max(w.assignedAt,w.restedAt??0,a.offeredAt)<8000)return false;a.readyAt=at;a.worker=w.citizen?.name??w.id;return true;}
