import type {SavedProfile} from '../shared/profile';
import {readCombatLoot} from '../shared/combat-loot';
/** One requested rehearsal: retry Test's cancelled fair without supplying goods or choosing jobs. */
export function retryTestMarketDay(profile:SavedProfile,at:number):{profile:SavedProfile;added:string[]}{
 const loot=readCombatLoot(typeof profile.combatLoot==='string'?profile.combatLoot:undefined),day=loot.island?.visitors.marketDay;
 if(!day?.last?.cancelled||day.current||day.nextAt<=at)return {profile,added:[]};
 day.nextAt=at;loot.island!.visitors.nextWaveAt=at+15000;
 return {profile:{...profile,combatLoot:JSON.stringify(loot)},added:['Retry cancelled Market Day · unchanged goods, jobs and gold']};
}
