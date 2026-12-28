import type {KingdomRaid} from './kingdom-raid-model';
import type {IslandDevelopment} from './island-development';
import {chooseStrongholdHolding} from './stronghold-holding-model';
import {kingdomFoodPlan} from './kingdom-food-plan';
import {hasIslandBuilding} from './island-planning';
import {commissionTownUpgrade} from './town-upgrades';
import {townUpgradeComplete} from './town-upgrades-model';
import {strongholdReward,strongholdSuppressionMs,strongholdFoeIds} from './raider-stronghold-model';

export function discoverRaiderStronghold(d:IslandDevelopment,raid:string,at:number){
 if(d.steward.raiderStronghold)return false;
 d.steward.raiderStronghold={raid,discoveredAt:at,acceptedAt:0,collectedAt:0,returnedAt:0,suppressedUntil:0,commissionedAt:0,completedAt:0};d.steward.nextAt=Math.min(d.steward.nextAt,at);return true;
}
/** One finished, non-cancelled encounter can reveal orders and record only net escaped cargo. */
export function strongholdRaidAftermath(d:IslandDevelopment,r:KingdomRaid,at:number){
 if(r.phase!=='finished'||r.report?.cancelled||r.scout?.outcome==='withdrawn')return false;
 const discovered=discoverRaiderStronghold(d,r.id,at),e=d.steward.raiderStronghold!;
 if(e.collectedAt||r.startedAt<=(e.plunderRaidAt??0))return discovered;
 const wood=(e.stolenWood??0)+r.lostWood,stone=(e.stolenStone??0)+r.lostStone;
 if(wood>4294967295||stone>4294967295)return discovered;
 e.stolenWood=wood;e.stolenStone=stone;e.plunderRaidAt=r.startedAt;return true;
}
export function chooseRaiderStronghold(d:IslandDevelopment,choice:unknown,at:number,inventory?:{wood:number}){
 const e=d.steward.raiderStronghold;if(!e)return {ok:false,message:'Defend a raid to uncover the stronghold trail first.'};
 if(choice==='salvage'||choice==='outpost')return chooseStrongholdHolding(d,choice,at);
 if(['holding-pause','holding-resume','holding-recall'].includes(String(choice))){const o=e.holding;if(!o||o.completedAt)return {ok:false,message:'Choose the stronghold future first.'};if(choice==='holding-recall'){o.recall=!!o.crew.length;o.enabled=false;}else o.enabled=choice==='holding-resume';o.nextAt=at;return {ok:true,message:o.recall?'Crew will return on booked airships. Cargo still arrives.':o.enabled?'Frontier work resumed.':'New frontier work paused.'};}
 if(choice==='unload'&&e.mode!=='player')return {ok:false,message:'Your adventurer will unload the cargo after returning home.'};
 if(choice==='unload')return deliverStronghold(d,at,true,inventory)?{ok:true,message:'Stronghold cargo home · +75 kingdom gold · +9 iron · Watchtower blueprint unlocked.'}:{ok:false,message:'Bring the stronghold cargo home first, or make room for 75 gold and 9 iron.'};
 if(!['player','guild'].includes(String(choice))||e.collectedAt||e.mission)return {ok:false,message:'Finish the current expedition before changing plans.'};
 e.mode=choice as 'player'|'guild';e.acceptedAt||=at;e.nextDispatchAt=at;delete e.dispatchPaused;e.dispatchStatus=choice==='guild'?'The Steward is checking an adventurer, supplies and return transport.':'';const g=d.adventurersGuild??={sequence:0,members:[],history:[],scrap:0,discoveries:[]},f=g.frontier??={chartedAt:0,sites:[],opened:[],trips:[]};f.chartedAt||=at;for(const id of ['landing','crownroot'] as const)if(!f.sites.includes(id))f.sites.push(id);
 return {ok:true,message:choice==='player'?'Crownroot stronghold marked. Take the airship via Hearthgate to Elderwild, or fly there.':'The Steward will send a qualified Guild adventurer when 5 gold, 2 meals and return transport are ready.'};
}
export function collectStronghold(d:IslandDevelopment,at:number){const e=d.steward.raiderStronghold;if(!e?.acceptedAt||e.collectedAt||at<e.acceptedAt)return false;e.collectedAt=at;e.suppressedUntil=at+strongholdSuppressionMs;d.steward.nextAt=at;return true;}
export function strongholdGuardBlock(enemies:Iterable<{trail?:string;health:number}>){const foes=[...enemies];return strongholdFoeIds.every(id=>foes.some(e=>e.trail===id&&e.health===0)&&!foes.some(e=>e.trail===id&&e.health>0))?'':'Defeat the Raider Captain and both sentries before securing the stronghold chest.';}
/** Cargo is received once, after a real homecoming. Guild gold uses the existing mission ledger. */
export function deliverStronghold(d:IslandDevelopment,at:number,creditGold=true,inventory?:{wood:number}){const e=d.steward.raiderStronghold;if(!e?.collectedAt||e.returnedAt||at<e.collectedAt||d.economy.treasury>4294967295-strongholdReward.gold||d.survey.iron>4294967295-strongholdReward.iron)return false;const wood=e.stolenWood??0,stone=e.stolenStone??0;if(wood&&(!inventory||!Number.isSafeInteger(inventory.wood)||inventory.wood<0||inventory.wood>4294967295-wood)||d.stone>4294967295-stone)return false;if(creditGold)d.economy.treasury+=strongholdReward.gold;d.survey.iron+=strongholdReward.iron;d.stone+=stone;if(inventory)inventory.wood+=wood;e.returnedAt=at;delete e.mission;d.steward.nextAt=at;return true;}
export function advanceStrongholdUpgrade(d:IslandDevelopment,at:number){
 const e=d.steward.raiderStronghold;if(!e?.returnedAt||at<e.returnedAt)return false;const u=d.townUpgrades?.find(u=>u.target==='guard-post');
 if(u){e.commissionedAt||=u.startedAt;if(townUpgradeComplete(d,'guard-post'))e.completedAt||=u.completedAt;return false;}
 if(!d.steward.enabled||!hasIslandBuilding(d,'guard-post')||d.meals+d.bread*2<Math.max(2,kingdomFoodPlan(d).demand))return false;const result=commissionTownUpgrade(d,'guard-post',at);if(!result.ok)return false;e.commissionedAt=at;d.steward.events.push({at,resident:d.residents.find(w=>w.present)?.id??'willow',job:'build',reason:'Use the recovered Watchtower blueprint to improve the Guard Post.'});d.steward.events=d.steward.events.slice(-8);return true;
}
export function strongholdStatus(d:IslandDevelopment,at:number){const e=d.steward.raiderStronghold;if(!e)return '';if(!e.acceptedAt)return 'Raider orders reveal Crownroot Keep on Elderwild. Go yourself or send an adventurer.';if(!e.collectedAt)return e.mode==='guild'?e.mission?'Adventurer travelling · '+(d.adventurersGuild?.mission?.phase??'Return booked'):e.dispatchStatus||'The Steward is preparing your stronghold expedition.':'Land at Elderwild Camp. Follow the southern bypass past Old Watch to Crownroot. Defeat the captain and two sentries, then secure the chest.';if(!e.returnedAt)return e.mode==='player'?'Cargo secured. Return home and unload with your Steward.':'Captain defeated. Your adventurer is bringing the cargo home.';if(e.completedAt)return 'Watchtower complete · Patrol range 30 → 42 m. '+(at<e.suppressedUntil?'Raids suppressed for '+Math.ceil((e.suppressedUntil-at)/60000)+' more minutes.':'Raid protection has ended. The wider patrol remains.');if(d.townUpgrades?.some(u=>u.target==='guard-post'))return 'Builders are turning the Guard Post into a Watchtower.';if(!hasIslandBuilding(d,'guard-post'))return 'Place a Guard Post. The Steward can use the recovered blueprint to upgrade it.';return d.steward.enabled?'Blueprint home. The Steward is saving 45 gold above food, wages and reserves for the Watchtower.':'Blueprint home. Resume the Steward to arrange the Watchtower.';}
