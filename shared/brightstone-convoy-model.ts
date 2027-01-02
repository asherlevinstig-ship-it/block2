import type {MiningOutpost} from './mining-outpost-model';
import {frontierHeight,frontierWalkable} from './frontier-model';
export type BrightstoneConvoy={landAt:number;disembarkAt:number;repair:{bookedAt:number;arrivedAt:number;work:number;nextAt:number;completedAt:number}};
export const convoyWarningMs=60000,convoyLandingMs=12000,convoyWalkMs=20000;
export function convoyLanding(o:Pick<MiningOutpost,'x'|'z'>){for(const dx of [10,-10,0])for(const dz of [10,-10,14]){const p={x:o.x+dx,z:o.z+dz};if([-1.5,0,1.5].every(side=>frontierWalkable(p.x+side,p.z)))return p;}return {x:o.x,z:o.z+5};}
export function convoyEnemyPose(o:MiningOutpost,at:number,index=0){const p=o.pack!,c=p.convoy!,a=convoyLanding(o),t=Math.max(0,Math.min(1,(at-c.disembarkAt)/convoyWalkMs)),dx=o.x-a.x,dz=o.z+5-a.z,heading=Math.atan2(dx,dz)*180/Math.PI,side=index?1.3:-1.3;return {x:a.x+dx*t+Math.cos(heading*Math.PI/180)*side,z:a.z+dz*t-Math.sin(heading*Math.PI/180)*side,heading};}
export function convoyShipPose(o:MiningOutpost,at:number){const p=o.pack!,c=p.convoy!,landing=convoyLanding(o),ground=frontierHeight(landing.x,landing.z)+4,t=Math.max(0,Math.min(1,(at-p.startedAt)/Math.max(1,c.landAt-p.startedAt))),depart=p.clearedAt?Math.max(0,Math.min(1,(at-p.clearedAt)/30000)):0;return {x:landing.x+(1-t)*150+depart*150,z:landing.z-(1-t)*110-depart*110,y:ground+(1-t)*45+depart*45,heading:Math.atan2(-150,110)*180/Math.PI+(depart?180:0),visible:!p.clearedAt||depart<1};}
export function convoyRepairPending(o:MiningOutpost){return !!o.pack?.convoy&&!!o.pack.clearedAt&&!o.pack.convoy.repair.completedAt;}
