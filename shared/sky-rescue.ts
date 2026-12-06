import type {CombatHero,Goblin} from './combat';
import {readCombatLoot} from './combat-loot';import {addPersonalDrop} from './loot-drops';
import {emptyRescue,readRescueRecord,rescueRecordOf,type RescueState} from './sky-rescue-model';
import {rescueShip,rescueRepair,rescueDepot,rescueCargoSites,rescueRaiderHomes,rescueGoal,rescueDepartureMs,rescueCooldownMs,isRescueRaider} from './sky-rescue-layout';
const gap=(a:{x:number;z:number},b:{x:number;z:number})=>Math.hypot(a.x-b.x,a.z-b.z);
let sequence=0;
export class SkyRescue{
 readonly state:RescueState=emptyRescue();private changes=new Set<string>();private notices:{id:string;ok:boolean;message:string}[]=[];private until=0;private seenKills=new Set<number>();private actionAt=new Map<string,number>();
 private readonly prefix=Date.now().toString(36)+'-'+(++sequence);
 constructor(private enemies:Goblin[]){}
 private carry(h:CombatHero,value?:{event:string;index:number}){const b=readCombatLoot(h.combatLoot),r=readRescueRecord(b.skyRescue);if(value)r.carry=value;else delete r.carry;b.skyRescue=r;h.combatLoot=JSON.stringify(b);}
 private points(id:string,n:number){let helper=this.state.helpers.find(p=>p.id===id);if(!helper){helper={id,work:0};this.state.helpers.push(helper);}helper.work+=n;this.changes.add(id);}
 private clearEnemies(){for(const g of this.enemies)if(isRescueRaider(g))Object.assign(g,{health:0,phase:'reserve',strike:'',trail:'[]',attackEvent:'',hitEvent:''});}
 private release(players:ReadonlyMap<string,CombatHero>){for(const [id,h]of players)if(rescueRecordOf(h).carry?.event===this.state.id){this.carry(h);this.changes.add(id);}for(const c of this.state.crates)c.owner='';}
 update(players:ReadonlyMap<string,CombatHero>,now:number){
  if(!Number.isFinite(now))return;
  if(this.state.phase==='departing'&&now>=this.state.at+rescueDepartureMs){this.state.phase='cooldown';return;}
  if(this.state.phase==='cooldown'&&now>=this.state.readyAt)this.state.phase='waiting';
  if(this.state.phase==='waiting'&&[...players.values()].some(h=>h.health>0&&gap(h,rescueShip)<34)){
   Object.assign(this.state,emptyRescue(),{id:this.prefix+':'+now,phase:'active',at:now});this.until=now+6*60000;this.seenKills.clear();this.actionAt.clear();let i=0;for(const g of this.enemies)if(isRescueRaider(g)){Object.assign(g,rescueRaiderHomes[i++],{health:75,phase:'idle',strike:'',changedAt:now,hitEvent:'',attackEvent:'',trail:'[]'});}
  }
  if(this.state.phase!=='active')return;
  if(now-this.state.at>=6000)for(const g of this.enemies)if(isRescueRaider(g)&&g.health>0&&g.phase==='idle'){g.phase='chase';g.changedAt=now;}
  for(const [i,c]of this.state.crates.entries()){if(!c.owner)continue;const h=players.get(c.owner),invalid=!h||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||gap(h,rescueShip)>55||h.hitAt>c.pickedAt||h.swingAt>c.pickedAt;
   if(invalid){const id=c.owner;c.owner='';if(h){this.carry(h);this.changes.add(id);this.notices.push({id,ok:false,message:'Cargo returned to its marker. Carry on foot without attacking; a hit drops the load.'});}}
   else if(rescueRecordOf(h).carry?.event!==this.state.id||rescueRecordOf(h).carry?.index!==i)this.carry(h,{event:this.state.id,index:i});
  }
  // A disconnected carrier never removes a crate from the shared event.
  for(const [id,h]of players){const c=rescueRecordOf(h).carry;if(c&&(c.event!==this.state.id||this.state.crates[c.index]?.owner!==id)){this.carry(h);this.changes.add(id);}}
  if(now>=this.until){this.release(players);this.clearEnemies();this.state.phase='cooldown';this.state.readyAt=now+rescueCooldownMs;for(const {id}of this.state.helpers)this.notices.push({id,ok:false,message:'The supply crew withdrew. The rescue has ended; another ship may arrive later.'});}
 }
 action(id:string,h:CombatHero,payload:unknown,players:ReadonlyMap<string,CombatHero>,now:number){
  const fail=(message:string)=>({ok:false,message});if(!Number.isFinite(now)||this.state.phase!=='active')return fail('No rescue is active here.');
  if(!payload||typeof payload!=='object')return fail('Choose a rescue action.');
  if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||!Number.isFinite(h.x)||!Number.isFinite(h.z)||gap(h,rescueShip)>55)return fail('Land, dismount and finish your activity to help the crew.');
  const {action,index}=payload as {action?:unknown;index?:unknown},carried=this.state.crates.findIndex(c=>c.owner===id);let message='';
  if(action==='drop'){if(carried<0)return fail('You are not carrying cargo.');this.state.crates[carried].owner='';this.carry(h);this.changes.add(id);return {ok:true,message:'Cargo returned to its marker.'};}
  if(now-(this.actionAt.get(id)??-Infinity)<900)return fail('Give the crew a moment before helping again.');
  if(action==='timber'){
   if(gap(h,rescueRepair)>3)return fail('Bring timber to the damaged hull.');if(carried>=0)return fail('Deliver or drop your cargo before repairing.');
   const n=Math.min(2,Math.floor(h.wood??0),rescueGoal-this.state.work);if(n<1)return fail('Bring timber from woodcutting. Each timber repairs 1 point; carrying cargo or defending also helps.');h.wood=(h.wood??0)-n;this.state.timber+=n;this.state.work+=n;this.points(id,n);message='Hull repaired · −'+n+' timber · +'+n+' rescue progress.';
  }else if(action==='pickup'){
   if(carried>=0)return fail('Deliver your current crate first.');if(typeof index!=='number'||!Number.isInteger(index)||index<0||index>=3)return fail('Choose a marked supply crate.');
   const c=this.state.crates[index];if(c.delivered||c.owner)return fail('That crate is already being handled.');if(gap(h,rescueCargoSites[index])>2.8)return fail('Walk closer to the marked crate.');c.owner=id;c.pickedAt=now;this.carry(h,{event:this.state.id,index});this.changes.add(id);message='Cargo secured · Walk to the gold supply flag. E delivers it. Damage or attacking drops the load.';
  }else if(action==='deliver'){
   if(carried<0)return fail('Pick up a marked crate first.');if(gap(h,rescueDepot)>3)return fail('Carry the crate to the gold supply flag.');const c=this.state.crates[carried];if(h.hitAt>c.pickedAt||h.swingAt>c.pickedAt)return fail('Your load was interrupted; pick it up again.');c.owner='';c.delivered=true;this.carry(h);this.state.delivered++;this.state.work=Math.min(rescueGoal,this.state.work+4);this.points(id,4);message='Supplies delivered · +4 rescue progress.';
  }else return fail('Choose a rescue action.');
  this.actionAt.set(id,now);this.finish(players,now);return {ok:true,message};
 }
 defeated(index:number,contributors:ReadonlyMap<string,number>,players:ReadonlyMap<string,CombatHero>,now:number){
  const g=this.enemies[index];if(this.state.phase!=='active'||!g||g.health>0||!isRescueRaider(g)||this.seenKills.has(index))return;this.seenKills.add(index);this.state.defeated++;this.state.work=Math.min(rescueGoal,this.state.work+4);
  for(const [id,at]of contributors){const h=players.get(id);if(h&&h.health>0&&now-at<=20000&&gap(h,g)<=36)this.points(id,2);}this.finish(players,now);
 }
 private finish(players:ReadonlyMap<string,CombatHero>,now:number){if(this.state.phase!=='active'||this.state.work<rescueGoal)return;this.release(players);this.clearEnemies();this.state.phase='departing';this.state.at=now;this.state.readyAt=now+rescueDepartureMs+rescueCooldownMs;
  for(const helper of this.state.helpers){const h=players.get(helper.id);if(!h||h.health<=0||gap(h,rescueShip)>50||helper.work<2)continue;const b=readCombatLoot(h.combatLoot),r=readRescueRecord(b.skyRescue);if(r.lastId===this.state.id)continue;r.lastId=this.state.id;r.lastAt=now;r.clears=Math.min(1e8,r.clears+1);delete r.carry;b.skyRescue=r;
   addPersonalDrop(b.drops,{id:'rescue:'+this.state.id,at:now,...rescueDepot,name:'Supply crew’s thanks',gold:20,scrap:3,leather:1,sabre:0,hits:0,precise:0,counter:0,breaker:0});h.combatLoot=JSON.stringify(b);this.changes.add(helper.id);this.notices.push({id:helper.id,ok:true,message:'Airship rescued! Your personal cache at the gold flag holds 20 gold, 3 Iron Scrap and 1 Cured Leather. Collect it with E.'});
  }
 }
 takeChanges(){const ids=[...this.changes];this.changes.clear();return ids;}
 takeNotices(){return this.notices.splice(0);}
}
