export type RaidPoint={x:number;z:number};
export type RaidMember={dead:boolean;escaped:boolean;looted:boolean;wood:number;stone:number};
export type KingdomRaid={id:string;phase:'approach'|'landing'|'raiding'|'retreat'|'finished';startedAt:number;phaseAt:number;nextAt:number;landing:RaidPoint;target:RaidPoint;shipHealth:number;members:RaidMember[];message:string;lostWood:number;lostStone:number};
export type RaidView=KingdomRaid&{kingdom:string;name:string;origin:RaidPoint;shipIndex:number;indices:number[]};
const integer=(v:any,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const point=(p:any)=>p&&Number.isFinite(p.x)&&Math.abs(p.x)<83&&Number.isFinite(p.z)&&p.z>=628&&p.z<=772;
export function readKingdomRaid(r:any):KingdomRaid|undefined{
 if(!r||typeof r.id!=='string'||r.id.length>80||!['approach','landing','raiding','retreat','finished'].includes(r.phase)||!point(r.landing)||!point(r.target)||!['startedAt','phaseAt','nextAt','shipHealth','lostWood','lostStone'].every(k=>integer(r[k],k==='shipHealth'?180:k.startsWith('lost')?20:Number.MAX_SAFE_INTEGER))||!Array.isArray(r.members)||r.members.length!==3)return;
 if(!r.members.every((m:any)=>typeof m.dead==='boolean'&&typeof m.escaped==='boolean'&&integer(m.wood,4)&&integer(m.stone,1)))return;
 return {id:r.id,phase:r.phase,startedAt:r.startedAt,phaseAt:r.phaseAt,nextAt:r.nextAt,landing:{...r.landing},target:{...r.target},shipHealth:r.shipHealth,members:r.members.map((m:any)=>({dead:m.dead,escaped:m.escaped,looted:m.looted===true,wood:m.wood,stone:m.stone})),message:String(r.message??'').slice(0,140),lostWood:r.lostWood,lostStone:r.lostStone};
}
export function raidShelter(r:KingdomRaid|undefined,at:number){return !!r&&at>=r.phaseAt&&at<r.phaseAt+300000&&['landing','raiding','retreat'].includes(r.phase);}
export function raidShipPose(r:KingdomRaid,origin:RaidPoint,now:number){const end={x:origin.x+r.landing.x,z:origin.z+r.landing.z-700},out={x:end.x+64,z:end.z+36};const phase=r.phase==='approach'?Math.min(1,Math.max(0,(now-r.phaseAt)/45000)):r.phase==='retreat'?1-Math.min(1,Math.max(0,(now-r.phaseAt-18000)/12000)):1;return {x:out.x+(end.x-out.x)*phase,z:out.z+(end.z-out.z)*phase,y:12+(1-phase)*17,heading:Math.atan2(end.x-out.x,end.z-out.z)*180/Math.PI+(r.phase==='retreat'?180:0)};}
