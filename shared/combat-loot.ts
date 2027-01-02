import {readDungeonShards,type DungeonShardStack} from './dungeon-shards';
import {dungeonWeapons,isDungeonWeapon,readDungeonArsenal,type DungeonArsenal,type DungeonWeaponId} from './dungeon-loot-model';
import {readIslandDevelopment,type IslandDevelopment} from './island-development';
import {readGuildBadge,type GuildBadge} from './guilds';
import {readStarfall,type StarfallBook} from './starfall-model';
import {readUpgradeGoal,type UpgradeGoalBook} from './upgrade-goal-model';
import {readRescueRecord,type RescueRecord} from './sky-rescue-model';
import {readStormreach,type StormreachBook} from './stormreach-model';
import {readCloudrest,type CloudrestBook} from './cloudrest-model';
import {readIronwoodGear,type IronwoodGear} from './ironwood-gear-model';
import {readTwinfangLoot,twinfangGear,type TwinfangLoot} from './twinfang-loot-model';
import {readFamiliars,type FamiliarBook} from './familiar-model';
import {readFarm,type FarmBook} from './farming';
import {inDungeon} from './dungeon-layout';
import {readExpedition,noteExpeditionLoot,type ExpeditionLog} from './expedition-model';
import {readArmour,type ArmourBook} from './armour-model';
import {readFirstUpgrade,type FirstUpgrade} from './first-upgrade-model';
import {readCombatLesson,type CombatLesson} from './combat-lesson-model';
import {readDrop,readDrops,type PersonalDrop,type DropReceipt} from './loot-drops';
export const combatItems=[
 {id:'scrap',name:'Iron Scrap',price:4,color:'#adbbb8',rarity:'Common',description:'Recovered metal. Keep it in your bag or sell it to Bran.'},
 {id:'leather',name:'Cured Leather',price:7,color:'#c39b6a',rarity:'Common',description:'A usable strip of leather from the guard’s supplies.'},
 {id:'sabre',name:'Crownwood Sabre',price:30,color:'#9ecf93',rarity:'Uncommon',description:'36 damage against creatures; 22 against the Cloudrest Guardian. Your first one is kept safe.'}
] as const;
export type CombatItemId=typeof combatItems[number]['id'];
export type GuardReward={at:number;scrap:number;leather:number;sabre:number;gold:number};
export type LootBook={dungeonShards?:DungeonShardStack[];arsenal?:DungeonArsenal;island?:IslandDevelopment;guildCargo?:boolean;guild?:GuildBadge;starfall?:StarfallBook;goal?:UpgradeGoalBook;skyRescue?:RescueRecord;stormreach?:StormreachBook;cloudrest?:CloudrestBook;ironwoodGear?:IronwoodGear;twinfang:TwinfangLoot;familiars?:FamiliarBook;farm?:FarmBook;expedition?:ExpeditionLog;armour:ArmourBook;upgrade:FirstUpgrade;lesson:CombatLesson;drops:PersonalDrop[];receipt?:DropReceipt;version:1;bag:Record<CombatItemId,number>;kept:Record<CombatItemId,number>;guardKills:number;campTicket?:string;campClaimed?:string;campClears?:number;equipped:DungeonWeaponId|'best'|'sabre'|'starter'|'iron'|'windglass'|'trial';last?:GuardReward};
const empty=()=>({scrap:0,leather:0,sabre:0});const bounded=(n:unknown,max=65535)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(max,Math.floor(n))):0;
let measureLootReads=false;
let renderReads:Map<string|undefined,LootBook>|undefined;
let readonlyRenderViews=false;
const presentationBooks=new Map<string|undefined,LootBook>();
function freezeView<T>(value:T):T{if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const child of Object.values(value))freezeView(child);Object.freeze(value);}return value;}
function presentationBook(text?:string){let book=presentationBooks.get(text);if(book){presentationBooks.delete(text);presentationBooks.set(text,book);return book;}if(measureLootReads)lootDecodeCount++;book=freezeView(readCombatLootFresh(text));presentationBooks.set(text,book);if(presentationBooks.size>16)presentationBooks.delete(presentationBooks.keys().next().value);return book;}
/** Only renderer selectors may share this frozen view. Actions always use readCombatLoot. */
export function viewCombatLoot(text?:string):LootBook{
 if(!readonlyRenderViews)return readCombatLoot(text);
 const start=measureLootReads?performance.now():0;
 try{return presentationBook(text);}finally{if(measureLootReads){lootReadCount++;lootReadMs+=performance.now()-start;}}
}
export let lootReadCount=0,lootReadMs=0,lootDecodeCount=0,lootCopyCount=0;
export function resetLootReadTiming(){measureLootReads=true;lootReadCount=lootReadMs=lootDecodeCount=lootCopyCount=0;}
/** Scope immutable templates to one synchronous rendering update; callers still own mutable copies. */
export function beginLootReadFrame(readonlyViews=false){renderReads=new Map();readonlyRenderViews=readonlyViews;}
export function endLootReadFrame(){renderReads=undefined;readonlyRenderViews=false;}
function readFrameLoot(text?:string):LootBook{
 if(!renderReads||typeof structuredClone!=='function'){if(measureLootReads)lootDecodeCount++;return readCombatLootFresh(text);}
 let template=renderReads.get(text);
 if(!template){if(measureLootReads&&!readonlyRenderViews)lootDecodeCount++;template=readonlyRenderViews?presentationBook(text):readCombatLootFresh(text);if(renderReads.size<16)renderReads.set(text,template);}
 if(measureLootReads)lootCopyCount++;return structuredClone(template);
}
export function readCombatLoot(text?:string):LootBook{if(!measureLootReads)return readFrameLoot(text);const start=performance.now();try{return readFrameLoot(text);}finally{lootReadCount++;lootReadMs+=performance.now()-start;}}
function readCombatLootFresh(text?:string):LootBook{const b:LootBook={twinfang:readTwinfangLoot(),armour:readArmour(),upgrade:readFirstUpgrade(undefined),lesson:readCombatLesson(undefined),drops:[],version:1,bag:empty(),kept:empty(),guardKills:0,equipped:'best'};try{const r=JSON.parse(text??'');if(r.version!==1)return b;if(Array.isArray(r.dungeonShards))b.dungeonShards=readDungeonShards(r.dungeonShards);if(readDungeonArsenal(r.arsenal))b.arsenal=readDungeonArsenal(r.arsenal);if(r.island)b.island=readIslandDevelopment(r.island);if(r.stormreach)b.stormreach=readStormreach(r.stormreach);if(r.cloudrest)b.cloudrest=readCloudrest(r.cloudrest);if(r.guildCargo===true)b.guildCargo=true;if(r.guild)b.guild=readGuildBadge(r.guild);if(r.starfall)b.starfall=readStarfall(r.starfall);if(r.goal)b.goal=readUpgradeGoal(r.goal);if(r.skyRescue)b.skyRescue=readRescueRecord(r.skyRescue);b.twinfang=readTwinfangLoot(r.twinfang);if(r.ironwoodGear)b.ironwoodGear=readIronwoodGear(r.ironwoodGear);if(r.familiars)b.familiars=readFamiliars(r.familiars);if(r.farm)b.farm=readFarm(JSON.stringify(r.farm));const expedition=readExpedition(r.expedition);if(expedition)b.expedition=expedition;b.armour=readArmour(r.armour);b.upgrade=readFirstUpgrade(r.upgrade);b.lesson=readCombatLesson(r.lesson);b.drops=readDrops(r.drops);const receipt=readDrop(r.receipt);if(receipt&&Number.isFinite(r.receipt.collectedAt))b.receipt={...receipt,collectedAt:r.receipt.collectedAt};for(const p of combatItems){b.bag[p.id]=bounded(r.bag?.[p.id]);b.kept[p.id]=Math.min(b.bag[p.id],bounded(r.kept?.[p.id]));}b.guardKills=bounded(r.guardKills,1e8);for(const key of ['campTicket','campClaimed'] as const)if(typeof r[key]==='string'&&r[key].length<=80)b[key]=r[key];if(r.campClears)b.campClears=bounded(r.campClears,1e8);b.equipped=isDungeonWeapon(r.equipped)&&b.arsenal?.owned.includes(r.equipped)?r.equipped:r.equipped==='trial'&&b.twinfang.owned.includes('blade')?'trial':r.equipped==='sabre'&&b.bag.sabre?'sabre':['starter','iron','windglass'].includes(r.equipped)?r.equipped:'best';if(r.last&&Number.isFinite(r.last.at))b.last={at:r.last.at,scrap:bounded(r.last.scrap,2),leather:bounded(r.last.leather,1),sabre:bounded(r.last.sabre,1),gold:bounded(r.last.gold,8)};}catch{}return b;}
export function awardGuardLoot(p:{combatLoot?:string},roll:()=>number,now:number,gold=8){const b=readCombatLoot(p.combatLoot),first=!b.bag.sabre;const last={at:now,scrap:roll()<.5?1:2,leather:roll()<.35?1:0,sabre:roll()<.12?1:0,gold};for(const k of ['scrap','leather','sabre'] as const){const before=b.bag[k];b.bag[k]=Math.min(65535,before+last[k]);last[k]=b.bag[k]-before;}if(first&&last.sabre)b.kept.sabre=1;b.guardKills=Math.min(1e8,b.guardKills+1);b.last=last;p.combatLoot=JSON.stringify(b);return last;}
export function equippedWeapon(p:{combatLoot?:string;ironSword?:boolean;windglassSword?:boolean}){const b=viewCombatLoot(p.combatLoot),special=dungeonWeapons.find(w=>b.arsenal?.owned.includes(w.id)&&(b.equipped===w.id||b.equipped==='best'));if(special){const best=b.equipped==='best'?dungeonWeapons.filter(w=>b.arsenal?.owned.includes(w.id)).sort((a,b)=>b.damage-a.damage)[0]:special;return {id:best.id,name:best.name,damage:best.damage,guardian:best.guardian};}if(b.equipped==='trial'&&b.twinfang.owned.includes('blade'))return {id:'trial',name:twinfangGear.blade.name,damage:twinfangGear.blade.damage,guardian:twinfangGear.blade.guardian};if(b.equipped==='starter')return {id:'starter',name:'Starter Sword',damage:25,guardian:18};if(b.equipped==='iron'&&p.ironSword)return {id:'iron',name:'Iron Sword',damage:34,guardian:21};if(b.equipped==='windglass'&&p.windglassSword)return {id:'windglass',name:'Windglass Sword',damage:37,guardian:23};if(b.equipped==='best'&&b.twinfang.owned.includes('blade')&&!p.windglassSword&&!b.bag.sabre)return {id:'trial',name:twinfangGear.blade.name,damage:35,guardian:22};return b.equipped==='sabre'&&b.bag.sabre?{id:'sabre',name:'Crownwood Sabre',damage:36,guardian:22}:p.windglassSword?{id:'windglass',name:'Windglass Sword',damage:37,guardian:23}:p.ironSword?{id:'iron',name:'Iron Sword',damage:34,guardian:21}:{id:'starter',name:'Starter Sword',damage:25,guardian:18};}
export function lootAction(p:{combatLoot?:string;ironSword?:boolean;windglassSword?:boolean;castAt:number;rideMode:string},payload:unknown){if(!payload||typeof payload!=='object')return 'Choose an item.';const {action,id,delta}=payload as {action?:unknown;id?:unknown;delta?:unknown},b=readCombatLoot(p.combatLoot);
 if(action==='equip'){if(p.castAt||p.rideMode!=='off')return 'Finish fishing and dismount before changing weapons.';if(isDungeonWeapon(id)&&b.arsenal?.owned.includes(id))b.equipped=id;else if(id==='trial'&&b.twinfang.owned.includes('blade'))b.equipped='trial';else if(id==='sabre'&&b.bag.sabre)b.equipped='sabre';else if(id==='best')b.equipped='best';else if(id==='starter'||id==='iron'&&p.ironSword||id==='windglass'&&p.windglassSword)b.equipped=id;else return 'You do not own that weapon.';}
 else if(action==='keep'){const item=combatItems.find(v=>v.id===id);if(!item||(delta!==1&&delta!==-1))return 'Choose a valid item.';const n=b.kept[item.id]+delta;if(n<0||n>b.bag[item.id])return 'You can only keep items in your bag.';b.kept[item.id]=n;}
 else return 'Choose an item action.';p.combatLoot=JSON.stringify(b);return action==='equip'?(b.equipped==='best'?'Your best other sword is equipped.':equippedWeapon(p).name+' equipped.'):'Kept items updated.';
}
export function combatLootQuote(p:{combatLoot?:string;gold:number}){const b=readCombatLoot(p.combatLoot),sold=empty();let space=Math.max(0,65535-p.gold),count=0,gold=0;for(const item of combatItems){const protectedCount=Math.max(b.kept[item.id],item.id==='sabre'&&b.equipped==='sabre'?1:0),n=Math.max(0,Math.min(b.bag[item.id]-protectedCount,Math.floor(space/item.price)));sold[item.id]=n;count+=n;gold+=n*item.price;space-=n*item.price;}return {sold,count,gold};}
export function sellCombatLoot(p:{combatLoot?:string;gold:number}){const sale=combatLootQuote(p);if(!sale.count)return;const b=readCombatLoot(p.combatLoot);for(const item of combatItems)b.bag[item.id]-=sale.sold[item.id];p.combatLoot=JSON.stringify(b);p.gold+=sale.gold;return {count:sale.count,gold:sale.gold};}

