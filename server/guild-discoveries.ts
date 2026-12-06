import {guildData,saveGuildProfile} from './profiles';
import {guildKey,guildOperation,guildState} from './guilds';
import {badgeFor} from '../shared/guilds';
import {guildProjectBoard,inGuildRoom} from '../shared/guild-room';
import {discoveryStation,discoveryPlans,discoveryUnlocked,discoveryBuilt,foxHealth,craftDiscoverySword,discoveryFoxCare} from '../shared/guild-discoveries';
import {readCombatLoot} from '../shared/combat-loot';import {familiarBook} from '../shared/familiar-model';import {guildNotice} from './guild-chat';
type Builder={name:string;x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree:string;combatLoot?:string;gold:number;wood?:number;relics?:number;windglassSword?:boolean;hitAt?:number;swingAt?:number};
/** Uses the same registry queue as votes, guild roles, expeditions and contributions. */
export function guildDiscoveryAction(key:string,h:Builder,payload:unknown,active:()=>boolean=()=>true,sessionGuild?:string){return guildOperation(async()=>{
 const now=Date.now(),k=guildKey(key),data=structuredClone(guildData()),badge=badgeFor(data,k),g=data.guilds.find(g=>g.id===badge?.id),p=payload as {action?:unknown;resource?:unknown};
 const fail=(message:string)=>({ok:false,message,view:guildState(key)});
 if(!active()||!g||sessionGuild!==g.id||!inGuildRoom(h.x,h.z)||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||now-(h.hitAt??0)<4500||now-(h.swingAt??0)<1200)return fail('Visit your guild hall on foot after finishing your activity.');
 const atBoard=Math.hypot(h.x-guildProjectBoard.x,h.z-guildProjectBoard.z)<=guildProjectBoard.radius,atStation=Math.hypot(h.x-discoveryStation.x,h.z-discoveryStation.z)<=discoveryStation.radius;
 if(!p||!['discovery-contribute','discovery-craft','discovery-care','discovery-thanks','discovery-chart'].includes(String(p.action)))return fail('Choose a discovery project action.');
 if(p.action==='discovery-contribute'?!atBoard:!atBoard&&!atStation)return fail('Approach the project table to build, or the finished discovery to use it.');
 if(!discoveryUnlocked(g))return fail('Complete and report your guild’s Skywreck expedition to recover these plans.');
 const wing=g.wing!.selected!,plan=discoveryPlans[wing];let d=g.discovery;if(d&&d.wing!==wing)return fail('The saved discovery does not match your guild wing.');d??=g.discovery={wing,wood:0,gold:0,care:0,thanks:[],contributors:[]};
 let goldCost=0,woodCost=0,relicCost=0,loot=h.combatLoot,sword=h.windglassSword,message='';
 if(p.action==='discovery-contribute'){
  if(discoveryBuilt(d))return fail('This discovery is already built.');if(p.resource!=='wood'&&p.resource!=='gold')return fail('Choose timber or gold.');const r=p.resource,amount=Math.min(r==='wood'?5:10,plan[r]-d[r],r==='wood'?h.wood??0:h.gold);if(amount<=0)return fail(d[r]>=plan[r]?'That material requirement is already funded.':'You do not have that material to contribute.');d[r]+=amount;if(r==='wood')woodCost=amount;else goldCost=amount;let c=d.contributors.find(c=>c.key===k);if(!c)d.contributors.push(c={key:k,name:h.name.slice(0,20),wood:0,gold:0});c[r]+=amount;if(d.wood>=plan.wood&&d.gold>=plan.gold)d.builtAt=now;message=d.builtAt?plan.name+' built · Available to every guild member.':'Contributed '+amount+' '+(r==='wood'?'timber':'gold')+' to '+plan.name+'.';
 }else{
  if(!discoveryBuilt(d))return fail('Finish building the recovered discovery first.');
  if(p.action==='discovery-craft'){if(wing!=='workshop')return fail('Weapon plans require a Workshop rack.');const r=craftDiscoverySword(h);if(!r.ok)return fail(r.message);goldCost=r.goldCost;woodCost=r.woodCost;relicCost=r.relicCost;loot=r.loot;sword=true;message=r.message;}
  else if(p.action==='discovery-care'){if(wing!=='conservatory')return fail('Animal recovery requires the Conservatory pen.');const r=discoveryFoxCare(h,d,now);if(!r.ok)return fail(r.message);d.care++;d.lastCareAt=now;d.lastCarer=h.name.slice(0,20);loot=r.loot;message=r.message;}
  else if(p.action==='discovery-thanks'){if(wing!=='conservatory'||foxHealth(d,now)<100)return fail('Let the fox finish recovering first.');if(d.thanks.includes(k))return fail('You already received the recovery supply gift.');const b=readCombatLoot(h.combatLoot),f=familiarBook(h);if(f.treats>9995)return fail('Make room for 4 bonding treats.');f.treats+=4;b.familiars=f;loot=JSON.stringify(b);d.thanks.push(k);message='The fox is healthy · +4 bonding treats from the recovery supplies. This is a rescued animal, not an automatically bonded familiar.';}
  else{if(wing!=='war-room')return fail('Navigation charts require a War room map table.');if(d.chartedAt)return fail('Vaultreach is already charted. Track it from the map table.');d.chartedAt=now;message='Navigation chart restored · Vaultreach Isle revealed. Track its Aether Vault dungeon from the map table.';}
 }
 const old={gold:h.gold,wood:h.wood,relics:h.relics,combatLoot:h.combatLoot,windglassSword:h.windglassSword};h.gold-=goldCost;h.wood=(h.wood??0)-woodCost;if(relicCost)h.relics=(h.relics??0)-relicCost;h.combatLoot=loot;if(sword!==undefined)h.windglassSword=sword;
 try{await saveGuildProfile(data,key,h);}catch{Object.assign(h,old);return fail('Could not save the discovery. Your materials and items are unchanged. Please retry.');}
 if(p.action==='discovery-contribute'||p.action==='discovery-care'||p.action==='discovery-chart')guildNotice(g.id,h.name,message);
 return {ok:true,message,view:guildState(key)};
 });}
