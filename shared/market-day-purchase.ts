import {snapshotProfile} from './profile';
import {kingdomOrigin} from './kingdom-atlas';
import {buyMarketDayGood} from './market-day';
type Party={key:string;slot:number;hero:any};
/** Both profiles commit together. Failed persistence cannot consume a shared merchant offer. */
export async function purchaseMarketDay(buyer:Party,host:Party,payload:unknown,locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number){
 const fail=(message:string)=>({ok:false as const,message}),keys=[...new Set([buyer.key,host.key])];if(keys.some(k=>locks.has(k)))return fail('A purchase is saving. Please retry.');keys.forEach(k=>locks.add(k));
 try{const h=buyer.hero,own=buyer.key===host.key,draft={...snapshotProfile(h),x:h.x,z:h.z,wood:h.wood,gold:h.gold,health:h.health,rideMode:h.rideMode,castAt:h.castAt,woodcutTree:h.woodcutTree,combatLoot:h.combatLoot},destination=own?draft:{...snapshotProfile(host.hero),combatLoot:host.hero.combatLoot},o=kingdomOrigin(host.slot);
  draft.x-=o.x;draft.z-=o.z-700;let result;try{result=buyMarketDayGood(draft,destination,payload,at);}finally{draft.x+=o.x;draft.z+=o.z-700;}if(!result.ok)return result;
  try{await save(own?[[buyer.key,draft]]:[[buyer.key,draft],[host.key,destination]]);}catch{return fail('Purchase could not be saved. Your gold and the merchant stock are unchanged.');}
  buyer.hero.gold=draft.gold;buyer.hero.combatLoot=draft.combatLoot;if(!own)host.hero.combatLoot=destination.combatLoot;return result;
 }finally{keys.forEach(k=>locks.delete(k));}
}
