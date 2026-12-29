import {actorDungeonRooms} from './dungeon-room-plan';
import {inSanctum} from './sanctum-guardian';
import {dungeonWalkable} from './dungeon-layout';
export const chamberIds=['archive','crypt','sanctum'] as const;
export type ChamberId=typeof chamberIds[number];
export const chamberCaches={archive:{x:-34,z:228,name:'Crystal Archive Cache'},crypt:{x:34,z:242,name:'Sentinel Crypt Cache'},sanctum:{x:0,z:185,name:'Aetherbound Guardian Cache'}};
export const chamberEnemies=[{kind:'vault-revenant' as const,x:34,z:231,health:190},{kind:'vault-archon' as const,x:0,z:191,health:720}];
export const isChamberEnemy=(e:{kind:string})=>e.kind==='vault-wisp'||e.kind==='vault-revenant'||e.kind==='vault-archon';
export const chamberForEnemy=(e:{kind:string}):ChamberId|undefined=>e.kind==='vault-archon'?'sanctum':e.kind==='vault-wisp'?'archive':e.kind==='vault-revenant'?'crypt':undefined;
export const inChamber=(id:ChamberId,p:{x:number;z:number})=>id==='sanctum'?inSanctum(p):(id==='archive'?p.x< -27.4&&p.x> -40.4:p.x>27.4&&p.x<40.4)&&p.z>225.6&&p.z<244.4;
export const chamberAt=(p:{x:number;z:number}):ChamberId|undefined=>chamberIds.find(id=>inChamber(id,p));
export type ChamberState={status:'idle'|'active'|'cleared';startedAt:number;clearedAt:number};
export const newChamberState=():ChamberState=>({status:'idle',startedAt:0,clearedAt:0});

/** Find a route on the real collision grid. Recomputed on request, not every animation frame. */
export function dungeonRoute(from:{x:number;z:number;dungeonRooms?:string},to:{x:number;z:number},unlocked:boolean){
 if(![from.x,from.z,to.x,to.z].every(Number.isFinite))return [];
 const plan=actorDungeonRooms(from);const start={x:Math.round(from.x),z:Math.round(from.z)},end={x:Math.round(to.x),z:Math.round(to.z)};
 const key=(p:{x:number;z:number})=>p.x+','+p.z,queue=[start],previous=new Map<string,string|null>([[key(start),null]]);let found='';
 for(let i=0;i<queue.length&&i<12000;i++){const p=queue[i];if(Math.hypot(p.x-end.x,p.z-end.z)<=1){found=key(p);break;}for(const [dx,dz] of [[0,-1],[1,0],[-1,0],[0,1]]){const q={x:p.x+dx,z:p.z+dz},k=key(q);if(previous.has(k)||!dungeonWalkable(q.x,q.z,unlocked,true,plan)||!dungeonWalkable(p.x+dx*.5,p.z+dz*.5,unlocked,true,plan))continue;previous.set(k,key(p));queue.push(q);}}
 const route:{x:number;z:number}[]=[],seen=new Set<string>();while(found&&!seen.has(found)&&route.length<=12000){seen.add(found);const [x,z]=found.split(',').map(Number);route.unshift({x,z});found=previous.get(found)??'';}return found?[]:route;
}
