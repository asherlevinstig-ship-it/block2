import {readCombatLoot} from '../shared/combat-loot';
import {islandDevelopment} from '../shared/island-development';
import {commissionTownUpgrade} from '../shared/town-upgrades';

const testIsland='218c61e66f18a5b0788f24f6';

export function startTestTownhouse(id:string,owner:{wood:number;combatLoot?:string;health:number;rideMode:string},at:number){
 if(id!==testIsland||owner.rideMode!=='off'||owner.health<=0)return {ok:false,message:'Visit your Steward on foot on Test.'};
 const d=islandDevelopment(owner);
 if(!d.steward.enabled)return {ok:false,message:'Enable your Steward before starting the upgrade.'};
 const result=commissionTownUpgrade(d,'willow',at);
 if(!result.ok)return result;
 d.townUpgrades!.find(u=>u.target==='willow')!.stewardReason='housing';
 // Keep the existing Meadow project supplied as well as the new Willow project.
 owner.wood=Math.max(owner.wood,65);
 d.stone=Math.max(d.stone,40);
 d.steward.nextAt=at;
 const loot=readCombatLoot(owner.combatLoot);
 loot.island=d;
 owner.combatLoot=JSON.stringify(loot);
 return {ok:true,message:'Willow Cottage upgrade started.'};
}
