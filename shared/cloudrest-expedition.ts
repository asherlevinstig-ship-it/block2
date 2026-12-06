import {cloudrestWeather} from './cloudrest-weather';
import {stormCache} from './cloudrest-weather-layout';
import {addPersonalDrop} from './loot-drops';
import {cloudrestLore,loreMask} from './cloudrest-lore';
import {readCombatLoot} from './combat-loot';
import {readCloudrest} from './cloudrest-model';
import {cloudrestShortcut,cloudrestCamp,cloudrestClue,cloudrestSalvage,sanctuaryResource} from './cloudrest-layout';
export type CloudrestHero={x:number;z:number;health:number;rideMode:string;castAt:number;relics:number;combatLoot?:string;woodcutTree?:string;hitAt?:number;swingAt?:number};
export const cacheRecoveryDuration=4000;
export const cloudrestReturnDelay=10*60*1000;
export const cloudrestSites={shortcut:cloudrestShortcut,camp:cloudrestCamp,clue:cloudrestClue,salvage:cloudrestSalvage,harvest:sanctuaryResource,'harvest-bonus':sanctuaryResource,...Object.fromEntries(cloudrestLore.map(note=>[note.id,{x:note.x,z:note.z}]))} as Record<string,{x:number;z:number}>;
export function cloudrestAction(h:CloudrestHero,action:unknown,now:number){
 if(typeof action!=='string'||action!=='storm-cache'&&!Object.hasOwn(cloudrestSites,action))return {ok:false,message:'Choose an expedition discovery.'};
 const site=action==='storm-cache'?stormCache:cloudrestSites[action as keyof typeof cloudrestSites];
 if(!site||!Number.isFinite(now)||!Number.isFinite(h.x)||!Number.isFinite(h.z)||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return {ok:false,message:'Land, dismount and finish your activity to explore.'};
 if(Math.hypot(h.x-site.x,h.z-site.z)>2.8)return {ok:false,message:'Walk closer to the discovery.'};
 const loot=readCombatLoot(h.combatLoot),b=readCloudrest(loot.cloudrest);let message='';
 if(action==='storm-cache'){const weather=cloudrestWeather(now);if(!weather.cacheOpen)return {ok:false,message:'The roots still cover the cache. Explore after the storm passes.'};if(b.stormClaim===weather.cycleStart)return {ok:false,message:'You already searched this storm’s windfall. Your personal loot is kept safe.'};b.stormClaim=weather.cycleStart;loot.cloudrest=b;addPersonalDrop(loot.drops,{id:'windfall:'+weather.cycleStart,at:now,...stormCache,name:'Storm-revealed supplies',gold:8,scrap:2,leather:1,sabre:0,hits:0,precise:0,counter:0,breaker:0});h.combatLoot=JSON.stringify(loot);return {ok:true,message:'The storm shifted a fallen tree! You found a personal cache: 8 gold, 2 Iron Scrap and 1 Cured Leather. Press E to inspect it.'};}
 const note=cloudrestLore.find(n=>n.id===action);if(note){const mask=loreMask(b.lore);if(mask&note.bit)return {ok:false,message:'This discovery is already in your Journal.'};b.lore=mask|note.bit;loot.cloudrest=b;h.combatLoot=JSON.stringify(loot);return {ok:true,message:'Discovery recorded: '+note.title+(b.lore===7?' · The last crossing is complete in your Journal.':' · Saved in your Journal.'),discovery:note.id};}
 if(action==='shortcut'){if(b.shortcut)return {ok:false,message:'You already charted this shortcut.'};b.shortcut=true;message='Old skykeeper bridge discovered. The hidden crossing joins the lower trail to the ruins above.';}
 if(action==='camp'){b.camp=true;message='Survey camp discovered. Reach the supply cache by the main road, lower trail or sky. Fighting the Guardian is optional; its relic earns bonus Windglass.';}
 if(action==='clue'){b.clue=true;message='The skykeepers carried supplies to the high sanctuary. Recover the storehouse cache by any route. A guardian relic can be exchanged there for extra Windglass, but is not required.';}
 if(action==='salvage'){
  if(b.recovery){delete b.recovery;message='Cache recovery cancelled. Your supplies are safe.';}
  else{if(now<b.readyAt)return {ok:false,message:'The supply cache is empty. Return after the sanctuary settles.'};if(b.salvage)return {ok:false,message:'You already recovered this expedition’s salvage.'};if(loot.bag.scrap>65533)return {ok:false,message:'Make room for 2 Iron Scrap before salvaging.'};b.recovery={at:now,x:h.x,z:h.z,hitAt:h.hitAt??0};message='Recovering supplies · 4 seconds. Stay close; moving, attacking or taking damage interrupts. Allies can cover you.';}
 }
 if(action==='harvest'||action==='harvest-bonus'){
  if(!b.salvage)return {ok:false,message:'First recover the supply cache in Cloudrest’s storehouse. Any route works; no ability or guardian kill is required.'};
  if(now<b.readyAt)return {ok:false,message:'The sanctuary is recovering. Return in '+Math.ceil((b.readyAt-now)/60000)+' minutes.'};
  const bonus=action==='harvest-bonus',amount=bonus?2:1;
  if(bonus&&h.relics<1)return {ok:false,message:'Bonus offering needs 1 guardian relic. You can awaken 1 Windglass without it.'};
  if(b.glass>999-amount)return {ok:false,message:'Make room in your Windglass pouch before claiming.'};
  if(bonus)h.relics--;b.glass+=amount;b.claims++;b.salvage=false;delete b.recovery;b.readyAt=now+cloudrestReturnDelay;b.lastClaim={at:now,glass:amount,bonus};
  message='Windglass awakened! '+(bonus?'−1 guardian relic · +2 Windglass.':'+1 Windglass · No relic spent.')+' Expedition complete. Craft a Skykeeper Beacon at home with 4 wood and 1 Windglass.';
 }
 loot.cloudrest=b;h.combatLoot=JSON.stringify(loot);return {ok:true,message};
}

/** Server/solo tick only. Rewards use the latest inventory, never a captured starting copy. */
const recoveryCache=new WeakMap<CloudrestHero,{raw:string|undefined;active:boolean}>();
export function advanceCloudrestRecovery(h:CloudrestHero,now:number):{ok:boolean;message:string}|undefined{
 let cached=recoveryCache.get(h);if(!cached||cached.raw!==h.combatLoot){cached={raw:h.combatLoot,active:!!readCombatLoot(h.combatLoot).cloudrest?.recovery};recoveryCache.set(h,cached);}if(!cached.active)return;
 const loot=readCombatLoot(h.combatLoot),b=readCloudrest(loot.cloudrest),r=b.recovery;if(!r||!Number.isFinite(now))return;
 const moved=Math.hypot(h.x-r.x,h.z-r.z)>.65||Math.hypot(h.x-cloudrestSalvage.x,h.z-cloudrestSalvage.z)>2.8;
 const interrupted=moved||h.health<=0||h.rideMode!=='off'||!!h.castAt||!!h.woodcutTree||(h.hitAt??0)>r.hitAt||(h.swingAt??0)>r.at;
 if(!interrupted&&now<r.at+cacheRecoveryDuration)return;
 delete b.recovery;let result:{ok:boolean;message:string};
 if(interrupted)result={ok:false,message:'Cache recovery interrupted. Try again when safe; nothing was spent.'};
 else if(b.salvage||now<b.readyAt)result={ok:false,message:'These supplies have already been recovered.'};
 else if(loot.bag.scrap>65533)result={ok:false,message:'Make room for 2 Iron Scrap, then recover the cache again.'};
 else{loot.bag.scrap+=2;b.salvage=true;b.recoveredAt=now;result={ok:true,message:'Recovered 2 Iron Scrap and sanctuary supplies. Take any route to the high sanctuary. The Guardian is optional; its relic adds a bonus.'};}
 loot.cloudrest=b;h.combatLoot=JSON.stringify(loot);return result;
}
