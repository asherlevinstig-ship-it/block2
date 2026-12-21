import {frontierCamp} from './frontier-model';
import {transforming} from './transformation-model';
import {wolfForm} from './familiar-model';
import {islandDeparture} from './personal-island';
import {airshipStops} from './airship';
import {isSatelliteView,type WorldKingdom} from './kingdom-atlas';
export const ferryEpoch=Date.UTC(2026,0,1),ferryDwell=14000,ferryClimb=2200,ferryCapacity=12;
export const starterMooring={x:islandDeparture.x,z:islandDeparture.z};
export type FerryStop={id:string;name:string;x:number;z:number;y:number};
export type FerryBerth=FerryStop&{berthX:number;berthZ:number};
export type FerryRoute={id:string;a:FerryBerth;b:FerryBerth;legMs:number;offsetMs:number};
export type FerryPassenger={vesselId:string;seat:number;from:string;to:string;boardedAt:number};
export type FerryNetwork={routes:FerryRoute[];passengers:Record<string,FerryPassenger>;selfId?:string;homeId?:string};
export const hearthgateMooring:FerryStop={id:'hearthgate',name:'Hearthgate',x:airshipStops[0].x,z:airshipStops[0].z,y:3.2};
export function kingdomMooring(k:{id:string;name:string;x:number;z:number}):FerryStop{return {id:k.id,name:k.name,x:k.x+starterMooring.x,z:k.z+starterMooring.z-700,y:10.2};}
function hash(text:string){let n=2166136261;for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
/** New islands attach to their nearest older neighbour. Existing links and schedules stay stable. */
export function buildFerryRoutes(kingdoms:WorldKingdom[],frontier=false):FerryRoute[]{const sorted=kingdoms.filter(k=>!isSatelliteView(k)).sort((a,b)=>a.slot-b.slot||a.id.localeCompare(b.id)),routes:FerryRoute[]=[],counts=new Map<string,number>();const berth=(s:FerryStop):FerryBerth=>{const i=counts.get(s.id)??0;counts.set(s.id,i+1);const offsets=[[10,0],[-10,0],[0,12],[0,-12]],p=offsets[i%4];return {...s,berthX:s.x+p[0]*(1+Math.floor(i/4)),berthZ:s.z+p[1]*(1+Math.floor(i/4))};};
 for(let i=0;i<sorted.length;i++){const child=sorted[i],previous=sorted.slice(0,i).sort((a,b)=>Math.hypot(a.x-child.x,a.z-child.z)-Math.hypot(b.x-child.x,b.z-child.z)||a.slot-b.slot),a=berth(previous.length?kingdomMooring(previous[0]):hearthgateMooring),b=berth(kingdomMooring(child)),id='kingdom-line:'+a.id+':'+b.id,legMs=2*ferryClimb+Math.ceil(Math.max(6000,Math.hypot(b.berthX-a.berthX,b.berthZ-a.berthZ)/28*1000));routes.push({id,a,b,legMs,offsetMs:hash(id)%(2*(ferryDwell+legMs))});}
 for(const island of kingdoms.filter(isSatelliteView)){
  const home=sorted.find(k=>k.id===island.satelliteOf);
  if(!home)continue;
  const a=berth(kingdomMooring(home)),b=berth(kingdomMooring(island)),id='island-line:'+island.id;
  const legMs=2*ferryClimb+Math.ceil(Math.max(6000,Math.hypot(b.berthX-a.berthX,b.berthZ-a.berthZ)/28*1000));
  routes.push({id,a,b,legMs,offsetMs:hash(id)%(2*(ferryDwell+legMs))});
 }if(frontier){const a={...hearthgateMooring,berthX:hearthgateMooring.x+12,berthZ:hearthgateMooring.z},b={...frontierCamp,berthX:frontierCamp.x-9,berthZ:frontierCamp.z},id='frontier-line:elderwild',legMs=2*ferryClimb+Math.ceil(Math.hypot(b.berthX-a.berthX,b.berthZ-a.berthZ)/28*1000);routes.push({id,a,b,legMs,offsetMs:hash(id)%(2*(ferryDwell+legMs))});}return routes;}
export function ferryName(route:FerryRoute,variant:number){return ['Skylark','Wayfarer','Cloudfinch','Windrose'][hash(route.id)%4]+(variant?' II':' I');}
export function ferryVesselId(route:FerryRoute,variant:number){return route.id+'#'+variant;}
export function findFerry(routes:FerryRoute[],id:string){for(const route of routes)for(const variant of [0,1])if(ferryVesselId(route,variant)===id)return {route,variant};}
const clamp=(n:number)=>Math.max(0,Math.min(1,n)),smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t);};
export function ferryAt(route:FerryRoute,variant:number,now:number){const half=ferryDwell+route.legMs,cycle=2*half,phase=((now-ferryEpoch+route.offsetMs+variant*half)%cycle+cycle)%cycle,reverse=phase>=half,legPhase=reverse?phase-half:phase,from=reverse?route.b:route.a,to=reverse?route.a:route.b,docked=legPhase<ferryDwell,elapsed=legPhase-ferryDwell,progress=smooth((elapsed-ferryClimb)/(route.legMs-2*ferryClimb)),cruise=Math.max(route.a.y,route.b.y)+28,flightY=elapsed<ferryClimb?from.y+(cruise-from.y)*smooth(elapsed/ferryClimb):elapsed>route.legMs-ferryClimb?cruise+(to.y-cruise)*smooth((elapsed-route.legMs+ferryClimb)/ferryClimb):cruise,heading=Math.atan2(to.berthX-from.berthX,to.berthZ-from.berthZ)*180/Math.PI;
 return {id:ferryVesselId(route,variant),routeId:route.id,docked,stopId:docked?from.id:undefined,nextStopId:to.id,from,to,x:docked?from.berthX:from.berthX+(to.berthX-from.berthX)*progress,z:docked?from.berthZ:from.berthZ+(to.berthZ-from.berthZ)*progress,y:docked?from.y:flightY,heading,departureAt:docked?now+ferryDwell-legPhase:now-elapsed,arrivalAt:docked?now+ferryDwell-legPhase+route.legMs:now+route.legMs-elapsed};}
