import type {IslandDevelopment} from './island-development';
import type {DungeonVisitor} from './dungeon-visitor-model';
import {dungeonVisitorRoute,dungeonVisitorFlight} from './dungeon-visitors';
import {pointOnResidentPath} from './resident-navigation';
export function dungeonVisitorPlan(d:IslandDevelopment,v:DungeonVisitor){return {out:dungeonVisitorRoute(d,v.dock,v.gate),shop:v.shop?dungeonVisitorRoute(d,v.gate,v.shop.point):undefined,back:dungeonVisitorRoute(d,v.shop?.point??v.gate,v.dock)};}
export function dungeonVisitorPose(v:DungeonVisitor,p:ReturnType<typeof dungeonVisitorPlan>,at:number){
 const hidden={...v.dock,heading:0,moving:false,visible:false,carrying:false,phase:'Away'};
 const walk=(path:typeof p.out,fraction:number,phase:string)=>path?{...pointOnResidentPath(path,Math.max(0,Math.min(1,fraction))),moving:true,visible:true,carrying:v.goldEarned>0||v.scrap>0||v.shop?.outcome==='bought',phase}:{...hidden,visible:true,phase:'Route blocked · Waiting at dock'};
 if(at<v.landAt||v.phase==='inside'||v.phase==='finished')return hidden;
 if(v.phase==='arrival'){const q=walk(p.out,(at-v.landAt)/Math.max(1,v.entryAt-v.landAt),at<v.entryAt?'Walking to Dungeon Gate':'Waiting at Dungeon Gate');return at>=v.entryAt?{...q,moving:false}:q;}
 if(v.phase==='shopping'&&v.shop){const s=v.shop;if(at<s.arriveAt)return walk(p.shop,(at-(v.resolvedAt??s.arriveAt))/Math.max(1,s.arriveAt-(v.resolvedAt??s.arriveAt)),'Walking to '+s.store);const q=walk(p.shop,1,'Browsing '+s.store);return {...q,moving:false};}
 if(v.phase==='departing'&&at<(v.boardAt??0))return walk(p.back,(at-(v.leaveAt??at))/Math.max(1,(v.boardAt??at)-(v.leaveAt??at)),v.outcome==='cleared'?'Loot secured · Returning to airship':v.outcome==='failed'?'Retreated · Returning to airship':'Returning to airship');
 return hidden;
}
export function dungeonVisitorShipPose(d:IslandDevelopment,v:DungeonVisitor,at:number){
 if(at<v.startedAt||v.phase==='finished'||at>=(v.endAt??Infinity))return;
 const rotation=d.projects.find(p=>p.id==='airship-dock')?.rotation??0,r=rotation*Math.PI/2;
 const flight=at<v.landAt?1-(at-v.startedAt)/Math.max(1,v.landAt-v.startedAt):v.phase==='departing'&&at>=(v.boardAt??Infinity)?(at-v.boardAt!)/dungeonVisitorFlight:0,f=Math.max(0,Math.min(1,flight));
 return {x:v.dock.x-Math.cos(r)*8-Math.sin(r)*f*32,z:v.dock.z+Math.sin(r)*8+Math.cos(r)*f*32,y:9+f*11,heading:-rotation*90-90,scale:.45};
}
