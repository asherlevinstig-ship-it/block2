import {noteStillwaterCatch} from './stillwater-gear';
import {stillwaterGearOf,stillwaterWindowBonus,charmChances} from './stillwater-gear-model';
import {awardPerception} from './perception';
import {calmMindWindow} from './stillwater';
import {fishingSpotAt,fishingSpots,type FishingSpot} from './fishing-spots';
import {fishChances} from './fish-collection';
import {equippedRod} from './fishing-rods';
import {readFishBook,rollFishChances,fishTotal,type FishCatch} from './fish-collection';
import {readPowers} from './powers';
import {recordPower,consumePower,powerActive} from './powers';
export const fishingWindowMs=1800;
export const fishingCastMs=1100;
export const fishingReleaseMs=500;
export const fishingCatchMs=1350;
export function awardFishingCatch(player:{x?:number;z?:number;fish:number;patience:number;luck?:number;powers?:string;fishCollection?:string;fishingRods?:string;fishBiteAt?:number},roll=Math.random):FishCatch|undefined{
  const book=readFishBook(player.fishCollection,player.fish,player.powers?readPowers(player.powers).counts.stillwater:player.fish);
  if(fishTotal(book)>=65535)return;if(player.fishBiteAt&&stillwaterGearOf(player).lastBite===Math.floor(player.fishBiteAt))return;
  const spot=fishingSpotAt(player.x??NaN,player.z??NaN)??fishingSpots[0];
  const rod=equippedRod(player.fishingRods),draw=roll(),id=rollFishChances(spotCatchChances({...player,x:spot.x,z:spot.z},spot),draw),luckHelped=id!==rollFishChances(spotCatchChances({...player,x:spot.x,z:spot.z,luck:0},spot),draw),before=player.patience,discovery=book.caught[id]===0;
  if(player.powers){recordPower(player as {powers:string},'stillwater');if(consumePower(player,'stillwater',Date.now())){const power=readPowers(player.powers!),s=power.stillwater,kind=s.active;if(kind==='calm')s.calmCatches++;else if(kind==='ripple')s.sensedCatches++;else s.perfectCatches++;if(fishingSpotAt(player.x??NaN,player.z??NaN)&&!s.spots.includes(spot.id))s.spots.push(spot.id);if(player.fishBiteAt&&Date.now()-player.fishBiteAt>=0&&Date.now()-player.fishBiteAt<=750)s.timelyCatches++;player.patience+=kind==='perfect'?2:kind==='calm'?1:0;player.powers=JSON.stringify(power);}}
  const bite=player.fishBiteAt,observedAt=Date.now();if(bite&&observedAt-bite>=0&&observedAt-bite<=750)awardPerception(player,'fishing',String(bite),observedAt);
  player.patience=Math.min(4294967295,player.patience+1);
  book.bag[id]++;book.caught[id]=Math.min(1e8,book.caught[id]+1);book.last={id,at:Date.now(),patience:player.patience-before,discovery,...(luckHelped?{luckHelped:true}:{})};
  player.fish=fishTotal(book);if('fishCollection' in player)player.fishCollection=JSON.stringify(book);
  noteStillwaterCatch(player,id,book.last.at,player.fishBiteAt);
  return book.last;
}
export function fishingTarget(x:number,z:number){const spot=fishingSpotAt(x,z);return spot&&spot.id!=='dock'?{...spot.target}:{x:Math.min(-27,Math.max(-33,x)),z:z>=32?36.9:27.1};}
export function fishingHeading(x:number,z:number){const p=fishingTarget(x,z);return Math.atan2(p.x-x,p.z-z)*180/Math.PI;}

export const patienceReelBonus=(patience=0)=>Number.isFinite(patience)?Math.floor(Math.max(0,Math.min(200,patience)))*2:0;
export function biteWindow(hero:{patience?:number;powers?:string;fishingRods?:string;x?:number;z?:number},now:number){const penalty=fishingSpotAt(hero.x??NaN,hero.z??NaN)?.bitePenalty??0;const s=readPowers(hero.powers??'').stillwater,normal=Math.max(1000,equippedRod(hero.fishingRods).biteWindow+patienceReelBonus(hero.patience)+stillwaterWindowBonus(hero)-penalty);if(powerActive(hero,'stillwater',now)&&s.active!=='ripple')return Math.max(normal,s.active==='perfect'?4000:calmMindWindow(s));return normal;}

export function spotCatchChances(hero:{patience:number;luck?:number;fishingRods?:string;x:number;z:number},spot:FishingSpot=fishingSpotAt(hero.x,hero.z)??fishingSpots[0]){return charmChances(hero,fishChances(hero.patience,equippedRod(hero.fishingRods).uncommonBonus,spot.uncommonBonus,spot.rareBonus,hero.luck,equippedRod(hero.fishingRods).rareFish),equippedRod(hero.fishingRods).rareFish);}
