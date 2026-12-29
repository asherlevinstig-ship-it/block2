import {dungeonRoomAreas,type DungeonRoomPlan,type DungeonFloorArea} from './dungeon-room-plan';
import {vaultPortalSite} from './vault-island';
import {entranceSealSolid,entranceCache} from './vault-entrance';
export const dungeon={x:0,z:225,name:'The Aether Vault',w:82,d:96};
export const dungeonGate={x:vaultPortalSite.x,z:vaultPortalSite.z+2.7,radius:3.5};
export const dungeonReturn={x:vaultPortalSite.x,z:vaultPortalSite.z+6.5};
export const dungeonExit={x:0,z:270,radius:3.2};
export const dungeonSpawn={x:0,z:262};
export const dungeonAreas=[
 {id:'entrance',name:'Entrance Hall',x:0,z:264,w:18,d:18},
 {id:'passage',name:'Vault Approach',x:0,z:253,w:9,d:8},
 {id:'nave',name:'Hall of the Ancients',x:0,z:235,w:30,d:32},
 {id:'west-passage',name:'Crystal Passage',x:-22,z:235,w:16,d:8},
 {id:'west',name:'The Crystal Archive',x:-34,z:235,w:14,d:20},
 {id:'east-passage',name:'Sentinel Passage',x:22,z:235,w:16,d:8},
 {id:'east',name:'The Sentinel Crypt',x:34,z:235,w:14,d:20},
 {id:'north-passage',name:'Sanctum Approach',x:0,z:212,w:10,d:16},
 {id:'sanctum',name:'The Sealed Sanctum',x:0,z:191,w:32,d:28}
] as const;
export const inDungeon=(x:number,z:number)=>Math.abs(x)<50&&z>170&&z<280;
export const dungeonFloor=(x:number,z:number,plan?:DungeonRoomPlan)=>(plan?dungeonRoomAreas(plan):dungeonAreas).some(a=>Math.abs(x-a.x)<=a.w/2&&Math.abs(z-a.z)<=a.d/2);
export const dungeonArea=(x:number,z:number)=>[...dungeonAreas].reverse().find(a=>Math.abs(x-a.x)<=a.w/2&&Math.abs(z-a.z)<=a.d/2);
export const dungeonPillars=[...[-10,10].flatMap(x=>[225,235,245].map(z=>({x,z}))),...[-11,11].flatMap(x=>[184,197].map(z=>({x,z})))];
export const dungeonCrystals=[{x:-37,z:229},{x:-37,z:241},{x:-31,z:227}];
export const dungeonStatues=[{x:37,z:228},{x:37,z:242},{x:0,z:181}];
export const dungeonCacheProps=[{...entranceCache,w:1.8,d:1.2},{x:-34,z:228,w:1.8,d:1.2},{x:34,z:242,w:1.8,d:1.2},{x:38,z:231,w:2,d:3.2}];
export const dungeonArches=[{x:0,z:254,w:9,yaw:0},{x:-23,z:235,w:8,yaw:90},{x:23,z:235,w:8,yaw:90},{x:0,z:213,w:10,yaw:0}];
export const vaultSeals=[{x:-18,z:235,yaw:90,w:8},{x:18,z:235,yaw:90,w:8},{x:0,z:216,yaw:0,w:10}];
export function vaultSealSolid(x:number,z:number){return vaultSeals.some(g=>g.yaw===90?Math.abs(x-g.x)<.85&&Math.abs(z-g.z)<g.w/2+.4:Math.abs(z-g.z)<.85&&Math.abs(x-g.x)<g.w/2+.4);}
export function dungeonWalkable(x:number,z:number,unlocked=true,entranceOpen=true,plan?:DungeonRoomPlan){
 if(!entranceOpen&&entranceSealSolid(x,z))return false;
 if(!unlocked&&vaultSealSolid(x,z))return false;
 if(!Number.isFinite(x)||!Number.isFinite(z))return false;
 const areas=plan?dungeonRoomAreas(plan):dungeonAreas;for(let i=0;i<8;i++){const angle=i*Math.PI/4,px=x+Math.cos(angle)*.44,pz=z+Math.sin(angle)*.44;if(!areas.some(a=>Math.abs(px-a.x)<=a.w/2&&Math.abs(pz-a.z)<=a.d/2))return false;}
 if(dungeonArches.some(a=>{const along=a.yaw?z-a.z:x-a.x,across=a.yaw?x-a.x:z-a.z;return Math.abs(across)<.85&&Math.abs(along)>a.w*.30&&Math.abs(along)<a.w/2+.4;}))return false;
 if(dungeonCacheProps.some(p=>Math.abs(x-p.x)<p.w/2+.25&&Math.abs(z-p.z)<p.d/2+.25))return false;
 if(dungeonPillars.some(p=>Math.abs(x-p.x)<.95&&Math.abs(z-p.z)<.95))return false;
 if(dungeonCrystals.some(p=>Math.hypot(x-p.x,z-p.z)<1.55))return false;
 if(dungeonStatues.some(p=>Math.abs(x-p.x)<1.15&&Math.abs(z-p.z)<1.15))return false;
 return !(Math.abs(x)<3.1&&Math.abs(z-185)<1.9);
}
// One shared floor union supplies both the artist's floor tiles and the physical perimeter.
export function buildDungeonGeometry(areas:readonly DungeonFloorArea[]){
const dungeonFloor=(x:number,z:number)=>areas.some(a=>Math.abs(x-a.x)<=a.w/2&&Math.abs(z-a.z)<=a.d/2);
const cells=new Set<string>();for(let z=177;z<273;z++)for(let x=-41;x<41;x++)if(dungeonFloor(x+.5,z+.5))cells.add(x+','+z);
const dungeonFloorTiles:{x:number;z:number;w:number;d:number}[]=[];
const used=new Set<string>();for(let z=177;z<273;z++)for(let x=-41;x<41;x++){if(!cells.has(x+','+z)||used.has(x+','+z))continue;let w=1,d=1;while(w<5&&cells.has((x+w)+','+z)&&!used.has((x+w)+','+z))w++;while(d<5&&Array.from({length:w},(_,i)=>cells.has((x+i)+','+(z+d))&&!used.has((x+i)+','+(z+d))).every(Boolean))d++;for(let j=0;j<d;j++)for(let i=0;i<w;i++)used.add((x+i)+','+(z+j));dungeonFloorTiles.push({x:x+w/2,z:z+d/2,w,d});}
const edges=new Map<string,number[]>();for(const key of cells){const [x,z]=key.split(',').map(Number);for(const [dx,dz,axis,line,along] of [[-1,0,0,x,z],[1,0,0,x+1,z],[0,-1,1,z,x],[0,1,1,z+1,x]])if(!cells.has((x+dx)+','+(z+dz))){const id=axis+':'+line,values=edges.get(id)??[];values.push(along);edges.set(id,values);}}
const dungeonWalls:{x:number;z:number;length:number;yaw:number}[]=[];
for(const [key,values] of edges){const [axis,line]=key.split(':').map(Number),sorted=values.sort((a,b)=>a-b);for(let i=0;i<sorted.length;){let length=1;while(length<4&&sorted[i+length]===sorted[i]+length)length++;dungeonWalls.push({x:axis===0?line:sorted[i]+length/2,z:axis===0?sorted[i]+length/2:line,length,yaw:axis===0?90:0});i+=length;}}

return {areas,tiles:dungeonFloorTiles,walls:dungeonWalls};}
const legacyGeometry=buildDungeonGeometry(dungeonAreas);export const dungeonFloorTiles=legacyGeometry.tiles,dungeonWalls=legacyGeometry.walls;

const roomGeometryCache=new Map<string,ReturnType<typeof buildDungeonGeometry>>();
export function dungeonGeometry(plan?:DungeonRoomPlan){if(!plan)return legacyGeometry;const key=JSON.stringify(plan);let geometry=roomGeometryCache.get(key);if(!geometry){geometry=buildDungeonGeometry(dungeonRoomAreas(plan));if(roomGeometryCache.size>=8)roomGeometryCache.clear();roomGeometryCache.set(key,geometry);}return geometry;}
