import type {DungeonSnapshot} from './kingdom-dungeon-model';
import {dungeonPreview} from './dungeon-preview';
import {dungeonEncounterSpawns} from './dungeon-building';
import {dungeonRoomProblems,dungeonRoomReason} from './dungeon-room-plan';
import {dungeonSideLoot} from './dungeon-side-rooms';
import {readDungeonFinale} from './dungeon-finale';
import {validDungeonEncounters} from './dungeon-encounter-model';

export type DungeonDesignWarning={id:string;text:string;category:'rooms'|'mobs'|'devices'|'encounters'|'finale';room?:'entrance'|'nave'|'sanctum'};
/** Advice only: never changes admission, locked rewards, costs or a saved layout. */
export function dungeonDesignReview(s:DungeonSnapshot){
 const preview=dungeonPreview(s),spawns=dungeonEncounterSpawns(s.layout,s.rooms),traps=s.layout.filter(p=>!p.stored&&p.kind==='saw'),finale=readDungeonFinale(s.finale),warnings:DungeonDesignWarning[]=[];
 const route=dungeonRoomReason(s.rooms);
 if(route)warnings.push({id:'route',text:route,category:'rooms'});
 const arrivalTraps=traps.filter(p=>Math.hypot(p.x,p.z-262)<10||Math.hypot(p.x,p.z-270)<8);
 if(arrivalTraps.length)warnings.push({id:'arrival',text:'Trap near arrival. Give visitors room to settle.',category:'devices',room:'entrance'});
 const crowded=spawns.some(a=>spawns.filter(b=>Math.hypot(a.x-b.x,a.z-b.z)<8).length>=4);
 if(crowded)warnings.push({id:'crowd',text:'Defenders are crowded. Spread the fight out.',category:'mobs',room:'nave'});
 if(validDungeonEncounters(s.layout,s.encounters).some(r=>r.mobs.length>=4))warnings.push({id:'ambush',text:'Four-monster ambush. Try a smaller group first.',category:'encounters',room:'nave'});
 if(finale.kind==='stand'&&finale.waves!.some(w=>w.length===4))warnings.push({id:'waves',text:'Full finale wave. Test it before inviting visitors.',category:'finale',room:'sanctum'});
 if(finale.kind==='core'&&finale.seconds===45&&traps.length)warnings.push({id:'escape',text:'Short escape + traps. Consider more time.',category:'finale',room:'sanctum'});
 let mask=0;
 const reachable=s.rooms?new Set(s.rooms.rooms.filter(id=>!dungeonRoomProblems(s.rooms!).unreachable.includes(id))):new Set(['west','east']);
 if(reachable.has('west'))mask|=1;if(reachable.has('east'))mask|=2;
 const optional=dungeonSideLoot(mask);
 return {preview,warnings,optionalGold:optional.gold,optionalScrap:optional.scrap,entryNet:preview.entry-preview.operatingCost};
}
