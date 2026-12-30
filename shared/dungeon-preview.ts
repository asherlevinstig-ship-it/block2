import type {DungeonSnapshot} from './kingdom-dungeon-model';
import {dungeonRisks} from './kingdom-dungeon-model';
import {dungeonEncounterSpawns} from './dungeon-building';
import {readDungeonFinale} from './dungeon-finale';
import {coreRewardTerms,lastStandRewardTerms} from './dungeon-core';
import {dungeonLootDescription} from './dungeon-loot-model';

export type DungeonPreview={
 rooms?:number;difficulty:'easy'|'dangerous'|'deadly';label:string;level:number;
 monsters:number;bosses:number;traps:number;waves:number;
 entry:number;clearGold:number;scrap:number;share:number;
 bonusGold:number;bonusScrap:number;bonusOwnerGold:number;bonusOptional:boolean;
 ownerClearGold:number;operatingCost:number;upkeep:number;
 finale:string;steps:string[];warning:string;loot:string;
};
/** Public guide only. Uses the same encounter list and reward transforms as an actual run. */
export function dungeonPreview(s:DungeonSnapshot):DungeonPreview{
 const f=readDungeonFinale(s.finale),risk=dungeonRisks.findIndex(r=>r.id===s.risk),spawns=dungeonEncounterSpawns(s.layout,s.rooms);
 const monsters=spawns.filter(p=>!['vault-archon','vault-gatekeeper'].includes(p.kind)).length,bosses=spawns.length-monsters;
 const traps=s.layout.filter(p=>!p.stored&&p.kind==='saw').length,waves=f.kind==='stand'?f.waves!.length:0;
 const waveEnemies=f.kind==='stand'?f.waves!.reduce((n,w)=>n+w.length,0):0;
 const score=(s.shard?3:0)+risk*3+(s.level-1)*.65+Math.max(0,monsters-3)*.6+traps*.5+waves*.5+waveEnemies*.5;
 const difficulty=score>=7?'deadly':score>=3?'dangerous':'easy';
 const clearCut=Math.floor(s.gold*s.share/100),extra=f.kind==='stand'?lastStandRewardTerms(s,true):f.kind==='core'?coreRewardTerms(s,true):s;
 const bonusOwnerGold=Math.floor(extra.gold*s.share/100)-clearCut;
 return {...(s.rooms?{rooms:s.rooms.rooms.length}:{}),difficulty,label:difficulty==='easy'?'Easy':difficulty==='dangerous'?'Dangerous':'Deadly',level:s.level,
 monsters,bosses,traps,waves,entry:s.fee,clearGold:s.gold-clearCut,scrap:s.scrap,share:s.share,
 bonusGold:extra.gold-s.gold-bonusOwnerGold,bonusScrap:extra.scrap-s.scrap,bonusOwnerGold,bonusOptional:f.kind==='core',
 ownerClearGold:clearCut,operatingCost:s.cost,upkeep:dungeonRisks[Math.max(0,risk)].upkeep,
 finale:f.kind==='stand'?'Last Stand':f.kind==='core'?'Core escape':'Boss victory',
 steps:f.kind==='stand'?['Defeat the Guardian','Clear '+waves+' wave'+(waves===1?'':'s'),'Open the chest']:f.kind==='core'?['Defeat the Guardian','Leave safely, or take the core','If taken: escape in '+f.seconds+' sec']:['Defeat the Guardian','Clear loot is banked'],
 warning:f.kind==='stand'?'2 min total. Stay inside; defeat or timeout loses clear loot.':f.kind==='core'?'Taking the core risks your clear loot. Reach the exit in time.':'Clear required. Leaving early loses clear loot.',
 loot:dungeonLootDescription(s)};
}
