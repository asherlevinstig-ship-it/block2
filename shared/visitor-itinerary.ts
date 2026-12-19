import {visitorWalkingPath} from './visitor-square';
import {publicBenchSeats} from './island-social';
import {publicLeisureSeats} from './resident-public-life';
import {innPoint} from './kingdom-inn';
import type {IslandDevelopment} from './island-development';
import {capitalTailorRoute,tailorWalk,visitorShopPoint,visitorWalk,type CapitalVisit} from './capital-visitors';
import {migrationPoint} from './kingdom';import {pointOnResidentPath} from './resident-navigation';
type Point={x:number;z:number};
const length=(path:Point[])=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(p.x-path[i].x,p.z-path[i].z),0);
const path=visitorWalkingPath;
export function visitorItinerary(d:IslandDevelopment,t:CapitalVisit){const dock=migrationPoint(d),target=visitorShopPoint(d,t.store,t.id)??dock,outward=path(d,dock,target)??[dock],shop=outward.at(-1)!,direct=[...outward].reverse(),project=d.projects.find(p=>p.id===t.store),browseHeading=project?Math.atan2(project.x-shop.x,project.z-shop.z)*180/Math.PI:0;const room=t.lodging&&innPoint(d),lodge=room?{point:room,to:path(d,t.square??shop,room),back:path(d,room,dock)}:undefined;const square=t.square?{to:path(d,shop,t.square),back:path(d,t.square,dock)}:undefined;if(t.tailor){
  return {outward,direct,browseHeading,reachable:outward.length>1,tailorRoute:capitalTailorRoute(d,t.id)};
 }
 if(square)return {square,lodge,outward,direct,browseHeading,reachable:outward.length>1};let stop:Point&{heading:number;kind:string;id:string}|undefined;
 if(t.leisure&&t.leisure!=='none'&&t.outcome==='bought'){
 const benches=d.decor.filter(p=>(p.kind==='bench'||p.kind==='heartwood-bench'||p.kind==='oak-bench'||p.kind==='royal-bench'||p.kind==='residents-square')&&p.placedAt<=t.arrivalAt),reserved=new Set(d.residents.flatMap((w,i)=>w.present&&d.cottages[i]?.builtAt>0&&d.cottages[i].wood>=20&&w.job==='rest'&&benches.length?[benches[i%benches.length].id]:[])),available=benches.filter(b=>!reserved.has(b.id)),rank=d.visitors.active.filter(v=>v.id<t.id&&v.arrivalAt<t.endAt&&v.endAt>t.arrivalAt&&v.outcome==='bought'&&(v.leisure==='sit'||v.leisure==='eat')).length,bench=available[rank];
 if((t.leisure==='sit'||t.leisure==='eat')&&bench)stop={id:bench.id,x:bench.x,z:bench.z,heading:-bench.rotation*90,kind:t.leisure};
 if(!stop&&(t.leisure==='sit'||t.leisure==='eat')){const occupied=[...publicLeisureSeats(d,t.arrivalAt).values()],seats=publicBenchSeats(d).filter(s=>s.square&&s.placedAt<=t.arrivalAt&&!occupied.some(p=>Math.hypot(p.x-s.x,p.z-s.z)<.4)),slot=d.visitors.active.filter(v=>v.id<t.id&&v.outcome==='bought'&&v.endAt>t.arrivalAt&&(v.leisure==='sit'||v.leisure==='eat')).length,s=seats[slot];if(s)stop={id:s.decor+':'+slot,x:s.x,z:s.z,heading:s.heading,kind:t.leisure};}
 if(!stop){const landmark=d.decor.filter(p=>(p.kind==='fountain'||p.kind==='statue')&&p.placedAt<=t.arrivalAt).sort((a,b)=>Math.hypot(a.x-shop.x,a.z-shop.z)-Math.hypot(b.x-shop.x,b.z-shop.z))[0];if(landmark)stop={id:landmark.id,x:landmark.x+Math.sin(t.id*2)*2.8,z:landmark.z+Math.cos(t.id*2)*2.8,heading:Math.atan2(-Math.sin(t.id*2),-Math.cos(t.id*2))*180/Math.PI,kind:'explore'};}}
 const to=stop&&path(d,shop,stop),back=stop&&path(d,stop,dock),walk=Math.max(1,t.endAt-t.buyAt-8000);if(!stop||!to||!back||length(to)+length(back)>90)return {lodge,outward,direct,browseHeading,reachable:outward.length>1};
 return {lodge,outward,direct,browseHeading,reachable:outward.length>1,stop,to,back,stopAt:t.buyAt+walk*length(to)/Math.max(1,length(to)+length(back)),leaveAt:t.buyAt+walk*length(to)/Math.max(1,length(to)+length(back))+8000};}