export function ferrySeat(pose:ReturnType<typeof ferryAt>,seat:number){const side=seat%2?.85:-.85,along=-2.7+Math.floor(seat/2)*.95,a=pose.heading*Math.PI/180;return {x:pose.x+Math.cos(a)*side+Math.sin(a)*along,z:pose.z-Math.sin(a)*side+Math.cos(a)*along,y:pose.y,heading:pose.heading};}
export function ferryStops(routes:FerryRoute[]){return [...new Map(routes.flatMap(r=>[r.a,r.b]).map(s=>[s.id,s])).values()];}
export function nextFerryHop(routes:FerryRoute[],from:string,to:string){if(from===to)return;const queue=[from],seen=new Set([from]),previous=new Map<string,{from:string;route:FerryRoute}>();for(let i=0;i<queue.length;i++)for(const route of routes){const next=route.a.id===queue[i]?route.b.id:route.b.id===queue[i]?route.a.id:undefined;if(!next||seen.has(next))continue;seen.add(next);previous.set(next,{from:queue[i],route});if(next===to){let step=to;while(previous.get(step)?.from!==from)step=previous.get(step)!.from;return {route:previous.get(step)!.route,to:step,transfers:(()=>{let n=0,p=to;while(p!==from){n++;p=previous.get(p)!.from;}return n-1;})()};}queue.push(next);}}
export function ferryDeparture(routes:FerryRoute[],from:string,to:string,now:number){const hop=nextFerryHop(routes,from,to);if(!hop)return;const choices=[0,1].map(variant=>{const pose=ferryAt(hop.route,variant,now);let arrivalAt=now;if(pose.stopId!==from){if(pose.nextStopId===from)arrivalAt=pose.arrivalAt;else arrivalAt=pose.arrivalAt+ferryDwell+hop.route.legMs;}const canBoard=pose.stopId===from&&pose.departureAt-now>=800;if(pose.stopId===from&&!canBoard)arrivalAt=pose.departureAt+2*hop.route.legMs+ferryDwell;return {...hop,pose,variant,arrivalAt,canBoard,departureAt:canBoard?pose.departureAt:arrivalAt+ferryDwell};});return choices.sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];}
export function ferryBoardingBlock(h:{x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree:string;hitAt:number;swingAt?:number;powers?:string;combatLoot?:string},pose:ReturnType<typeof ferryAt>,now:number){if(transforming(h,now)||wolfForm(h,now))return 'Return to human form before boarding.';if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return 'Finish your activity and approach the mooring on foot.';if(h.hitAt>0&&now-h.hitAt<4500||h.swingAt&&now-h.swingAt<1200)return 'Get clear of combat before boarding.';if(!pose.docked||pose.departureAt-now<800)return 'This ferry has departed. Wait for the next arrival.';if(Math.hypot(h.x-pose.from.x,h.z-pose.from.z)>6)return 'Walk to the public mooring to board.';return '';}

/** NPC side lanes stay inside the deck and clear of the player seat rows. */
export function ferryNpcSeat(pose:ReturnType<typeof ferryAt>,index:number){const slot=Math.max(0,Math.min(15,Math.floor(index))),side=slot%2?1.65:-1.65,along=-3.6+Math.floor(slot/2)*.9,a=pose.heading*Math.PI/180;return {x:pose.x+Math.cos(a)*side+Math.sin(a)*along,z:pose.z-Math.sin(a)*side+Math.cos(a)*along,y:pose.y,heading:pose.heading};}
