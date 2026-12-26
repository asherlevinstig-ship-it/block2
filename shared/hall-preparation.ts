import {islandDevelopment,islandHall,hallBuilt,type IslandDevelopment} from './island-development';
import {hallUpgrades,hallUpgradeFunds} from './island-hall-upgrades';import {readCombatLoot} from './combat-loot';import {personalIslandRegion} from './personal-island';
export function hallPreparationCost(d:IslandDevelopment){
 if(d.hall.construction&&!d.hall.construction.completedAt||!hallBuilt(d)||d.hall.preparationPaused)return;
 const p=d.hall.preparation,next=hallUpgrades.find(t=>t.tier===d.hall.tier+1&&(!p||p.tier===t.tier));
 if(!next)return;
 // Do not freeze a young kingdom's export stock before it can afford expansion.
 return p||d.steward.enabled&&d.kingdom.startedAt&&d.economy.startedAt&&d.steward.enterprise?.startedAt&&hallUpgradeFunds(d)>=next.gold?next:undefined;
}
export function prepareHallUpgrade(h:{x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree?:string;combatLoot?:string},action:'prepare'|'cancel',at=Date.now()){
 const fail=(message:string)=>({ok:false,message});if(!personalIslandRegion(h.x,h.z)||Math.hypot(h.x-islandHall.board.x,h.z-islandHall.board.z)>islandHall.board.radius)return fail('Visit your Town Hall board to plan its upgrade.');if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return fail('Finish your activity and plan on foot.');const d=islandDevelopment(h),next=hallUpgrades.find(t=>t.tier===d.hall.tier+1);if(!hallBuilt(d)||!next)return fail('No further Hall upgrade is available.');if(d.hall.construction&&!d.hall.construction.completedAt)return fail('Builders are already upgrading the Hall.');if(action==='prepare'){d.hall.preparation={tier:next.tier,startedAt:at};delete d.hall.preparationPaused;}else {delete d.hall.preparation;d.hall.preparationPaused=true;}d.steward.nextAt=at;const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:action==='prepare'?'Hall upgrade preparations saved. The Steward gathers and protects '+next.wood+' timber and '+next.stone+' stone. Food and wages come first; approve the upgrade when your level and available treasury funds are ready.':'Hall preparations cancelled. No gold or materials were charged.'};
}
