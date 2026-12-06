import {segmentDistance} from './camp-layout';
import {walkable} from './world';
import {campDressings} from './camp-dressing-layout';
import {arrowBlock} from './camp-combat';
type Point={x:number;z:number;vaultOpen?:boolean;vaultEntranceOpen?:boolean};
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export function turnToward(current:number,wanted:number,degreesPerSecond:number,dt:number){const delta=((wanted-current+540)%360+360)%360-180;return current+Math.max(-degreesPerSecond*dt,Math.min(degreesPerSecond*dt,delta));}
export function clearFootpath(a:Point,b:Point){const steps=Math.max(1,Math.ceil(distance(a,b)/.3));for(let i=0;i<=steps;i++){const t=i/steps;if(!walkable(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,a.vaultOpen??true,a.vaultEntranceOpen??true))return false;}return true;}
// A tiny visibility graph around the existing camp props; computed only when choosing an escape.
export function archerEscape(from:Point,target:Point,home:Point){
 const props=campDressings.filter(p=>p.model!=='weapon-rack'&&distance(p,home)<13),corners:Point[]=[],goals:Point[]=[];
 for(const p of props){const a=p.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a);for(const x of [-p.w/2-.8,p.w/2+.8])for(const z of [-p.d/2-.8,p.d/2+.8])corners.push({x:p.x+x*c+z*s,z:p.z-x*s+z*c});for(let i=0;i<8;i++){const angle=i*Math.PI/4,r=Math.hypot(p.w,p.d)/2+1.15;goals.push({x:p.x+Math.sin(angle)*r,z:p.z+Math.cos(angle)*r});}}
 for(let i=0;i<8;i++){const angle=i*Math.PI/4;goals.push({x:from.x+Math.sin(angle)*3.3,z:from.z+Math.cos(angle)*3.3});}
 const gap=distance(from,target),valid=(p:Point)=>distance(p,home)<9&&walkable(p.x,p.z),safeGoals=goals.filter(p=>valid(p)&&distance(p,target)>gap+.8);
 if(!safeGoals.length)return [];
 const nodes=[from,...corners.filter(valid),...safeGoals],goalStart=nodes.length-safeGoals.length,costs=nodes.map(()=>Infinity),previous=nodes.map(()=>-1),done=new Set<number>(),edges=new Map<string,boolean>();costs[0]=0;
 while(done.size<nodes.length){let i=-1;for(let j=0;j<nodes.length;j++)if(!done.has(j)&&(i<0||costs[j]<costs[i]))i=j;if(i<0||!Number.isFinite(costs[i]))break;done.add(i);for(let j=1;j<nodes.length;j++){if(done.has(j))continue;const d=distance(nodes[i],nodes[j]);if(d>14||costs[i]+d>=costs[j]||segmentDistance(target.x,target.z,nodes[i],nodes[j])<Math.max(.5,gap-.2))continue;const key=Math.min(i,j)+':'+Math.max(i,j);let clear=edges.get(key);if(clear===undefined){clear=clearFootpath(nodes[i],nodes[j]);edges.set(key,clear);}if(clear){costs[j]=costs[i]+d;previous[j]=i;}}}
 let best=-1,score=-Infinity;for(let i=goalStart;i<nodes.length;i++){if(!Number.isFinite(costs[i]))continue;const value=(arrowBlock(target,nodes[i])?5:0)+Math.min(9,distance(nodes[i],target))*.7-costs[i]*.6;if(value>score){score=value;best=i;}}
 if(best<0)return [];const path:Point[]=[];for(let i=best;i>0;i=previous[i]){if(i<0)return [];path.unshift(nodes[i]);}return path;
}
export class CampFootwork {
 private disengageUntil=0;private disengageToken=-1;private disengageGoal:Point|undefined;
 private circleUntil=0;private nextCircle=0;private circleSide=1;
 private escape:Point[]=[];private retreatUntil=0;private nextRetreat=0;private sampledAt=0;private sampled:Point={x:0,z:0};
 interrupt(index:number){if(index===1){this.circleUntil=0;this.disengageUntil=0;this.disengageGoal=undefined;}if(index===2){this.escape=[];this.retreatUntil=0;}}
 clear(index:number){if(index===1){this.circleUntil=this.nextCircle=this.disengageUntil=0;this.disengageToken=-1;this.disengageGoal=undefined;}if(index===2){this.escape=[];this.retreatUntil=this.nextRetreat=0;}}
 // One bounded retreat per completed light attack; never move through props or the opponent.
 disengage(from:Point,target:Point,home:Point,now:number,trigger=-1){
  if(trigger>=0&&trigger!==this.disengageToken){
   this.disengageToken=trigger;const gap=distance(from,target),dx=(from.x-target.x)/(gap||1),dz=(from.z-target.z)/(gap||1);
   if(gap>0&&gap<4.5)for(const side of [0,1,-1]){const goal={x:from.x+dx*1.8-dz*side*.9,z:from.z+dz*1.8+dx*side*.9};if(distance(goal,home)<18&&clearFootpath(from,goal)){this.disengageGoal=goal;this.disengageUntil=now+750;break;}}
  }
  if(!this.disengageGoal||now>=this.disengageUntil||distance(from,this.disengageGoal)<.2){this.disengageGoal=undefined;this.disengageUntil=0;return;}
  return this.disengageGoal;
 }
 duelist(from:Point,target:Point,home:Point,now:number){const gap=distance(from,target);if(!this.circleUntil&&now>=this.nextCircle&&gap>3.2&&gap<7){this.circleUntil=now+950;this.nextCircle=now+5000;this.circleSide*=-1;}
  if(!this.circleUntil)return {ready:false};if(now>=this.circleUntil||gap<2.5||gap>8){this.circleUntil=0;return {ready:gap<=6};}
  const dx=(target.x-from.x)/(gap||1),dz=(target.z-from.z)/(gap||1),inward=Math.max(-.7,Math.min(.9,(gap-3.7)*.6));
  for(const side of [this.circleSide,-this.circleSide]){const next={x:from.x-dz*side*1.3+dx*inward,z:from.z+dx*side*1.3+dz*inward};if(distance(next,home)<18&&clearFootpath(from,next))return {destination:next,ready:false};}
  this.circleUntil=0;return {ready:gap<=6};
 }
 archer(from:Point,target:Point,home:Point,now:number):{mode:'retreat';destination:Point}|{mode:'brace'|'hold'}{
  if(this.retreatUntil){while(this.escape.length&&distance(from,this.escape[0])<.3)this.escape.shift();if(now>=this.retreatUntil||!this.escape.length){this.retreatUntil=0;this.escape=[];return {mode:'brace'};}
   if(now-this.sampledAt>450){const stuck=distance(from,this.sampled)<.1;this.sampled={...from};this.sampledAt=now;if(stuck){this.retreatUntil=0;this.escape=[];return {mode:'brace'};}}
   return {mode:'retreat',destination:this.escape[0]};
  }
  if(now<this.nextRetreat||distance(from,target)>=5.2)return {mode:'hold'};
  this.nextRetreat=now+5500;this.escape=archerEscape(from,target,home);if(!this.escape.length)return {mode:'hold'};
  this.retreatUntil=now+1500;this.sampledAt=now;this.sampled={...from};return {mode:'retreat',destination:this.escape[0]};
 }
}
