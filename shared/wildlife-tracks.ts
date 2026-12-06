import type {Goblin} from './combat';
import {isWildlife} from './hunting-layout';
export type Hoofprint={x:number;z:number;heading:number;at:number};
export const trackLifetime=24000,trackLimit=12;
export function readTracks(raw:string|undefined,now:number):Hoofprint[]{
 try{const a=JSON.parse(raw??'[]');return Array.isArray(a)?a.filter(p=>p&&[p.x,p.z,p.heading,p.at].every(Number.isFinite)&&now>=p.at&&now-p.at<trackLifetime).slice(-trackLimit):[];}catch{return [];}
}
export class WildlifeTracks{
 private nextAt=0;
 update(enemies:readonly Goblin[],now:number){
  if(now<this.nextAt)return;this.nextAt=now+800;
  for(const e of enemies){if(!isWildlife(e))continue;
   const points=readTracks(e.trail,now),last=points.at(-1);
   if(e.health>0&&['patrol','flee','charge','chase','return','stalk','hunt','circle','lunge'].includes(e.phase)&&(!last||Math.hypot(e.x-last.x,e.z-last.z)>.65))points.push({x:Math.round(e.x*100)/100,z:Math.round(e.z*100)/100,heading:Math.round(e.heading),at:now});
   const raw=JSON.stringify(points.slice(-trackLimit));if(e.trail!==raw)e.trail=raw;
  }
 }
}
