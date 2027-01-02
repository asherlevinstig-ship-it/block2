import {useBrightstone} from './frontier-resource-model';
import {familiarExpeditionFinds} from './familiar-expedition-model';
import {recordRaidReplacement} from './raid-recovery-model';
import {townUpgradeRecipes,townUpgradeRecipe,townUpgradeKey,townUpgradeComplete} from './town-upgrades-model';
import {islandDevelopment,islandCottageDoor,type IslandDevelopment} from './island-development';
import {citizenHomeSites,citizenHomeBuilt} from './citizen-housing';
import {hasIslandBuilding,islandProjectBox,islandProjectEntrance} from './island-planning';
import {hallUpgradeFunds} from './island-hall-upgrades';
import {readCombatLoot} from './combat-loot';
export function townUpgradeTargets(d:IslandDevelopment){return [
 ...citizenHomeSites(d).filter(h=>citizenHomeBuilt(d,h.id)).map(h=>({...h,target:h.id,kind:'townhouse' as const,entrance:islandCottageDoor(h)})),
 ...d.projects.filter(p=>['guard-post','stoneworks','mill','bakery','kitchen','trading-house','blacksmith','tailor','potions'].includes(p.id)&&hasIslandBuilding(d,p.id)).map(p=>({...islandProjectBox(p),target:p.id,name:p.id==='guard-post'?'Guard Post':p.id==='stoneworks'?'Stone Workshop':p.id==='mill'?'Grain Mill':p.id==='bakery'?'Bakery':p.id==='kitchen'?'Kitchen':p.id==='trading-house'?'Trading House':p.id==='blacksmith'?'Blacksmith':p.id==='tailor'?'Tailor':'Potion Shop',kind:p.id==='guard-post'?'watchtower' as const:p.id==='stoneworks'?'quarry-yard' as const:p.id==='mill'?'grain-house' as const:p.id==='bakery'?'bakehouse' as const:p.id==='kitchen'?'cookhouse' as const:p.id==='trading-house'?'market-hall' as const:'workshop-annex' as const,entrance:islandProjectEntrance(p)}))];}
