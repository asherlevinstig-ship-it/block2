import {groundCombatTarget} from './combat-presence';
import type {CombatHero,Goblin} from './combat';
import {dungeonWalkable} from './dungeon-layout';
import {segmentDistance} from './camp-layout';
import {vaultShotBlock} from './vault-cover';
type Point={x:number;z:number};
export const guardianMaxHealth=720,guardianHalfHealth=360;
export const inSanctum=(p:Point)=>Math.abs(p.x)<14.8&&p.z>178&&p.z<202.5;
export const atSanctumApproach=(p:Point)=>Math.abs(p.x)<5.5&&p.z>=202.5&&p.z<216;
export type GuardianTell={phase:1|2;phaseAt:number;fromX:number;fromZ:number;shots:Point[];releasedAt:number};
export function readGuardianTell(raw?:string):GuardianTell{try{const s=JSON.parse(raw??'');if(s&&(s.phase===1||s.phase===2)&&Number.isFinite(s.phaseAt))return {phase:s.phase,phaseAt:s.phaseAt,fromX:s.fromX??0,fromZ:s.fromZ??191,shots:Array.isArray(s.shots)?s.shots.filter((p:Point)=>Number.isFinite(p.x)&&Number.isFinite(p.z)).slice(0,5):[],releasedAt:s.releasedAt??0};}catch{}return {phase:1,phaseAt:0,fromX:0,fromZ:191,shots:[],releasedAt:0};}
export function guardianRayEnd(from:Point,to:Point){const block=vaultShotBlock(from,to),goal=block??to,steps=Math.max(1,Math.ceil(Math.hypot(goal.x-from.x,goal.z-from.z)/.15));let last={...from};for(let i=1;i<=steps;i++){const t=i/steps,p={x:from.x+(goal.x-from.x)*t,z:from.z+(goal.z-from.z)*t};if(!inSanctum(p))return last;last=p;}return last;}
/** The half-health ward prevents a party burst from skipping the second phase. */
export function guardianHealthAfterDamage(e:{kind:string;health:number;phase?:string;trail?:string},amount:number){if(e.kind!=='vault-archon')return Math.max(0,e.health-amount);if(e.phase==='awaken')return e.health;const floor=readGuardianTell(e.trail).phase===1?guardianHalfHealth:0;return Math.min(e.health,Math.max(floor,e.health-amount));}
export const guardianStrike=(count:number,phase2:boolean)=>phase2?(['arrow','sweep','cleave','arrow'] as const)[count%4]:count%2?'arrow':'cleave';
export const guardianWindup=(e:{strike:string})=>e.strike==='arrow'?1850:e.strike==='sweep'?1700:1500;
export const guardianRecovery=(e:{trail?:string})=>readGuardianTell(e.trail).phase===2?1650:2300;
export const guardianExposed=(e:{kind?:string;health:number;phase:string;changedAt:number;trail?:string},now:number)=>e.health>0&&(e.phase==='stagger'&&now-e.changedAt<2250||e.phase==='recover'&&now-e.changedAt>=300&&now-e.changedAt<guardianRecovery(e));
export const guardianArmour=(e:{kind:string;health:number;phase:string;changedAt:number;trail?:string},now:number)=>e.kind==='vault-archon'&&!guardianExposed(e,now)?.25:1;
export const guardianOpeningBonus=(e:{kind:string;health:number;phase:string;changedAt:number;trail?:string},now:number)=>e.kind==='vault-archon'&&guardianExposed(e,now)?1.2:1;
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);

