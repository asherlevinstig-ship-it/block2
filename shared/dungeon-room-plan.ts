export const dungeonRoomSockets=[
 {id:'entrance',name:'Entrance',kind:'entrance',x:0,z:264,w:18,d:18},
 {id:'nave',name:'Battle Hall',kind:'battle',x:0,z:235,w:30,d:32},
 {id:'sanctum',name:'Boss Chamber',kind:'boss',x:0,z:191,w:32,d:28},
 {id:'west',name:'Treasure Archive',kind:'treasure',x:-34,z:235,w:14,d:20},
 {id:'east',name:'Battle Crypt',kind:'battle',x:34,z:235,w:14,d:20}
] as const;
export type DungeonRoomId=typeof dungeonRoomSockets[number]['id'];
export const dungeonRoomLinks=[
 {id:'entry-hall',a:'entrance',b:'nave',area:{id:'passage',name:'Vault Approach',x:0,z:253,w:9,d:8}},
 {id:'hall-boss',a:'nave',b:'sanctum',area:{id:'north-passage',name:'Sanctum Approach',x:0,z:212,w:10,d:16}},
 {id:'hall-treasure',a:'nave',b:'west',area:{id:'west-passage',name:'Crystal Passage',x:-22,z:235,w:16,d:8}},
 {id:'hall-crypt',a:'nave',b:'east',area:{id:'east-passage',name:'Sentinel Passage',x:22,z:235,w:16,d:8}}
] as const;
export type DungeonRoomPlan={version:1;rooms:DungeonRoomId[];links:(typeof dungeonRoomLinks[number]['id'])[]};
export function starterDungeonRooms():DungeonRoomPlan{return {version:1,rooms:['entrance','nave','sanctum'],links:['entry-hall','hall-boss']};}
export function readDungeonRooms(raw:unknown):DungeonRoomPlan|undefined{const r=raw as DungeonRoomPlan;if(!r||r.version!==1||!Array.isArray(r.rooms)||!Array.isArray(r.links)||r.rooms.length>5||r.links.length>4||r.rooms.some(id=>!dungeonRoomSockets.some(s=>s.id===id))||r.links.some(id=>!dungeonRoomLinks.some(l=>l.id===id))||new Set(r.rooms).size!==r.rooms.length||new Set(r.links).size!==r.links.length)return;return {version:1,rooms:[...r.rooms],links:[...r.links]};}
export function dungeonRoomProblems(p:DungeonRoomPlan){const missing=['entrance','nave','sanctum'].filter(id=>!p.rooms.includes(id as DungeonRoomId)),visited=new Set<DungeonRoomId>();if(p.rooms.includes('entrance'))visited.add('entrance');for(let n=0;n<5;n++)for(const edge of dungeonRoomLinks)if(p.links.includes(edge.id)&&p.rooms.includes(edge.a)&&p.rooms.includes(edge.b)){if(visited.has(edge.a))visited.add(edge.b);if(visited.has(edge.b))visited.add(edge.a);}const unreachable=p.rooms.filter(id=>!visited.has(id));return {missing,unreachable,unused:p.links.filter(id=>{const e=dungeonRoomLinks.find(e=>e.id===id)!;return !p.rooms.includes(e.a)||!p.rooms.includes(e.b);})};}
export function dungeonRoomReason(p?:DungeonRoomPlan){if(!p)return '';const r=dungeonRoomProblems(p);if(r.missing.length)return 'Place Entrance, Battle Hall and Boss Chamber before opening.';if(r.unreachable.length)return 'Connect '+r.unreachable.map(id=>dungeonRoomSockets.find(s=>s.id===id)!.name).join(' and ')+' to the Entrance.';if(r.unused.length)return 'Remove corridors linked to empty room sockets.';return '';}
export type DungeonFloorArea={id:string;name:string;x:number;z:number;w:number;d:number};
export function dungeonRoomAreas(p:DungeonRoomPlan):DungeonFloorArea[]{return [...dungeonRoomSockets.filter(s=>p.rooms.includes(s.id)).map(s=>({...s})),...dungeonRoomLinks.filter(e=>p.links.includes(e.id)&&p.rooms.includes(e.a)&&p.rooms.includes(e.b)).map(e=>({...e.area}))];}
const cache=new Map<string,DungeonRoomPlan|undefined>();
export function actorDungeonRooms(h:{dungeonRooms?:string}){if(!h.dungeonRooms)return;const key=h.dungeonRooms;if(cache.has(key))return cache.get(key);let p:DungeonRoomPlan|undefined;try{p=readDungeonRooms(JSON.parse(key));}catch{}if(cache.size>=16)cache.clear();cache.set(key,p);return p;}
