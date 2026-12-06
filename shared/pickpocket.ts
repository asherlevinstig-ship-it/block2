import {powerActive,consumePower,syncStealthPath} from './powers';
import {indoors} from './world';
export const pickpocketRange=2.2,pickpocketCooldown=15000,sameVictimCooldown=120000;
export type PickpocketPlayer={x:number;z:number;gold:number;stealth:number;stealReadyAt:number;health:number;rideMode:string;castAt:number;woodcutTree?:string;pvpShieldUntil?:number;name?:string;heading?:number;sneaking?:boolean;sprint?:boolean;swordDrawn?:boolean;powers?:string};
export type TheftResult={attempted:boolean;success:boolean;amount:number;message:string};
export type TheftScene={at:number;thiefId:string;victimId:string;thiefName:string;victimName:string;thiefX:number;thiefZ:number;victimX:number;victimZ:number;success:boolean;amount:number;stealthGain:number};
export const pickpocketChance=(stealth:number)=>.5+Math.max(0,Math.min(50,stealth))*.005;
export const pickpocketGold=(a:PickpocketPlayer,b:PickpocketPlayer)=>Math.max(0,Math.min(b.gold,Math.max(1,Math.floor(b.gold*.1)),Math.min(20,5+Math.floor(Math.max(0,a.stealth)/10)),65535-a.gold));
export function pickpocketApproach(a:PickpocketPlayer,b:PickpocketPlayer,now:number){
 const angle=(b.heading??0)*Math.PI/180,dx=a.x-b.x,dz=a.z-b.z,length=Math.hypot(dx,dz),dot=length>.01?(Math.sin(angle)*dx+Math.cos(angle)*dz)/length:1;
 const behind=dot<-.45,loud=!!a.swordDrawn||!!a.sprint,quiet=!!a.sneaking&&!loud;
 const chance=Math.max(.1,Math.min(.9,pickpocketChance(a.stealth)+(quiet?.10:0)+(behind?.15:0)-(loud?.25:0)+(powerActive(a,'shadowhand',now)?.20:0)));
 return {behind,quiet,loud,chance,awakened:powerActive(a,'shadowhand',now),awareness:loud||!behind&&!quiet?'Spotted':behind&&quiet?'Unnoticed':'Suspicious'};
}
export function setSneaking(hero:PickpocketPlayer,value:unknown,now:number){if(typeof value!=='boolean')return 'Choose crouch or stand.';if(value&&(hero.rideMode!=='off'||hero.castAt||hero.woodcutTree||hero.swordDrawn||hero.health<=0))return 'Sheathe your sword and finish your activity before crouching.';hero.sneaking=value;hero.sprint=false;return value?'Crouching · Approach from behind for better odds.':'Standing up.';}
export function pickpocketBlock(a:PickpocketPlayer,b:PickpocketPlayer,now:number){
 if(a===b)return 'Choose another player.';
 if(indoors(a.x,a.z)||indoors(b.x,b.z))return 'Pickpocketing is only available outdoors.';
 if(a.rideMode!=='off'||b.rideMode!=='off')return 'Both players must be on foot.';
 if(a.health<=0||b.health<=0)return 'That player is unavailable.';
 if(a.castAt||a.woodcutTree)return 'Finish your current activity first.';
 if(Math.hypot(a.x-b.x,a.z-b.z)>pickpocketRange)return 'Move closer to that player.';
 if((b.pvpShieldUntil??0)>now)return 'That player has arrival protection.';
 if(a.stealReadyAt>now)return `Wait ${Math.ceil((a.stealReadyAt-now)/1000)}s before another attempt.`;
 if(b.gold<1)return 'That player has no gold to steal.';
 if(a.gold>=65535)return 'Your gold pouch is full.';
 return '';
}
export class Pickpocketing{
 private pairs=new Map<string,Map<string,number>>();private nextCleanup=0;
 constructor(private readonly roll=Math.random){}
 attempt(thiefId:string,victimId:string,a:PickpocketPlayer,b:PickpocketPlayer,now:number):TheftResult{
  const invalid=thiefId===victimId?'Choose another player.':pickpocketBlock(a,b,now);if(invalid)return {attempted:false,success:false,amount:0,message:invalid};
  if(now>=this.nextCleanup){for(const [id,targets] of this.pairs){for(const [target,until] of targets)if(until<=now)targets.delete(target);if(!targets.size)this.pairs.delete(id);}this.nextCleanup=now+30000;}
  const targets=this.pairs.get(thiefId)??new Map<string,number>(),until=targets.get(victimId)??0;
  if(until>now)return {attempted:false,success:false,amount:0,message:`Give that player a break. Try again in ${Math.ceil((until-now)/1000)}s.`};
  a.stealReadyAt=now+pickpocketCooldown;targets.set(victimId,now+sameVictimCooldown);this.pairs.set(thiefId,targets);
  const chance=pickpocketApproach(a,b,now).chance;consumePower(a,'shadowhand',now);
  if(this.roll()>=chance)return {attempted:true,success:false,amount:0,message:'Caught! No gold taken and no Stealth gained.'};
  const amount=pickpocketGold(a,b);if(!amount)return {attempted:false,success:false,amount:0,message:'No gold could be taken.'};
  a.gold+=amount;b.gold-=amount;const before=a.stealth;a.stealth=Math.min(4294967295,a.stealth+1);if(a.powers)syncStealthPath(a as {powers:string;stealth:number},now);
  return {attempted:true,success:true,amount,message:`Stole ${amount} gold · ${a.stealth>before?'+1 Stealth':'Stealth at maximum'}`};
 }
}
