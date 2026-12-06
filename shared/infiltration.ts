import {type Goblin} from './combat';
import {creatureSees,quietApproach} from './mob-awareness';
import {readCombatLoot} from './combat-loot';
import {syncStealthPath} from './powers';
export const hiddenStash={x:-45,z:-70,radius:2.1},stashDuration=2400,stashCooldown=120000;
export const infiltrationDefaults={stashAt:0,stashReadyAt:0,infiltrations:0};
export type Infiltrator={x:number;z:number;gold:number;stealth:number;powers:string;combatLoot:string;sneaking:boolean;sprint?:boolean;swordDrawn:boolean;rideMode:string;castAt:number;woodcutTree:string;health:number;hitAt:number;moving?:boolean;dodgeAt?:number;swingAt?:number;stashAt:number;stashReadyAt:number;infiltrations:number};
export function stashStatus(hero:Infiltrator,enemies:Goblin[],now:number){
 const lookout=enemies.find(e=>e.kind==='lookout'),defenders=enemies.filter(e=>e.kind!=='guardian'&&e.health>0),near=Math.hypot(hero.x-hiddenStash.x,hero.z-hiddenStash.z)<=hiddenStash.radius;
 const spotted=defenders.some(e=>creatureSees(e,hero)),engaged=defenders.some(e=>['tell','chase','circle','retreat','recover','lunge','investigate'].includes(e.phase)&&Math.hypot(e.x-hiddenStash.x,e.z-hiddenStash.z)<18);
 let reason='';if(hero.stashReadyAt>now)reason=`Return in ${Math.ceil((hero.stashReadyAt-now)/1000)}s for another infiltration.`;
 else if(!lookout||lookout.health<=0||lookout.phase==='down'||lookout.phase==='return')reason='A living lookout must be guarding these supplies.';
 else if(hero.rideMode!=='off'||hero.health<=0||hero.castAt||hero.woodcutTree)reason='Approach on foot after finishing your activity.';
 else if(!quietApproach(hero))reason='Sheathe your sword and crouch with C.';
 else if(spotted||engaged)reason='Spotted! Let the camp settle, then approach from behind.';
 else if(hero.gold>65529||readCombatLoot(hero.combatLoot).bag.leather>=65535)reason='Make room for 6 gold and 1 Cured Leather first.';
 return {near,spotted,engaged,reason,ready:!reason,lookout};
}
export class CampInfiltration{
 private attempts=new Map<string,{at:number;hitAt:number;x:number;z:number}>();
 constructor(private readonly alert:(point:{x:number;z:number},now:number)=>void){}
 start(id:string,hero:Infiltrator,enemies:Goblin[],now:number){
  if(this.attempts.has(id))return 'You are already quietly taking supplies.';const s=stashStatus(hero,enemies,now);if(!s.near)return 'Approach the guarded supply stash at the rear of Crownwood.';
  if(s.reason){if(s.spotted&&hero.stashReadyAt<=now&&s.lookout?.health){this.alert(hero,now);hero.stashReadyAt=now+10000;}return s.reason;}
  this.attempts.set(id,{at:now,hitAt:hero.hitAt,x:hero.x,z:hero.z});hero.stashAt=now;return 'Stay crouched and still. Watch the lookout’s facing.';
 }
 remove(id:string){this.attempts.delete(id);}
 update(players:ReadonlyMap<string,Infiltrator>,enemies:Goblin[],now:number){const events:{id:string;ok:boolean;message:string}[]=[];
  for(const [id,attempt] of this.attempts){const hero=players.get(id);if(!hero){this.attempts.delete(id);continue;}const status=stashStatus(hero,enemies,now),interrupted=!status.near||Math.hypot(hero.x-attempt.x,hero.z-attempt.z)>.30||hero.hitAt>attempt.hitAt||(hero.dodgeAt??0)>attempt.at||(hero.swingAt??0)>attempt.at;
   if(status.reason||interrupted){hero.stashAt=0;this.attempts.delete(id);const detected=status.spotted||status.engaged||hero.hitAt>attempt.hitAt;if(detected){this.alert(hero,now);hero.stashReadyAt=now+10000;}events.push({id,ok:false,message:detected?'Spotted! The camp has been alerted. No Stealth gained.':interrupted?'You moved away. No supplies taken or Stealth gained.':status.reason});continue;}
   if(now-attempt.at<stashDuration)continue;
   const book=readCombatLoot(hero.combatLoot);book.bag.leather++;hero.combatLoot=JSON.stringify(book);hero.gold+=6;hero.stealth=Math.min(4294967295,hero.stealth+1);hero.infiltrations=Math.min(4294967295,hero.infiltrations+1);hero.stashAt=0;hero.stashReadyAt=now+stashCooldown;syncStealthPath(hero,now);this.attempts.delete(id);events.push({id,ok:true,message:'Supplies lifted! +1 Stealth · +6 gold · +1 Cured Leather'});
  }return events;
 }
}
