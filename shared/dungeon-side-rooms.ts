import type {DungeonSnapshot} from './kingdom-dungeon-model';
export const dungeonSideRooms=[{id:'archive',bit:1,name:'Crystal Archive',gold:12,scrap:2,benefit:'20-point Guardian ward',objective:'Restore three memory seals. Dodge the moving pulse lanes.'},{id:'crypt',bit:2,name:'Sentinel Crypt',gold:18,scrap:3,benefit:'+15% damage against the Guardian',objective:'Defeat the armoured Champion. Strike during its recovery.'}] as const;
export const readDungeonSideRooms=(v:unknown)=>Number.isInteger(v)&&Number(v)>=0&&Number(v)<=3?Number(v):0;
export function dungeonSideLoot(mask:unknown){const rooms=dungeonSideRooms.filter(r=>(readDungeonSideRooms(mask)&r.bit)!==0);return {rooms,gold:rooms.reduce((n,r)=>n+r.gold,0),scrap:rooms.reduce((n,r)=>n+r.scrap,0)};}
/** Add earned treasure to one clear pool; the same host share and party split still apply. */
export function dungeonSideTerms(snapshot:DungeonSnapshot,mask:unknown):DungeonSnapshot{const bonus=dungeonSideLoot(mask);return {...snapshot,gold:snapshot.gold+bonus.gold,scrap:snapshot.scrap+bonus.scrap};}