export function collectPersonalLoot(p:{combatLoot?:string;x:number;z:number;gold:number;health:number;rideMode:string;castAt:number},id:unknown,now:number){
 const b=readCombatLoot(p.combatLoot),d=b.drops.find(d=>d.id===id);if(!d)return {ok:false,message:'This loot is no longer available.'};
 if(p.health<=0||p.rideMode!=='off'||p.castAt)return {ok:false,message:'Finish your activity and dismount to collect loot.'};
 if(Math.hypot(p.x-d.x,p.z-d.z)>3.5)return {ok:false,message:'Move closer to your loot bag.'};
 const got={...d,collectedAt:now};got.gold=Math.max(0,Math.min(d.gold,65535-p.gold));p.gold+=got.gold;const first=!b.bag.sabre;
 for(const k of ['scrap','leather','sabre'] as const){got[k]=Math.min(d[k],65535-b.bag[k]);b.bag[k]+=got[k];d[k]-=got[k];}d.gold-=got.gold;if(first&&got.sabre)b.kept.sabre=Math.max(1,b.kept.sabre);
 if(d.armour){if(!b.armour.owned.includes(d.armour))b.armour.owned.push(d.armour);delete d.armour;}
 if(!(got.gold+got.scrap+got.leather+got.sabre+(got.armour?1:0)))return {ok:false,message:'Your gold or inventory is full. Your loot stays here.'};
 const remaining=d.gold+d.scrap+d.leather+d.sabre+(d.armour?1:0);if(remaining){d.hits=d.precise=d.counter=d.breaker=0;}else b.drops=b.drops.filter(v=>v.id!==id);
 if(inDungeon(got.x,got.z))noteExpeditionLoot(b.expedition,got);b.receipt=got;p.combatLoot=JSON.stringify(b);return {ok:true,message:remaining?'Collected what fits. The rest stays in your loot bag.':'Personal loot collected.',receipt:got};
}

/** The starter damage fallback is not an owned world-model sword. */
export const ownsSword=(h:{ironSword?:boolean;windglassSword?:boolean;combatLoot?:string})=>{if(h.ironSword===true||h.windglassSword===true)return true;const b=viewCombatLoot(h.combatLoot);return !!b.arsenal?.owned.length||b.bag.sabre>0||b.twinfang.owned.includes('blade');};
