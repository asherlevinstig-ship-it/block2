import {planIslandBuilding} from './island-planning';
import {islandDevelopment} from './island-development';
import {readCombatLoot} from './combat-loot';
import {bindKitBuilding,advanceKitImpact} from './kit-impact';
/** Only explicit owner placement binds the next building, never automatic public works. */
export function planKitBuilding(h:{x:number;z:number;wood?:number;combatLoot?:string},p:unknown,at=Date.now()){
 const result=planIslandBuilding(h,p,at);if(result.ok){const d=islandDevelopment(h);advanceKitImpact({get wood(){return h.wood??0;},set wood(v:number){h.wood=v;}},d,at);const bound=bindKitBuilding(d,result.id,at);if(bound&&d.steward.enabled)result.message='Blueprint placed · The Steward will gather supplies and send builders.';const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);}return result;
}
