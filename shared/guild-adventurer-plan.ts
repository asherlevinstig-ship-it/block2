import {guildMissionMembers,type GuildMission} from './adventurers-guild-model';
import {elderwild,frontierSites,frontierCamp,frontierHeight,frontierJourneyPoint} from './frontier-model';
import type {IslandDevelopment} from './island-development';
import {islandProjectEntrance} from './island-planning';
import {kingdomOrigin} from './kingdom-atlas';
import {ferryAt,ferryNpcSeat,type FerryRoute} from './kingdom-ferries';
import type {HouseholdCitizen} from './household-citizens-model';
type Point={x:number;z:number};
export type GuildActorPlan={x:number;y:number;z:number;heading:number;phase:string;status:string;motion:'Unarmed_Idle'|'Guard_Attack'|'PickUp'|'Carry_Idle'|'Carry_Walk'|'Walking_A'|'PutDown'|'Interact';cargo:boolean;walk?:{host:string;from:Point;to:Point;fraction:number};report?:string};
type Host={id:string;slot:number;d:IslandDevelopment};
const blend=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t));
/** Presentation from saved times only. No client decisions, rewards, population or extra messages. */
export function guildAdventurerPlan(home:Host,c:HouseholdCitizen,index:number,routes:FerryRoute[],hosts:Host[],at:number):GuildActorPlan|undefined{
 const g=home.d.adventurersGuild,building=home.d.projects.find(p=>p.id==='adventurers-guild'&&p.builtAt),a=c.life?.adventurer;if(!g||!building||!a?.duty)return;
 const origin=kingdomOrigin(home.slot),door=islandProjectEntrance(building),stand={x:door.x+(index%2?1.1:-1.1),z:door.z+Math.floor(index/2)},support=home.d.alliances.support?.defence,help=support?.citizen===c.id?support:undefined,m:GuildMission|undefined=help?{...help,kind:'hunt',target:elderwild.id,targetName:help.hostName,phase:help.resolved?'return':'outward',gold:0,scrap:0}:g.mission&&guildMissionMembers(g.mission).includes(c.id)?g.mission:undefined;
 const pose:GuildActorPlan={x:origin.x+stand.x,y:8,z:origin.z+stand.z-700,heading:180,phase:'idle',status:'Ready for Guild work',motion:'Unarmed_Idle',cargo:false};
 const walk=(host:Host,from:Point,to:Point,fraction:number,status:string,cargo=true)=>{const o=kingdomOrigin(host.slot);return {...pose,x:o.x+blend(from.x,to.x,fraction),z:o.z+blend(from.z,to.z,fraction)-700,phase:'walking',status,motion:cargo?'Carry_Walk' as const:'Walking_A' as const,cargo,walk:{host:host.id,from,to,fraction}};};
 if(!m){if(g.training?.citizen===c.id)return {...pose,phase:'training',status:'Practising in the training yard',motion:'Guard_Attack'};const memory=a.record?.memories.at(-1);if((a.readyAt??0)>at&&memory)return {...pose,phase:'reporting',status:'Reporting back to the Guild',motion:'PutDown',cargo:memory.kind==='clear',report:memory.text};if(a.recoveryUntil>at)return {...pose,phase:'recovering',status:'Recovering from an expedition',motion:'Unarmed_Idle'};return pose;}
 if(at<m.startedAt)return pose;
 if(at<m.startedAt+8000)return {...pose,phase:'preparing',status:'Packing expedition supplies',motion:at<m.startedAt+1800?'PickUp':'Carry_Idle',cargo:true};
 const outward=at<m.arrivalAt,legs=outward?m.outward:m.inward;
 // Destination fieldwork, entry and the walk back to its mooring.
 if(at>=m.arrivalAt&&at<m.inward[0].departureAt-1800){
  if(help){const outward=at<help.resolveAt,t=outward?Math.min(1,(at-help.arrivalAt)/120000):Math.max(0,1-(at-help.resolveAt)/Math.max(1,help.inward[0].departureAt-1800-help.resolveAt)),p={x:blend(frontierCamp.x,help.x,t),z:blend(frontierCamp.z,help.z,t)},working=outward&&t>=1;return {...pose,...p,y:frontierHeight(p.x,p.z),phase:working?'defending':'walking',status:working?'Defending '+help.hostName+' camp':outward?'Walking to allied camp':'Returning to the airship',motion:working?'Guard_Attack':'Walking_A',cargo:false};}
  if(m.target===elderwild.id){const last=m.outward.at(-1)!,route=routes.find(r=>r.id===last.id);if(!route)return;const site=frontierSites.find(s=>s.id===(m.kind==='explore'?'fangwood':m.site))??frontierSites[1];if(at<m.arrivalAt+2000){const seat=ferryNpcSeat(ferryAt(route,last.variant,m.arrivalAt),index+8),t=(at-m.arrivalAt)/2000;return {...pose,x:blend(seat.x,frontierCamp.x,t),y:blend(seat.y,10,t),z:blend(seat.z,frontierCamp.z,t),phase:'disembarking',status:'Landing at Elderwild',motion:'Carry_Walk',cargo:true};}const travel=Math.min(180000,Math.hypot(site.x-frontierCamp.x,site.z-frontierCamp.z)/2*1000),outbound=at<m.resolveAt,fraction=outbound?Math.min(1,(at-m.arrivalAt-2000)/travel):1-(at-m.resolveAt)/Math.max(1,m.inward[0].departureAt-1800-m.resolveAt),p=frontierJourneyPoint(site.id,fraction),working=outbound&&fraction>=1;const offset=m.party?guildMissionMembers(m).indexOf(c.id)*1.2:0;p.x+=offset;return {...pose,...p,y:frontierHeight(p.x,p.z),phase:working?'fieldwork':'walking',status:working?(m.kind==='explore'?'Surveying Elderwild':m.kind==='hunt'?'Hunting in Fangwood':'Searching guarded ruins'):(outbound?'Following the frontier trail':'Returning to Landing Camp'),motion:working?(m.kind==='explore'?'Interact':'Guard_Attack'):'Carry_Walk',cargo:!working};}
  const destination=hosts.find(h=>h.id===m.target),last=m.outward.at(-1)!,route=routes.find(r=>r.id===last.id);if(!destination||!route)return;
  const stop=route.a.id===m.target?route.a:route.b,o=kingdomOrigin(destination.slot),port={x:stop.x-o.x,z:stop.z-o.z+700},gate=destination.d.projects.find(p=>p.id==='dungeon-gate'&&p.builtAt),target=m.kind==='dungeon'&&gate?islandProjectEntrance(gate):{x:0,z:711};
  if(at<m.arrivalAt+2000){const seat=ferryNpcSeat(ferryAt(route,last.variant,m.arrivalAt),index+8),t=(at-m.arrivalAt)/2000;return {...pose,x:blend(seat.x,stop.x,t),y:blend(seat.y,8,t),z:blend(seat.z,stop.z,t),heading:Math.atan2(stop.x-seat.x,stop.z-seat.z)*180/Math.PI,phase:'disembarking',status:'Stepping ashore',motion:'Carry_Walk',cargo:true};}const validVisit=m.kind==='explore'||!!m.run||m.phase==='outward';
  if(!validVisit)return {...pose,x:stop.x,z:stop.z,phase:'waiting',status:'Entry unavailable; waiting for the return ferry',cargo:true,motion:'Carry_Idle'};
  if(at<m.arrivalAt+20000)return walk(destination,port,target,(at-m.arrivalAt-2000)/18000,m.kind==='dungeon'?'Walking to the dungeon entrance':'Exploring the island');
  if(at<m.resolveAt){if(m.kind==='dungeon')return;return {...walk(destination,target,target,1,'Surveying local resources',false),phase:'surveying',motion:'Interact'};}
  return walk(destination,target,port,(at-m.resolveAt)/Math.max(1,m.inward[0].departureAt-1800-m.resolveAt),'Returning to the ferry');
 }
 const leg=legs.find(l=>at<l.arrivalAt)??legs.at(-1)!,route=routes.find(r=>r.id===leg.id);if(!route)return;
 if(at>=leg.arrivalAt){const host=home,stop=route.a.id===leg.to?route.a:route.b,o=kingdomOrigin(host.slot),from={x:stop.x-o.x,z:stop.z-o.z+700};if(at<leg.arrivalAt+2000){const seat=ferryNpcSeat(ferryAt(route,leg.variant,leg.arrivalAt),index+8),t=(at-leg.arrivalAt)/2000;return {...pose,x:blend(seat.x,stop.x,t),y:blend(seat.y,8,t),z:blend(seat.z,stop.z,t),phase:'disembarking',status:'Stepping ashore at home',motion:'Carry_Walk',cargo:true};}return walk(host,from,stand,(at-leg.arrivalAt-2000)/Math.max(1,m.returnAt-leg.arrivalAt-2000),'Bringing the expedition report home');}
 if(at>=leg.departureAt){const seat=ferryNpcSeat(ferryAt(route,leg.variant,at),index+8);return {...pose,...seat,phase:'aboard',status:'Travelling by scheduled ferry',motion:'Carry_Idle',cargo:true};}
 const stop=route.a.id===leg.from?route.a:route.b,fromHost=hosts.find(h=>h.id===leg.from);
 if(at>=leg.departureAt-1800){const seat=ferryNpcSeat(ferryAt(route,leg.variant,at),index+8),t=(at-leg.departureAt+1800)/1800;return {...pose,x:blend(stop.x,seat.x,t),y:blend(8,seat.y,t),z:blend(stop.z,seat.z,t),heading:Math.atan2(seat.x-stop.x,seat.z-stop.z)*180/Math.PI,phase:'boarding',status:'Boarding the ferry',motion:'Carry_Walk',cargo:true};}
 if(outward&&leg===m.outward[0]){const port={x:stop.x-origin.x,z:stop.z-origin.z+700};return walk(home,stand,port,(at-m.startedAt-8000)/Math.max(1,leg.departureAt-1800-m.startedAt-8000),'Leaving for '+m.targetName);}
 // A short transfer stop uses the actual mooring rather than showing a passenger on the next ship early.
 return {...pose,x:stop.x,z:stop.z,phase:'waiting',status:fromHost?'Waiting at '+fromHost.d.visitorAccess.name:'Waiting for the connecting ferry',motion:'Carry_Idle',cargo:true};
}