export function visitorPose(t:CapitalVisit,plan:ReturnType<typeof visitorItinerary>,now:number){
 const pose=(route:Point[],fraction:number,phase:string,moving:boolean)=>({...pointOnResidentPath(route,fraction),phase,moving});
 if(now<t.arrivalAt||now>=t.endAt)return {...pose(plan.outward,now<t.arrivalAt?0:1,'away',false),visible:false};
 if(!plan.reachable)return {...pose(plan.outward,0,'Route blocked · Waiting at dock',false),visible:true};
 if(now<t.arrivalAt+visitorWalk)return {...pose(plan.outward,(now-t.arrivalAt)/visitorWalk,t.returning?'Returning guest · Walking to shop':'From the capital · Walking to shop',true),visible:true};
 if(now<t.buyAt||t.outcome==='pending')return {...pose(plan.outward,1,'Browsing',false),heading:plan.browseHeading,visible:true};
 if(t.tailor){
  const route='tailorRoute' in plan?plan.tailorRoute:undefined,reachAt=t.buyAt+tailorWalk;
  if(route){
   if(now<reachAt)return {...pose(route.to,(now-t.buyAt)/tailorWalk,'Walking to the Tailor',true),visible:true};
   if(now<t.tailor.buyAt||t.tailor.outcome==='pending')return {...pose(route.to,1,'Choosing a cloak',false),visible:true};
   const phase=t.tailor.outcome==='bought'?'Bought bread and a cloak · Returning to dock':t.tailor.outcome==='empty'?'Tailor sold out · Returning to dock':t.tailor.outcome==='expensive'?'Cloak over budget · Returning to dock':'Returning to the dock';
   return {...pose(route.back,(now-t.tailor.buyAt)/Math.max(1,t.endAt-t.tailor.buyAt),phase,true),visible:true};
  }
  return {...pose(plan.direct,(now-t.buyAt)/Math.max(1,t.endAt-t.buyAt),'Tailor route blocked · Returning to dock',true),visible:true};
 }
 const square=t.square&&plan.square?.to&&plan.square.back?t.square:undefined;
 if(square&&now<square.arriveAt)return {...pose(plan.square!.to!,(now-t.buyAt)/(square.arriveAt-t.buyAt),'Walking to the village square',true),visible:true};
 if(square&&now<square.leaveAt)return {...square,phase:'Eating a purchased meal',moving:false,visible:true};
 if(t.lodging&&plan.lodge?.to&&plan.lodge.back){const l=t.lodging,start=t.square?.leaveAt??t.buyAt;if(now<l.checkInAt)return {...pose(plan.lodge.to,(now-start)/Math.max(1,l.checkInAt-start),'Walking to the Inn',true),visible:true};if(now<l.checkoutAt)return {...plan.lodge.point,heading:180,phase:'Resting at the Inn',moving:false,visible:false};return {...pose(plan.lodge.back,(now-l.checkoutAt)/Math.max(1,t.endAt-l.checkoutAt),'Checking out · Returning to dock',true),visible:true};}
 if(square)return {...pose(plan.square!.back!,(now-square.leaveAt)/Math.max(1,t.endAt-square.leaveAt),'Returning to the dock',true),visible:true};
 if(plan.stop&&plan.to&&plan.back&&plan.stopAt&&plan.leaveAt&&t.outcome==='bought'){
 if(now<plan.stopAt)return {...pose(plan.to,(now-t.buyAt)/(plan.stopAt-t.buyAt),'Walking to a leisure stop',true),visible:true};
 if(now<plan.leaveAt)return {...plan.stop,phase:plan.stop.kind==='eat'?'Eating a purchased meal':plan.stop.kind==='sit'?'Resting on a public bench':'Enjoying the landmark',moving:false,visible:true};
 return {...pose(plan.back,(now-plan.leaveAt)/(t.endAt-plan.leaveAt),'Returning to the dock',true),visible:true};}
 return {...pose(plan.direct,(now-t.buyAt)/Math.max(1,t.endAt-t.buyAt),t.outcome==='bought'?'Bought supplies · Returning to dock':t.outcome==='crowded'?'Tavern full · Heading home':t.outcome==='empty'?'Sold out · Heading home':t.outcome==='expensive'?'Over budget · Heading home':t.outcome==='unreachable'?'Route blocked · Heading home':'Heading home',true),visible:true};}
