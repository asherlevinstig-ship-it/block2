import type {DungeonSnapshot} from './kingdom-dungeon-model';
export type DungeonShardStack={dungeon:string;name:string;count:number};
export type DungeonShardChallenge={dungeon:string;kind:'empowered'};
export const isDungeonShardId=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{24}$/.test(v);
export function readDungeonShards(raw:unknown):DungeonShardStack[]{if(!Array.isArray(raw))return [];const seen=new Set<string>();return raw.slice(0,32).flatMap(v=>{if(!v||!isDungeonShardId(v.dungeon)||seen.has(v.dungeon)||!Number.isInteger(v.count)||v.count<1||v.count>99)return [];seen.add(v.dungeon);return [{dungeon:v.dungeon,name:typeof v.name==='string'?v.name.slice(0,40):'Dungeon',count:v.count}];});}
export function readDungeonShardChallenge(v:any):DungeonShardChallenge|undefined{return v?.kind==='empowered'&&isDungeonShardId(v.dungeon)?{dungeon:v.dungeon,kind:'empowered'}:undefined;}
export function earnDungeonShard(book:{dungeonShards?:DungeonShardStack[]},dungeon:string|undefined,name:string){if(!isDungeonShardId(dungeon))return false;const rows=book.dungeonShards??=[],stack=rows.find(s=>s.dungeon===dungeon);if(stack){if(stack.count>=99)return false;stack.count++;}else{if(rows.length>=32)return false;rows.push({dungeon,name:name.slice(0,40),count:1});}book.dungeonShards=rows;return true;}
export function spendDungeonShard(book:{dungeonShards?:DungeonShardStack[]},dungeon:string){const s=book.dungeonShards?.find(s=>s.dungeon===dungeon&&s.count>0);if(!s)return false;s.count--;book.dungeonShards=book.dungeonShards!.filter(s=>s.count>0);return true;}
export function dungeonShardTerms(s:DungeonSnapshot,dungeon:string):DungeonSnapshot{return {...s,source:dungeon,shard:{dungeon,kind:'empowered'},damage:s.damage*1.25};}
export const dungeonShardRules='Empowered: enemies deal 25% more damage · 10-minute limit · Better equipment table · One roll, no guaranteed rare.';
