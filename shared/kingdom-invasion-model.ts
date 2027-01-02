import type {IslandDevelopment} from './island-development';
import type {ReinforcementMission} from './kingdom-reinforcements-model';
export type InvasionPoint={x:number;z:number};
export type InvasionUnit={heading?:number;resident:string;assignedAt:number;x:number;z:number;swingAt:number;hitAt:number};
export type KingdomInvasion={revision:number;startY?:number;stage:'assembling'|'outbound'|'fighting'|'retreating'|'inbound'|'returned';startedAt:number;phaseAt:number;lastAt:number;departAt:number;arriveAt:number;home:InvasionPoint;landing:InvasionPoint;units:InvasionUnit[];pillarDamage:number;guardDamage:number;injuries:number;result:'advancing'|'breached'|'repelled'|'withdrawn'|'blocked'|'ended';returnedAt?:number};
const point=(p:any)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<1e7&&Math.abs(p.z)<1e7;
const time=(n:any)=>Number.isSafeInteger(n)&&n>=0;
const ids=['willow','meadow','sunrise','brook','cedar','fern','oak','starling'];
export function readInvasion(r:any):KingdomInvasion|undefined{
 if(!r||!['assembling','outbound','fighting','retreating','inbound','returned'].includes(r.stage)||!['advancing','breached','repelled','withdrawn','blocked','ended'].includes(r.result)||!['startedAt','phaseAt','lastAt','departAt','arriveAt'].every(k=>time(r[k]))||!r.startedAt||r.phaseAt<r.startedAt||r.lastAt<r.startedAt||r.arriveAt<=r.departAt||r.arriveAt-r.departAt>600000||!point(r.home)||!point(r.landing)||!Array.isArray(r.units)||r.units.length<1||r.units.length>2)return;
 const units=r.units.filter((u:any,i:number,a:any[])=>ids.includes(u?.resident)&&a.findIndex(v=>v?.resident===u.resident)===i&&time(u.assignedAt)&&u.assignedAt>0&&point(u)&&time(u.swingAt)&&time(u.hitAt));if(units.length!==r.units.length)return;
 const count=(v:any)=>time(v)?Math.min(1e6,v):0;
 return {revision:Number.isSafeInteger(r.revision)&&r.revision>=1&&r.revision<1e9?r.revision:1,...(Number.isFinite(r.startY)&&r.startY>=13&&r.startY<=100?{startY:r.startY}:{}),stage:r.stage,result:r.result,startedAt:r.startedAt,phaseAt:r.phaseAt,lastAt:r.lastAt,departAt:r.departAt,arriveAt:r.arriveAt,home:{...r.home},landing:{...r.landing},units:units.map((u:any)=>({resident:u.resident,assignedAt:u.assignedAt,x:u.x,z:u.z,...(Number.isFinite(u.heading)?{heading:u.heading}:{}),swingAt:u.swingAt,hitAt:u.hitAt})),pillarDamage:count(r.pillarDamage),guardDamage:count(r.guardDamage),injuries:count(r.injuries),...(time(r.returnedAt)&&r.returnedAt>0?{returnedAt:r.returnedAt}:{})};
}
export const invasionPhaseLabel=(m:KingdomInvasion)=>({assembling:'Guards assembling at the dock',outbound:'Invasion airship outbound',fighting:'Fighting at the frontier',retreating:'Guards returning to the airship',inbound:'Invasion airship returning',returned:'Guards returned home'}[m.stage]);
/** A common deployment view, never an allied request or a second saved mission. */
export function invasionDeployment(d:IslandDevelopment,resident:string):ReinforcementMission|undefined{
 const s=d.sieges.outgoing,m=s?.invasion;if(!s||!m||m.stage==='returned'||!m.units.some(u=>u.resident===resident&&d.residents.find(w=>w.id===resident)?.assignedAt===u.assignedAt))return;
 const returning=m.stage==='retreating'||m.stage==='inbound';return {offensive:true,id:s.id+':invasion',token:s.id,siege:s.id,host:s.defender,donor:s.attacker,hostName:s.defenderName,donorName:s.attackerName,requestedAt:m.startedAt,expiresAt:s.endsAt,state:returning?'returning':'sent',guards:m.units.map(u=>({resident:u.resident,assignedAt:u.assignedAt})),departAt:m.departAt,arriveAt:m.arriveAt,from:returning?m.landing:m.home,to:returning?m.home:m.landing};
}

export function invasionShelter(d:IslandDevelopment,now:number){const s=d.sieges.incoming,m=s?.invasion;return s&&m?.stage==='fighting'&&s.outcome==='open'&&now>=s.startsAt&&now<s.endsAt?{id:s.id,at:m.phaseAt}:undefined;}
