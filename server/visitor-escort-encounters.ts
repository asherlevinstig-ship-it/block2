import {readIslandDevelopment,type IslandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';
import {newGoblin,type Goblin,type CombatHero} from '../shared/combat';
import {groundCombatTarget} from '../shared/combat-presence';
import {kingdomOrigin} from '../shared/kingdom-atlas';
import {residentPath} from '../shared/resident-navigation';
import {observeEscort} from '../shared/visitor-escort';
import {escortMatches} from '../shared/visitor-escort-model';
type Party={id:string;key:string;slot:number;hero:any};
type Slot={key:string;job:string;active:boolean;origin:{x:number;z:number};d:IslandDevelopment;indices:number[];paths:{x:number;z:number}[][]};
/** Two encounters / four shared raiders. Shipment and mission changes commit under the trade lock. */
export class VisitorEscortEncounters{
 private slots:Slot[]=[];
 constructor(private room:any,private makeEnemy:()=>any,private locks:Set<string>,private save:(rows:[string,any][])=>Promise<unknown>){}
 private control(s:Slot,i:number,g:Goblin,players:ReadonlyMap<string,CombatHero>,now:number,dt:number){
  const e=s.d.visitorCommissions?.active?.escort;if(!s.active||!e||e.phase!=='defending'){g.health=0;g.phase='down';return true;}if(!g.health)return true;
  if([...players.values()].some(h=>h.health>0&&groundCombatTarget(h)&&Math.hypot(h.x-g.x,h.z-g.z)<10)){this.room.combat.raidHome(s.indices[i],{x:g.x,z:g.z});return false;}
  const here={x:g.x-s.origin.x,z:g.z-s.origin.z+700};if(Math.hypot(here.x-e.landing.x,here.z-e.landing.z)<=2.5){g.phase=now-e.enemies[i].attackAt<500?'tell':'idle';return true;}
  const path=s.paths[i];let left=Math.min(.1,Math.max(0,dt))*2.4;g.phase='chase';
  while(path.length&&left>0){const p=path[0],x=g.x-s.origin.x,z=g.z-s.origin.z+700,gap=Math.hypot(p.x-x,p.z-z);if(gap<.1){path.shift();continue;}const step=Math.min(gap,left);g.heading=Math.atan2(p.x-x,p.z-z)*180/Math.PI;g.x+=step*(p.x-x)/gap;g.z+=step*(p.z-z)/gap;left-=step;if(step===gap)path.shift();}
  return true;
 }
 private bind(p:Party,d:IslandDevelopment,at:number){const a=d.visitorCommissions!.active!,e=a.escort!;let s=this.slots.find(s=>s.active&&s.key===p.key&&s.job===a.id);if(s){s.d=d;return s;}
  s=this.slots.find(s=>!s.active);if(!s&&this.slots.length>=2)return;
  const paths=e.enemies.map(n=>residentPath(d,n,e.landing).slice(1));if(paths.some(path=>!path.length||Math.hypot(path.at(-1)!.x-e.landing.x,path.at(-1)!.z-e.landing.z)>2.5))return;
  if(!s){s={key:p.key,job:a.id,active:true,origin:kingdomOrigin(p.slot),d,indices:[],paths};this.slots.push(s);}Object.assign(s,{key:p.key,job:a.id,active:true,origin:kingdomOrigin(p.slot),d,paths});
  for(let i=0;i<2;i++){const n=e.enemies[i],point={x:s.origin.x+n.x,z:s.origin.z+n.z-700};if(s.indices[i]===undefined){const enemy=Object.assign(this.makeEnemy(),newGoblin(point,'goblin'),{health:n.health,trail:'escort-raider:'+a.id});this.room.state.goblins.push(enemy);const slot=s;s.indices.push(this.room.combat.addRaidEnemy(enemy,point,(g:Goblin,players:ReadonlyMap<string,CombatHero>,now:number,dt:number)=>this.control(slot,i,g,players,now,dt)));}else{this.room.combat.resetMiningEnemy(s.indices[i],point,true,at);Object.assign(this.room.combat.goblins[s.indices[i]],newGoblin(point,'goblin'),{health:n.health,trail:'escort-raider:'+a.id});}}
  return s;
 }
 private release(s:Slot){s.active=false;for(const i of s.indices){this.room.combat.goblins[i].health=0;this.room.combat.goblins[i].phase='down';}}
 async tick(parties:Party[],identities:Map<string,string>,at:number){let changed=0,failed=0;const candidates=parties.filter(p=>p.hero.combatLoot?.includes('"escort":{')).flatMap(p=>{const d=readIslandDevelopment(readCombatLoot(p.hero.combatLoot).island),a=d.visitorCommissions?.active;return a?.kind==='escort'&&a.escort?[{p,d,a}]:[];}),wanted=new Set(candidates.map(v=>v.p.key+':'+v.a.id));
  for(const s of this.slots)if(s.active&&!wanted.has(s.key+':'+s.job))this.release(s);
  for(const {p,d,a}of candidates){if(this.locks.has(p.key)||a.escort!.phase==='delivered')continue;this.locks.add(p.key);
   try{const e=a.escort!;let slot=this.slots.find(s=>s.active&&s.key===p.key&&s.job===a.id),unavailable=false;
    if(at>=e.arriveAt-20000&&['approach','defending'].includes(e.phase)){slot=this.bind(p,d,at);unavailable=!slot;}
    const actual=slot?slot.indices.map(i=>{const g=this.room.combat.goblins[i];return {x:g.x-slot!.origin.x,z:g.z-slot!.origin.z+700,health:g.health};}):[],participants=slot?slot.indices.flatMap(i=>this.room.combat.raidParticipants(i)).flatMap((hit:{id:string;at:number})=>{const kingdom=identities.get(hit.id);return kingdom?[{kingdom,at:hit.at}]:[];}):[];
    const starting=e.phase==='approach'&&at>=e.arriveAt-20000,result=observeEscort(d,at,actual,participants);let message='';
    if(result.failed||unavailable){const cargo=d.steward.contracts?.cargo,lost=!unavailable&&escortMatches(e,cargo);if(lost){delete d.steward.contracts!.cargo;d.steward.contracts!.status='Escort failed · Paid shipment lost to raiders';if(cargo?.merchant&&d.merchantRoute?.name===cargo.merchant){d.merchantRoute.streak=0;d.merchantRoute.missedVisits++;d.merchantRoute.checkedAt=at;d.merchantRoute.nextVisitAt=Math.max(d.merchantRoute.nextVisitAt,at+300000);d.merchantRoute.status='Shipment lost · Waiting before the next paid trade';delete d.merchantRoute.returning;}}if(d.economy.treasury>4294967295-a.reward)continue;d.economy.treasury+=a.reward;d.economy.ledger=[...d.economy.ledger,{at,kind:'visitor-refund' as const,amount:a.reward,payer:'Unused escort reward'}].slice(-96);message=unavailable?'Escort unavailable · Reward refunded and delivery continues normally.':'Escort failed · Shipment lost. The unused reward returned to the kingdom.';d.visitorCommissions!.last={id:a.id,at,name:a.acceptedName,reward:0,result:message.slice(0,180)};delete d.visitorCommissions!.active;}
    else if(!result.changed)continue;
    else if(result.delivered)message=a.contributedAt?'Shipment arrived safely · Return to the dock for '+a.reward+' gold.':'Shipment arrived safely · No escort combat contribution recorded.';
    else if(starting)message='Raiders approaching the supply airship · Protect its unloading!';
    const draft={...p.hero,combatLoot:JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d})};await this.save([[p.key,draft]]);p.hero.combatLoot=draft.combatLoot;changed++;
    if(slot){slot.d=d;if(d.visitorCommissions?.active?.escort?.phase!=='defending')this.release(slot);}
    if(message)for(const [session,kingdom]of identities)if(kingdom===a.acceptedBy)this.room.clients?.find((c:any)=>c.sessionId===session)?.send('visitor-job-result',{ok:!result.failed,message});
   }catch{failed++;}finally{this.locks.delete(p.key);}
  }return {changed,failed};
 }
}
