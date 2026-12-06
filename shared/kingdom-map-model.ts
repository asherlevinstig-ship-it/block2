import {ferryDeparture,ferryStops,type FerryNetwork,type FerryRoute} from './kingdom-ferries';
import {publicAllied} from './kingdom-alliance-model';
export type PublicFrontierConflict={id:string;attacker:string;defender:string;parcel:string;startsAt:number;endsAt:number;outcome:string;captureUntil?:number;occupationUntil?:number};
export function mapConflictPhase(c:PublicFrontierConflict|undefined,now:number){return !c?'none':c.outcome==='occupied'&&c.occupationUntil&&now<c.occupationUntil?'occupied':c.outcome==='breached'&&c.captureUntil&&now<c.captureUntil?'capture':c.outcome==='open'&&now<c.startsAt?'warning':c.outcome==='open'&&now<c.endsAt?'active':'none';}
export function mapRelationship(own:{id:string;allies?:string[]}|undefined,k:{id:string;allies?:string[]}){return own?.id===k.id?'own':publicAllied(own,k)?'ally':k.id==='hearthgate'?'capital':'other';}
export function ferryJourney(network:FerryNetwork,from:string,to:string,now:number){
 const stops=ferryStops(network.routes);if(!stops.some(s=>s.id===from)||!stops.some(s=>s.id===to))return;
 if(from===to)return {from,to,legs:[] as {from:string;to:string;route:FerryRoute;vesselId:string;departureAt:number;arrivalAt:number}[],arrivalAt:now,transfers:0};
 const adjacent=new Map<string,{id:string;route:FerryRoute}[]>();for(const route of network.routes){for(const [a,b]of [[route.a.id,route.b.id],[route.b.id,route.a.id]]){const links=adjacent.get(a)??[];links.push({id:b,route});adjacent.set(a,links);}}
 const queue=[from],previous=new Map<string,{from:string;route:FerryRoute}>(),seen=new Set([from]);
 for(let i=0;i<queue.length&&!seen.has(to);i++)for(const next of adjacent.get(queue[i])??[]){if(seen.has(next.id))continue;seen.add(next.id);previous.set(next.id,{from:queue[i],route:next.route});queue.push(next.id);}
 if(!seen.has(to))return;const path:{from:string;to:string;route:FerryRoute}[]=[];let step=to;while(step!==from){const edge=previous.get(step)!;path.unshift({from:edge.from,to:step,route:edge.route});step=edge.from;}
 let at=now;const legs=path.map((edge,i)=>{const departure=ferryDeparture([edge.route],edge.from,edge.to,at)!;const arrivalAt=departure.departureAt+edge.route.legMs;const leg={...edge,vesselId:departure.pose.id,departureAt:departure.departureAt,arrivalAt};at=arrivalAt+2000;return leg;});
 return {from,to,legs,arrivalAt:legs.at(-1)!.arrivalAt,transfers:Math.max(0,legs.length-1)};
}
export function chartPoint(point:{x:number;z:number},camera:{x:number;z:number;zoom:number},width:number,height:number){return {x:width/2+(point.x-camera.x)*camera.zoom,y:height/2+(point.z-camera.z)*camera.zoom};}
export function chartWorld(point:{x:number;y:number},camera:{x:number;z:number;zoom:number},width:number,height:number){return {x:camera.x+(point.x-width/2)/camera.zoom,z:camera.z+(point.y-height/2)/camera.zoom};}
