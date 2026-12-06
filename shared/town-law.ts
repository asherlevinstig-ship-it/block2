import {indoors,walkable} from './world';
import {bountyBoard,guardPatrol,inHearthgateLaw} from './law-layout';
export const lawDefaults={wantedFine:0,bountyGold:0,wantedSince:0,caughtAt:0,wantedPlace:''};
export type LawRecord=typeof lawDefaults;
export type LawHero=LawRecord&{x:number;z:number;gold:number;stealReadyAt:number;rideMode:string;castAt:number;name?:string};
export type TownGuardState={x:number;z:number;heading:number;phase:'patrol'|'approach'|'demand'|'chase'|'return';target:string;changedAt:number;deadline:number};
export type PublicBounty={id:string;name:string;fine:number;reward:number;place:string;online:boolean;here:boolean};
export const newGuardState=():TownGuardState=>({...guardPatrol[0],heading:0,phase:'patrol',target:'',changedAt:0,deadline:0});
export function readGuardState(text?:string):TownGuardState{try{const g=JSON.parse(text??'');if(['x','z','heading','changedAt','deadline'].every(k=>Number.isFinite(g[k]))&&['patrol','approach','demand','chase','return'].includes(g.phase)&&typeof g.target==='string')return g;}catch{}return newGuardState();}
export const nearBountyBoard=(p:{x:number;z:number})=>!indoors(p.x,p.z)&&Math.hypot(p.x-bountyBoard.x,p.z-bountyBoard.z)<=bountyBoard.radius;
export function recordCaught(hero:LawHero,now:number){const previous=hero.wantedFine;hero.wantedFine=Math.min(100,hero.wantedFine+10);const held=Math.min(hero.gold,5,25-hero.bountyGold,hero.wantedFine-hero.bountyGold);hero.gold-=held;hero.bountyGold+=held;hero.caughtAt=now;if(!previous)hero.wantedSince=now;hero.wantedPlace=inHearthgateLaw(hero)?'Hearthgate':Math.hypot(hero.x+49,hero.z+57)<32?'Crownwood':'The First Isle';return held;}
export const fineRemaining=(p:Pick<LawHero,'wantedFine'|'bountyGold'>)=>Math.max(0,p.wantedFine-p.bountyGold);
export function settleLaw(hero:LawHero,now:number){if(hero.wantedFine<=0)return;const due=fineRemaining(hero),paid=Math.min(hero.gold,due),held=hero.bountyGold;hero.gold-=paid;Object.assign(hero,lawDefaults);hero.stealReadyAt=Math.max(hero.stealReadyAt,now+30000);return {paid,held,waived:due-paid};}
export function collectBounty(winner:{gold:number},loser:{wantedFine?:number;bountyGold?:number;wantedSince?:number;caughtAt?:number;wantedPlace?:string;stealReadyAt?:number},now:number){if(!(loser.wantedFine!>0))return;const held=Math.max(0,loser.bountyGold??0),reward=Math.min(held,Math.max(0,65535-winner.gold));winner.gold+=reward;Object.assign(loser,lawDefaults);loser.stealReadyAt=Math.max(loser.stealReadyAt??0,now+30000);return {reward,held};}
function clearSegment(a:{x:number;z:number},b:{x:number;z:number}){const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.5));for(let i=1;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;if(!walkable(x,z)||indoors(x,z))return false;}return true;}
// A small bounded navigation grid lets the guard use the gate instead of chasing through its walls.
export function guardRoute(from:{x:number;z:number},to:{x:number;z:number}){
 if(clearSegment(from,to))return [{x:to.x,z:to.z}];const cols=36,rows=34,point=(id:number)=>({x:-30+(id%cols)*2,z:-34+Math.floor(id/cols)*2});
 const nearest=(p:{x:number;z:number})=>{let best=-1,gap=Infinity;for(let id=0;id<cols*rows;id++){const q=point(id),d=Math.hypot(p.x-q.x,p.z-q.z);if(d<gap&&walkable(q.x,q.z)&&!indoors(q.x,q.z)&&clearSegment(p,q)){gap=d;best=id;}}return best;};
 const start=nearest(from),goal=nearest(to);if(start<0||goal<0)return [];const queue=[start],parent=new Map<number,number>([[start,-1]]);let head=0;
 while(head<queue.length){const id=queue[head++];if(id===goal)break;for(const next of [id-1,id+1,id-cols,id+cols]){if(next<0||next>=cols*rows||parent.has(next)||Math.abs(next%cols-id%cols)>1)continue;const a=point(id),b=point(next);if(!clearSegment(a,b))continue;parent.set(next,id);queue.push(next);}}
 if(!parent.has(goal))return [];const path:{x:number;z:number}[]=[{x:to.x,z:to.z}];for(let id=goal;id!==-1;id=parent.get(id)??-1)path.push(point(id));return path.reverse();
}
export class HearthgateLaw{
 readonly state=newGuardState();private waypoint=1;private path:{x:number;z:number}[]=[];private destination={x:NaN,z:NaN};private nextPath=0;private pauseUntil=0;private escaped=new Map<string,number>();
 private phase(phase:TownGuardState['phase'],now:number,deadline=0){this.state.phase=phase;this.state.changedAt=now;this.state.deadline=deadline;this.path=[];this.nextPath=0;}
 report(id:string,hero:LawHero,now:number){const held=recordCaught(hero,now);if(!indoors(hero.x,hero.z)&&inHearthgateLaw(hero)&&Math.hypot(hero.x-this.state.x,hero.z-this.state.z)<=22&&(['patrol','return'].includes(this.state.phase)||this.state.target===id)){this.state.target=id;this.phase('approach',now,now+18000);}return held;}
 flee(id:string,hero:LawHero,now:number){if(this.state.target!==id||!['approach','demand'].includes(this.state.phase))return 'No guard is confronting you.';this.phase('chase',now,now+12000);return 'Run! The guard will pursue for 12 seconds. Your bounty stays if you escape.';}
 pay(id:string,hero:LawHero,now:number){if(!hero.wantedFine)return {ok:false,message:'You have no outstanding fine.'};const near=nearBountyBoard(hero)||this.state.target===id&&Math.hypot(hero.x-this.state.x,hero.z-this.state.z)<=3.4;if(!near||hero.rideMode!=='off'||hero.castAt)return {ok:false,message:'Approach the bounty board or the guard on foot to settle your fine.'};const result=settleLaw(hero,now)!;if(this.state.target===id){this.state.target='';this.phase('return',now);}return {ok:true,message:result.waived?`Surrender accepted · ${result.paid} gold paid; remaining fine waived.`:`Fine paid · ${result.paid} gold paid now (${result.held} already held). Bounty cleared.`};}
 private move(to:{x:number;z:number},speed:number,now:number,dt:number){
  const g=this.state;if(now>=this.nextPath||Math.hypot(to.x-this.destination.x,to.z-this.destination.z)>2){this.path=guardRoute(g,to);this.destination={x:to.x,z:to.z};this.nextPath=now+1200;}
  while(this.path.length&&Math.hypot(this.path[0].x-g.x,this.path[0].z-g.z)<.22)this.path.shift();const next=this.path[0];if(!next)return;const dx=next.x-g.x,dz=next.z-g.z,length=Math.hypot(dx,dz),travel=Math.min(length,speed*dt);if(!length)return;g.heading=Math.atan2(dx,dz)*180/Math.PI;const x=g.x+dx/length*travel,z=g.z+dz/length*travel;if(walkable(x,z)&&!indoors(x,z)){g.x=x;g.z=z;}else this.nextPath=0;
 }
 update(players:ReadonlyMap<string,LawHero>,now:number,dt:number){const g=this.state,events:{id:string;message:string}[]=[];
  if(g.target){const hero=players.get(g.target);if(!hero||!hero.wantedFine||hero.rideMode!=='off'||indoors(hero.x,hero.z)||!inHearthgateLaw(hero)||Math.hypot(hero.x-2,hero.z-8)>36){if(hero&&hero.wantedFine)events.push({id:g.target,message:'You lost the guard. Your bounty remains on the board.'});this.escaped.set(g.target,now+30000);g.target='';this.phase('return',now);}
   else{const gap=Math.hypot(hero.x-g.x,hero.z-g.z);
    if(g.phase==='approach'){if(gap<=3){this.phase('demand',now,now+6000);events.push({id:g.target,message:'Guard: Pay the fine, surrender, or flee. You have 6 seconds.'});}else if(now>=g.deadline){events.push({id:g.target,message:'The guard lost your trail. Your bounty remains.'});g.target='';this.phase('return',now);}else this.move(hero,3.1,now,dt);}
    else if(g.phase==='demand'){g.heading=Math.atan2(hero.x-g.x,hero.z-g.z)*180/Math.PI;if(gap>4.3||now>=g.deadline){this.phase('chase',now,now+12000);events.push({id:g.target,message:'The guard is pursuing you!'});}}
    else if(g.phase==='chase'){if(gap<=1.65&&now-g.changedAt>=850){const id=g.target,result=settleLaw(hero,now)!;g.target='';this.phase('return',now);events.push({id,message:`The guard caught you · ${result.paid} gold collected. Bounty cleared.`});}else if(now>=g.deadline){events.push({id:g.target,message:'You escaped the chase. Your bounty remains on the board.'});this.escaped.set(g.target,now+30000);g.target='';this.phase('return',now);}else this.move(hero,3.8,now,dt);}
   }
  }
  if(!g.target&&g.phase==='return'){if(Math.hypot(g.x-guardPatrol[0].x,g.z-guardPatrol[0].z)<.4){this.phase('patrol',now);this.waypoint=1;}else this.move(guardPatrol[0],2.2,now,dt);}
  if(!g.target&&g.phase==='patrol'){
   const wanted=[...players].filter(([id,p])=>(this.escaped.get(id)??0)<=now&&p.wantedFine>0&&p.rideMode==='off'&&!indoors(p.x,p.z)&&inHearthgateLaw(p)&&Math.hypot(p.x-g.x,p.z-g.z)<12).sort(([,a],[,b])=>Math.hypot(a.x-g.x,a.z-g.z)-Math.hypot(b.x-g.x,b.z-g.z))[0];
   if(wanted){g.target=wanted[0];this.phase('approach',now,now+18000);}else if(now>=this.pauseUntil){const dest=guardPatrol[this.waypoint];if(Math.hypot(g.x-dest.x,g.z-dest.z)<.3){this.waypoint=(this.waypoint+1)%guardPatrol.length;this.pauseUntil=now+1200;}else this.move(dest,1.65,now,dt);}
  }
  return events;
 }
}
