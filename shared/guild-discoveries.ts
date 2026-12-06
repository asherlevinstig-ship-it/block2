import type {GuildRecord} from './guilds';
import type {WingId} from './guild-wings';
import {wingBuilt,wingView} from './guild-wings';
import {readCombatLoot} from './combat-loot';
import {familiarBook} from './familiar-model';
import {vaultLanding} from './vault-island';
export const discoveryStation={x:7,z:525,radius:3.2};
export const discoveryPlans={
 workshop:{name:'Recovered weapon rack',wood:18,gold:60,description:'Restore the wreck’s weapon plans. Unlock Windglass Sword crafting: 35 gold, 6 timber, 6 unkept Iron Scrap and 1 Guardian Relic.'},
 conservatory:{name:'Fox recovery pen',wood:16,gold:45,description:'Give the rescued fox a safe home. Recovery continues while everyone is away. Treats help it heal faster.'},
 'war-room':{name:'Recovered map table',wood:20,gold:55,description:'Restore the wreck’s navigation chart. Reveal Vaultreach Isle and track its existing dungeon entrance on the world map.'}
} as const;
export type GuildDiscovery={wing:WingId;wood:number;gold:number;builtAt?:number;lastCareAt?:number;lastCarer?:string;care:number;chartedAt?:number;thanks:string[];contributors:{key:string;name:string;wood:number;gold:number}[]};
export const discoveryUnlocked=(g:GuildRecord)=>(!!g.skywreckLog?.first||!!g.skywreck?.completedAt)&&g.skywreck?.wing===g.wing?.selected&&wingBuilt(wingView(g));
export function discoveryBuilt(d?:GuildDiscovery){if(!d)return false;const p=discoveryPlans[d.wing];return !!p&&!!d.builtAt&&d.wood>=p.wood&&d.gold>=p.gold;}
export const foxHealth=(d:GuildDiscovery,now:number)=>discoveryBuilt(d)?Math.min(100,20+Math.floor(Math.max(0,now-d.builtAt!)/60000)*10+Math.max(0,d.care)*20):20;
export function discoveryView(g:GuildRecord|undefined,key='',now=Date.now()){
 if(!g?.wing?.selected)return;const wing=g.wing.selected,d=g.discovery?.wing===wing?g.discovery:undefined;
 return {wing,unlocked:discoveryUnlocked(g),wood:d?.wood??0,gold:d?.gold??0,built:discoveryBuilt(d),builtAt:d?.builtAt??0,health:d?foxHealth(d,now):20,careReadyAt:(d?.lastCareAt??0)+60000,lastCarer:d?.lastCarer??'',thanked:!!d?.thanks.includes(key),charted:!!d?.chartedAt,contributors:(d?.contributors??[]).map(c=>({name:c.name,wood:c.wood,gold:c.gold}))};
}
export type DiscoveryView=ReturnType<typeof discoveryView>;
export const vaultDiscoveryTarget={...vaultLanding,name:'Vaultreach · Aether Vault dungeon'};
export function craftDiscoverySword(h:{combatLoot?:string;windglassSword?:boolean;gold:number;wood?:number;relics?:number}){
 const fail=(message:string)=>({ok:false as const,message});if(h.windglassSword)return fail('You already own a Windglass Sword. Equip it in Inventory.');const b=readCombatLoot(h.combatLoot);if(h.gold<35||(h.wood??0)<6||b.bag.scrap-b.kept.scrap<6||(h.relics??0)<1)return fail('Crafting needs 35 gold, 6 timber, 6 unkept Iron Scrap and 1 Guardian Relic.');return {ok:true as const,message:'Windglass Sword crafted · Equip it in Inventory.',goldCost:35,woodCost:6,relicCost:1,loot:JSON.stringify({...b,bag:{...b.bag,scrap:b.bag.scrap-6}})};
}
export function discoveryFoxCare(h:{combatLoot?:string},d:GuildDiscovery,now:number){
 const fail=(message:string)=>({ok:false as const,message});if(foxHealth(d,now)>=100)return fail('The fox is healthy. Thank you for helping it recover.');if(now<(d.lastCareAt??0)+60000)return fail('Let the fox rest a moment. Another treatment is available shortly.');const b=readCombatLoot(h.combatLoot),f=familiarBook(h);if(!f.treats)return fail('Bring 1 bonding treat. Your Conservatory station can prepare treats.');f.treats--;f.xp=Math.min(1000000,f.xp+3);b.familiars=f;return {ok:true as const,message:'Fox cared for · −1 bonding treat · +3 Bonding XP · Recovery continues while you are away.',loot:JSON.stringify(b)};
}
