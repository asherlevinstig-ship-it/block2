import {groundCombatTarget} from './combat-presence';
import {awardTwinfangLoot} from './twinfang-loot';
import type {TwinfangReceipt} from './twinfang-loot-model';
import {wolfForm} from './familiar-model';
import {trialMove,trialMoves,trialNextStrike,wolfEscape,missedChargeRecovery,trialLastStandPause,loneHunterEscape} from './path-trial-tactics';
import {noteBondVictory} from './bond-evolution';
import {walkable} from './world';
import {transforming} from './transformation-model';
import type {CombatHero,Goblin} from './combat';
import {pathTrialGround as ground,pathTrialEntrance,pathTrialHomes,inPathTrial,trialShotBlock,isPathTrialEnemy,trialBeastHealth,trialHunterHealth} from './path-trial-layout';
export type TrialResult={id:string;name:string;hits:number;bites:number;dodges:number;damage:number;mends:number;gold:number;loot?:TwinfangReceipt};
export type PathTrialState={phase:'ready'|'active'|'cleared'|'retreated';round:number;startedAt:number;finishedAt:number;resetAt:number;remaining:number;lastStand?:{kind:'trial-beast'|'trial-hunter';at:number;x:number;z:number};results:TrialResult[]};
export function readPathTrial(text?:string):PathTrialState{try{const s=JSON.parse(text??'null');if(s&&['ready','active','cleared','retreated'].includes(s.phase)&&Array.isArray(s.results))return s;}catch{}return {phase:'ready',round:0,startedAt:0,finishedAt:0,resetAt:0,remaining:2,results:[]};}
const gap=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);
const maxHP=(e:Goblin)=>e.kind==='trial-beast'?trialBeastHealth:trialHunterHealth;
export class PathTrialEncounter{
 readonly state:PathTrialState=readPathTrial();private emptyAt=0;private nextPaint=0;private serialized='';private attacks=new Map<Goblin,number>();private escapes=new Map<Goblin,{until:number;readyAt:number;point:{x:number;z:number}}>();private aims=new Map<Goblin,{id:string;at:number;x:number;z:number;threat:boolean}>();private contacts=new Map<Goblin,Set<string>>();private nextAttack=new Map<Goblin,number>();private actors=new Map<string,TrialResult&{mendStart:number}>();
 private assignments=new Map<Goblin,{id:string;until:number}>();
 private flanks=new Map<Goblin,{point:{x:number;z:number};until:number;readyAt:number}>();
 constructor(private enemies:Goblin[],private roll=Math.random,private rewardPrefix='trial'){}
 private partner(e:Goblin){return this.roster().find(other=>other!==e&&other.health>0);}
 private selectTarget(e:Goblin,eligible:[string,CombatHero][],now:number){
  const current=this.assignments.get(e),other=this.partner(e),occupied=other?this.assignments.get(other)?.id:undefined;
  const valid=eligible.find(([id])=>id===current?.id);
  if(valid&&now<(current?.until??0)&&!(eligible.length>1&&occupied===valid[0]))return valid;
  const choices=[...eligible].sort((a,b)=>gap(e,a[1])-gap(e,b[1]));
  const chosen=choices.find(([id])=>eligible.length===1||id!==occupied)??choices[0];
  if(chosen)this.assignments.set(e,{id:chosen[0],until:now+4000});else this.assignments.delete(e);
  return chosen;
 }
 private waitForPartner(e:Goblin,target:[string,CombatHero],strike:string,now:number){
  const other=this.partner(e);if(!other)return false;
  // Interruptions buy a short opening against the pair, but never cancel an already warned attack.
  if(other.phase==='stagger'&&now<other.changedAt+1000)return 'stagger-opening';
  if(other.phase!=='tell'&&other.phase!=='charge')return false;
  const ours=trialMoves[strike as keyof typeof trialMoves],theirs=trialMove(other);
  const sameTarget=this.aims.get(other)?.id===target[0];
  const nearby=gap(target[1],{x:other.aimX,z:other.aimZ})<ours.radius+theirs.radius+2.5;
  const bothHeavy=['cleave','heavy-arrow'].includes(strike)&&['cleave','heavy-arrow'].includes(other.strike);
  if(!sameTarget&&!nearby&&!bothHeavy)return false;
  const end=other.changedAt+(other.phase==='tell'?theirs.windup:0)+(other.strike==='charge'?1350:0);
  return now+ours.windup<end+800?'partner-opening':false;
 }
 text(now:number){if(now>=this.nextPaint||!this.serialized){this.nextPaint=now+250;this.serialized=JSON.stringify(this.state);}return this.serialized;}
 private roster(){return this.enemies.filter(isPathTrialEnemy);}
 private enlist(id:string,h:CombatHero){let r=this.actors.get(id);if(!r&&this.actors.size<128){let mends=0;try{mends=JSON.parse(h.powers??'null')?.uses?.kindred??0;}catch{}r={id,name:typeof (h as any).name==='string'?(h as any).name:'Adventurer',hits:0,bites:0,dodges:0,damage:0,mends:0,gold:0,mendStart:mends};this.actors.set(id,r);}return r;}
 start(h:CombatHero,now:number){if(!this.roster().length)return {ok:false,message:'The proving ground is unavailable.'};if(this.state.phase==='active')return {ok:false,message:'The encounter is already active. Cross the entrance stones to join.'};if(now<this.state.resetAt)return {ok:false,message:'The proving ground resets in '+Math.ceil((this.state.resetAt-now)/1000)+'s.'};if(transforming(h,now)||h.health<=0||h.rideMode&&h.rideMode!=='off'||h.castAt||h.woodcutTree||gap(h,pathTrialEntrance)>pathTrialEntrance.radius)return {ok:false,message:'Approach the proving-ground board on foot and finish your activity.'};this.state.phase='active';this.state.round++;this.state.startedAt=now;this.state.finishedAt=this.state.resetAt=0;this.state.remaining=2;this.state.lastStand=undefined;this.state.results=[];this.emptyAt=now;this.actors.clear();this.assignments.clear();this.flanks.clear();this.attacks.clear();this.escapes.clear();this.aims.clear();this.contacts.clear();this.nextAttack.clear();this.nextPaint=0;for(const e of this.roster()){const home=pathTrialHomes[e.kind==='trial-beast'?0:1];Object.assign(e,home,{health:maxHP(e),phase:'watch',changedAt:now,strike:'',attackEvent:'',hitEvent:'',trail:'[]'});this.nextAttack.set(e,now+(e.kind==='trial-beast'?500:1700));}return {ok:true,message:'Twinfang Trial started · Defeat both enemies. Retreat past the entrance stones to leave.'};}
 hit(id:string,h:CombatHero,damage:number,wolf=false){if(this.state.phase!=='active'||!inPathTrial(h,1)||damage<=0)return;const r=this.enlist(id,h);if(r){r.hits++;if(wolf)r.bites++;}}
 hurt(id:string,h:CombatHero,amount:number){if(this.state.phase==='active'){const r=this.enlist(id,h);if(r)r.damage+=Math.max(0,amount);}}
 evade(id:string,h:CombatHero){const r=this.enlist(id,h);if(r)r.dodges++;}
 killed(e:Goblin,contributors:Iterable<string>,players:ReadonlyMap<string,CombatHero>,now:number){if(!isPathTrialEnemy(e)||this.state.phase!=='active')return;for(const id of contributors){const h=players.get(id);if(h&&inPathTrial(h,2)){const r=this.enlist(id,h);if(r)r.hits=Math.max(1,r.hits);}}this.state.remaining=this.roster().filter(e=>e.health>0).length;if(this.state.remaining){
 if(this.state.remaining===1&&!this.state.lastStand){const survivor=this.roster().find(other=>other.health>0)!;this.state.lastStand={kind:survivor.kind as 'trial-beast'|'trial-hunter',at:now,x:survivor.x,z:survivor.z};this.attacks.set(survivor,0);this.escapes.delete(survivor);this.flanks.delete(survivor);this.nextAttack.set(survivor,Math.max(this.nextAttack.get(survivor)??0,now+trialLastStandPause));this.nextPaint=0;}
 return;
 }this.state.phase='cleared';this.state.finishedAt=now;this.state.resetAt=now+30000;this.state.results=[];for(const [id,r]of this.actors){const h=players.get(id);if(!h||h.health<=0||!inPathTrial(h,3)||!r.hits)continue;let mends=0;try{mends=JSON.parse(h.powers??'null')?.uses?.kindred??0;}catch{}r.mends=Math.max(0,mends-r.mendStart);const actual=Math.min(20,65535-h.gold);h.gold+=actual;r.gold=actual;r.loot=awardTwinfangLoot(h,'twinfang:'+this.rewardPrefix+':'+this.state.startedAt+':'+this.state.round,now,this.roll);const {mendStart,...result}=r;this.state.results.push(result);}if(this.state.results.length>=2)for(const r of this.state.results){const h=players.get(r.id);if(h)noteBondVictory(h,'trial:'+this.state.startedAt+':'+this.state.round);}this.nextPaint=0;}
 tick(players:ReadonlyMap<string,CombatHero>,now:number){if(this.state.phase==='active'){const nearby=[...players.entries()].filter(([,h])=>h.health>0&&groundCombatTarget(h)&&inPathTrial(h));for(const [id,h]of nearby)this.enlist(id,h);if(nearby.length)this.emptyAt=now;else if(now-this.emptyAt>6000){this.state.phase='retreated';this.state.lastStand=undefined;this.state.finishedAt=now;this.state.resetAt=now+5000;for(const e of this.roster())Object.assign(e,{health:0,phase:'reserve',strike:'',changedAt:now});this.nextPaint=0;}}
 else if(this.state.resetAt&&now>=this.state.resetAt){this.state.phase='ready';this.state.lastStand=undefined;this.state.resetAt=0;this.state.remaining=2;for(const e of this.roster())Object.assign(e,{health:0,phase:'reserve',strike:''});this.nextPaint=0;}}
 forecast(e:Goblin){return trialNextStrike(e.kind,this.attacks.get(e)??0,this.state.lastStand?.kind===e.kind);}
 update(e:Goblin,players:ReadonlyMap<string,CombatHero>,now:number,dt:number,step:(p:{x:number;z:number},speed:number)=>void,hurt:(id:string,h:CombatHero,amount:number)=>void,dodging:(h:CombatHero)=>boolean,evade:(id:string,h:CombatHero)=>void,attack:(point:{x:number;z:number},blocked:boolean)=>void,staggerDuration=650){
  if(this.state.phase!=='active'||e.health<=0)return;
  const beast=e.kind==='trial-beast',set=(phase:string)=>{e.phase=phase;e.changedAt=now;},move=trialMove(e);
  const eligible=[...players.entries()].filter(([,h])=>h.health>0&&groundCombatTarget(h)&&inPathTrial(h));
  const recover=(ms:number,tactic='recover')=>{set('recover');this.nextAttack.set(e,Math.max(this.nextAttack.get(e)??0,now+ms));e.trail=JSON.stringify({tactic});};
  const noteAvoided=(contacts?:Set<string>,blocked=false)=>{const aim=this.aims.get(e),h=aim?players.get(aim.id):undefined;if(!blocked&&aim?.threat&&h&&h.health>0&&inPathTrial(h)&&!contacts?.has(aim.id)&&(e.strike==='sweep'?Math.hypot(h.x-e.aimX,h.z-e.aimZ)>move.radius:Math.hypot(h.x-aim.x,h.z-aim.z)>move.radius)){contacts?.add(aim.id);evade(aim.id,h);}};
  if(e.phase==='stagger'){if(now-e.changedAt<staggerDuration)return;recover(700);}
  if(e.phase==='charge'){
   const before={x:e.x,z:e.z};step({x:e.aimX,z:e.aimZ},9);
   const touched=this.contacts.get(e)??new Set<string>();this.contacts.set(e,touched);
   for(const [id,h]of eligible){const dx=e.x-before.x,dz=e.z-before.z,d=dx*dx+dz*dz,t=d?Math.max(0,Math.min(1,((h.x-before.x)*dx+(h.z-before.z)*dz)/d)):0;if(touched.has(id)||Math.hypot(h.x-before.x-dx*t,h.z-before.z-dz*t)>move.radius)continue;touched.add(id);if(dodging(h))evade(id,h);else hurt(id,h,move.damage);}
   const crash=gap(before,e)<.005;
   if(gap(e,{x:e.aimX,z:e.aimZ})<.4||now-e.changedAt>1350||crash){const missed=touched.size===0;noteAvoided(touched);recover(missed?missedChargeRecovery:move.recovery,crash?'wall-crash':missed?'missed-charge':'recover');}
   return;
  }
  if(e.phase==='tell'){
   if(now-e.changedAt<move.windup)return;
   if(beast&&e.strike==='charge'){set('charge');this.contacts.set(e,new Set());attack(e,false);return;}
   const target=e.strike==='sweep'?{x:e.x,z:e.z}:{x:e.aimX,z:e.aimZ},block=beast?undefined:trialShotBlock(e,target);attack(block??target,!!block);
   if(!block)for(const [id,h]of eligible)if(gap(h,target)<=move.radius){if(dodging(h))evade(id,h);else hurt(id,h,move.damage);}
   noteAvoided(undefined,!!block);recover(move.recovery);return;
  }
  const solo=this.state.lastStand?.kind===e.kind,escape=this.escapes.get(e),escapeRules=solo&&!beast?loneHunterEscape:wolfEscape;
  if(e.phase==='retreat'&&escape){if(now<escape.until&&gap(e,escape.point)>.3){step(escape.point,escapeRules.speed);return;}set('watch');e.trail=JSON.stringify({tactic:'committed-shot'});}
  if(now<(this.nextAttack.get(e)??0))return;
  const nearest=this.selectTarget(e,eligible,now);if(!nearest){if(e.phase!=='watch')set('watch');return;}
  const target=nearest[1],d=gap(e,target),dx=target.x-e.x,dz=target.z-e.z,length=Math.max(.01,d);
  e.heading=Math.atan2(dx,dz)*180/Math.PI;
  const commit=(strike:string,aim:{x:number;z:number})=>{e.aimX=aim.x;e.aimZ=aim.z;e.strike=strike;this.attacks.set(e,(this.attacks.get(e)??0)+1);this.aims.set(e,{id:nearest[0],at:now,x:target.x,z:target.z,threat:strike==='sweep'?gap(e,target)<=trialMoves.sweep.radius:!trialShotBlock(e,target)});e.trail='[]';set('tell');};
  const strike=this.forecast(e);
  const partnerWait=this.waitForPartner(e,nearest,strike,now);
  if(partnerWait){if(e.phase!=='watch')set('watch');e.trail=JSON.stringify({tactic:partnerWait});return;}

  if(beast){
   if(d>(strike==='sweep'?4.2:strike==='cleave'?3.3:7)){if(e.phase!=='chase')set('chase');step(target,2.8);return;}
   if(strike==='cleave'||strike==='sweep'){commit(strike,strike==='sweep'?{x:e.x,z:e.z}:{x:target.x,z:target.z});return;}
   const travel=Math.min(10,d+2),aim={x:e.x+dx/length*travel,z:e.z+dz/length*travel},out=gap(aim,ground);
   if(out>10){aim.x=ground.x+(aim.x-ground.x)/out*10;aim.z=ground.z+(aim.z-ground.z)/out*10;}commit('charge',aim);return;
  }
  const wolf=wolfForm(target,now);
  const options=[-1,1,0].map(sign=>({x:e.x-dx/length*1.8+dz/length*sign*2.5,z:e.z-dz/length*1.8-dx/length*sign*2.5})).filter(p=>inPathTrial(p,-1)&&walkable(p.x,p.z)&&!trialShotBlock(p,target));
  if((wolf||solo&&strike==='quick-arrow')&&d<escapeRules.range&&now>=(escape?.readyAt??0)&&options.length){this.escapes.set(e,{until:now+escapeRules.duration,readyAt:now+escapeRules.cooldown,point:options[0]});set('retreat');e.trail=JSON.stringify({tactic:solo?'last-stand-retreat':'wolf-retreat'});step(options[0],escapeRules.speed);return;}
  // A wolf can catch the hunter after its bounded escape: it must then commit a shot.
  if((!wolf&&!solo&&d<5.8||trialShotBlock(e,target))&&options.length){if(e.phase!=='chase')set('chase');step(options[0],2.5);return;}
  const ally=this.partner(e),flank=this.flanks.get(e);
  if(flank&&now<flank.until&&gap(e,flank.point)>.4){if(e.phase!=='chase')set('chase');e.trail=JSON.stringify({tactic:'flank'});step(flank.point,2.5);return;}
  if(ally&&['tell','charge'].includes(ally.phase)&&now>=(flank?.readyAt??0)&&!wolf){
   const angle=(p:{x:number;z:number})=>{const ax=ally.x-target.x,az=ally.z-target.z,bx=p.x-target.x,bz=p.z-target.z;return (ax*bx+az*bz)/Math.max(.01,Math.hypot(ax,az)*Math.hypot(bx,bz));};
   const positions=[-1,1].map(sign=>({x:e.x+dz/length*sign*4.2,z:e.z-dx/length*sign*4.2})).filter(p=>inPathTrial(p,-1)&&walkable(p.x,p.z)&&!trialShotBlock(p,target)&&gap(p,target)>=5.8&&angle(p)<angle(e)-.04).sort((a,b)=>angle(a)-angle(b));
   if(positions.length){this.flanks.set(e,{point:positions[0],until:now+700,readyAt:now+5500});set('chase');e.trail=JSON.stringify({tactic:'flank'});step(positions[0],2.5);return;}
  }
  commit(strike,{x:target.x,z:target.z});
 }
}