export function townUpgradeSites(d:IslandDevelopment){return (d.townUpgrades??[]).flatMap(u=>{const t=townUpgradeTargets(d).find(t=>t.target===u.target),r=townUpgradeRecipe(u.kind);const find=d.steward.resourceExpedition?.familiar,install=u.target==='stoneworks'&&townUpgradeComplete(d,u.target)&&!!find?.returnedAt&&!find.usedAt;if(install&&t)return [{...t,id:townUpgradeKey(u.target),key:townUpgradeKey(u.target),name:'Install '+familiarExpeditionFinds[find!.kind].feature,needWood:0,needStone:0,wood:0,stone:0,finishing:0,rotation:t.rotation??0}];return !townUpgradeComplete(d,u.target)&&t&&r?[{...t,id:townUpgradeKey(u.target),key:townUpgradeKey(u.target),name:r.name+' upgrade',needWood:r.wood,needStone:r.stone,wood:u.wood,stone:u.stone,finishing:u.work/r.work,rotation:t.rotation??0}]:[];});}
export function startTownUpgrade(h:any,p:any,at:number){
 const fail=(message:string)=>({ok:false,message}),d=islandDevelopment(h),t=townUpgradeTargets(d).find(t=>t.target===p?.target),r=t&&townUpgradeRecipe(t.kind);
 if(!t||!r)return fail('Choose a completed home, Mill, Bakery or workshop.');
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||Math.hypot(h.x-t.entrance.x,h.z-t.entrance.z)>4)return fail('Approach the building entrance on foot to approve its upgrade.');
 const result=commissionTownUpgrade(d,t.target,at);if(!result.ok)return result;d.steward.nextAt=at;
 const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:r.name+' commissioned. Builders need '+r.wood+' timber, '+r.stone+' stone, then '+r.work+' finishing efforts. The existing building stays open.'};
}
/** Shared authoritative commissioning; automatic callers supply their stricter budget guard. */
export function commissionTownUpgrade(d:IslandDevelopment,target:string,at:number){
 const t=townUpgradeTargets(d).find(t=>t.target===target),r=t&&townUpgradeRecipe(t.kind),fail=(message:string)=>({ok:false,message});
 if(!t||!r)return fail('Choose a completed building.');
 if(r.kind==='watchtower'&&!d.steward.raiderStronghold?.returnedAt)return fail('Recover the Watchtower blueprint from the Raider Stronghold first.');
 if(r.kind==='quarry-yard'&&!d.steward.resourceExpedition?.returnedAt)return fail('Recover Brightstone with your Steward’s expedition first.');
 if(d.hall.tier<r.hall||!d.hall.builtAt)return fail('Upgrade the Town Hall to Tier '+r.hall+' first.');
 if(d.townUpgrades?.some(u=>u.target===t.target))return fail('This building is already upgraded or its upgrade is under construction.');
 if(hallUpgradeFunds(d)<r.gold)return fail('Needs '+r.gold+' treasury gold above reserves, earned wages and two public paydays.');
 d.economy.treasury-=r.gold;d.economy.ledger=[...d.economy.ledger,{at,kind:'development' as const,amount:r.gold}].slice(-96);
 (d.townUpgrades??=[]).push({target:t.target,kind:r.kind,startedAt:at,wood:0,stone:0,work:0,completedAt:0});
 return {ok:true,message:r.name+' commissioned.'};
}
export function advanceTownUpgrade(h:{wood:number;x?:number;z?:number},d:IslandDevelopment,key:string,at:number,allowance={wood:3,stone:1}){
 const u=d.townUpgrades?.find(u=>townUpgradeKey(u.target)===key),r=u&&townUpgradeRecipe(u.kind);if(u&&r&&u.target==='stoneworks'&&townUpgradeComplete(d,u.target)){const f=d.steward.resourceExpedition?.familiar;if(f?.returnedAt&&!f.usedAt&&at>=f.returnedAt){f.usedAt=at;return true;}return false;}if(!u||!r||townUpgradeComplete(d,u.target)||!townUpgradeSites(d).some(s=>s.key===key))return false;
 const wood=Math.max(0,Math.min(allowance.wood,r.wood-u.wood,h.wood)),stone=Math.max(0,Math.min(allowance.stone,r.stone-u.stone,d.stone));
 if(u.wood<r.wood||u.stone<r.stone){if(!wood&&!stone)return false;h.wood-=wood;d.stone-=stone;useBrightstone(d,'town:'+u.target,stone,at);u.wood+=wood;u.stone+=stone;return true;}
 if(u.watchFinish){
  // This one-off delivery lets the owner see the first finishing effort.
  const entrance=townUpgradeTargets(d).find(t=>t.target===u.target)?.entrance;
  if(!raidRecoveryCanResume(d,key)&&(!entrance||h.x===undefined||h.z===undefined||Math.hypot(h.x-entrance.x,h.z-entrance.z)>12))return false;
  delete u.watchFinish;
 }
 u.work=Math.min(r.work,u.work+1);if(u.work===r.work)u.completedAt=at;return true;
}

/** The oldest funded upgrade with a shortage gets first use of new quarry output. */
function raidRecoveryCanResume(d:IslandDevelopment,key:string){return d.steward.enabled&&d.raid?.phase==='finished'&&d.raid.recovery?.site?.key===key&&!!d.raid.recovery.suppliesAt;}
export function townUpgradeWaitingForOwner(d:IslandDevelopment,key:string){
 if(raidRecoveryCanResume(d,key))return false;
 return d.townUpgrades?.some(upgrade=>townUpgradeKey(upgrade.target)===key&&upgrade.watchFinish)??false;
}

export function upgradeQuarryOrder(d:IslandDevelopment){
 if(!d.steward.enabled)return;
 return townUpgradeSites(d).find(site=>site.needStone-site.stone>d.stone);
}

export function storeQuarriedStone(d:IslandDevelopment,amount:number,at:number){
 const order=upgradeQuarryOrder(d);
 const harvested=Math.min(4294967295-d.stone,amount);
 d.stone+=harvested;recordRaidReplacement(d,'stone',harvested,at);
 if(order&&harvested>0)advanceTownUpgrade({wood:0},d,order.key,at,{wood:0,stone:harvested});
}