export class SanctumGuardian{
 private phase2=false;private count=0;private origins=new Map<string,Point>();
 reset(){this.phase2=false;this.count=0;this.origins.clear();}
 update(e:Goblin,players:ReadonlyMap<string,CombatHero>,active:boolean,now:number,dt:number,move:(p:Point,speed:number)=>void,damage:(id:string,h:CombatHero,amount:number)=>void,dodged:(id:string,h:CombatHero)=>void,isDodging:(h:CombatHero)=>boolean,attack:(p:Point,blocked:boolean)=>void,home:Point={x:0,z:191}){
  if(!e.health||e.phase==='down')return;
  const eligible=[...players].filter(([,p])=>p.health>0&&groundCombatTarget(p)&&inSanctum(p)),target=eligible.sort((a,b)=>gap(a[1],e)-gap(b[1],e))[0]?.[1];
  const phase=(name:string)=>{e.phase=name;e.changedAt=now;},save=(s:GuardianTell)=>{e.trail=JSON.stringify(s);};
  const steer=(goal:Point,speed:number)=>{const a=Math.atan2(goal.x-e.x,goal.z-e.z);let best:Point|undefined,cost=Infinity;for(const turn of [0,.6,-.6,1.2,-1.2]){const p={x:e.x+Math.sin(a+turn)*.7,z:e.z+Math.cos(a+turn)*.7};if(!inSanctum(p)||!dungeonWalkable(p.x,p.z))continue;const c=gap(p,goal)+Math.abs(turn)*.03;if(c<cost){cost=c;best=p;}}if(best)move(best,speed);};
  if(!active||!target){if(gap(e,home)>.2){if(e.phase!=='return')phase('return');steer(home,3);}else if(e.phase!=='idle')phase('idle');return;}
  if(!this.phase2&&e.health<=guardianHalfHealth){this.phase2=true;this.count=0;phase('awaken');e.strike='';save({phase:2,phaseAt:now,fromX:e.x,fromZ:e.z,shots:[],releasedAt:0});return;}
  if(e.phase==='awaken'){if(now-e.changedAt<1800)return;phase('recover');return;}
  if(e.phase==='stagger')return;
  if(e.phase==='tell'){
   if(now-e.changedAt<guardianWindup(e))return;
   const volley=e.strike==='arrow',hit=e.strike==='sweep'?{x:e.x,z:e.z}:{x:e.aimX,z:e.aimZ},tell=readGuardianTell(e.trail);
   const rays=volley?tell.shots.map(to=>guardianRayEnd(e,to)):[];
   attack(volley?(rays[0]??hit):hit,false);
   if(volley)save({...tell,releasedAt:now});
   for(const [id,h] of eligible){const origin=this.origins.get(id);const inside=volley?rays.some(to=>segmentDistance(h.x,h.z,e,to)<=.85):gap(h,hit)<=(e.strike==='sweep'?4.6:3.1);if(!inside||vaultShotBlock(e,h)){if(origin&&gap(h,origin)>.7)dodged(id,h);continue;}if(isDodging(h))dodged(id,h);else damage(id,h,volley?(this.phase2?20:16):e.strike==='sweep'?28:34);}
   this.origins.clear();phase('recover');return;
  }
  if(e.phase==='recover'&&now-e.changedAt<guardianRecovery(e))return;
  const strike=guardianStrike(this.count,this.phase2);
  if(strike!=='arrow'&&gap(e,target)>3.7){if(e.phase!=='chase')phase('chase');steer(target,this.phase2?3.1:2.7);return;}
  phase('tell');e.strike=strike;this.count++;e.aimX=target.x;e.aimZ=target.z;e.heading=Math.atan2(target.x-e.x,target.z-e.z)*180/Math.PI;
  const angle=e.heading*Math.PI/180,offsets=this.phase2?[-.4,-.2,0,.2,.4]:[-.2,0,.2];
  const shots=strike==='arrow'?offsets.map(t=>({x:e.x+Math.sin(angle+t)*22,z:e.z+Math.cos(angle+t)*22})):[];this.origins.clear();for(const [id,h] of eligible){const threatened=strike==='arrow'?shots.some(to=>segmentDistance(h.x,h.z,e,guardianRayEnd(e,to))<=.85):gap(h,strike==='sweep'?e:{x:e.aimX,z:e.aimZ})<=(strike==='sweep'?4.6:3.1);if(threatened&&!vaultShotBlock(e,h))this.origins.set(id,{x:h.x,z:h.z});}
  save({phase:this.phase2?2:1,phaseAt:readGuardianTell(e.trail).phaseAt,fromX:e.x,fromZ:e.z,shots,releasedAt:0});
 }
}
