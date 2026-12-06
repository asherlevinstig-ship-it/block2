import {biteWindow} from './fishing';
import {pathways,type PowerBook} from './powers';
export type FishingJourneyContext={patience?:number;x?:number;z?:number;fishingRods?:string;nearWater:boolean;moving:boolean;castAt:number;fishBiteAt:number;rideMode:string;health:number;landing:boolean;now:number};
export type FishingJourneyPhase='discover'|'offer'|'activate'|'cast'|'wait'|'reel'|'cooldown'|'landing'|'settle'|'done';
export function calmMindJourney(book:PowerBook,c:FishingJourneyContext):{phase:FishingJourneyPhase;count:number;goal:number;active:boolean;learned:boolean;seconds:number}|null{
 const goal=pathways.find(p=>p.id==='stillwater')!.goal,count=Math.min(goal,Math.floor(book.counts.stillwater)),learned=book.learned.includes('stillwater'),active=learned&&(book.effects.stillwater??0)>c.now;
 const view={count,goal,active,learned,seconds:0};
 if((book.uses.stillwater??0)>0)return {...view,phase:'done'};
 if(!c.nearWater||c.health<=0||c.rideMode!=='off')return null;
 if(c.landing)return {...view,phase:'landing'};
 if(c.castAt){const window=biteWindow({powers:JSON.stringify(book),patience:c.patience,fishingRods:c.fishingRods,x:c.x,z:c.z},c.now),reeling=c.fishBiteAt>0&&c.now>=c.fishBiteAt&&c.now<c.fishBiteAt+window;return {...view,phase:reeling?'reel':'wait',seconds:reeling?Math.max(0,Math.ceil((c.fishBiteAt+window-c.now)/1000)):0};}
 if(!learned&&count>=goal)return {...view,phase:'offer'};
 if(c.moving)return {...view,phase:'settle'};
 if(!learned)return {...view,phase:'discover'};
 if(active)return {...view,phase:'cast'};
 const seconds=Math.max(0,Math.ceil(((book.cooldowns.stillwater??0)-c.now)/1000));
 return {...view,phase:seconds?'cooldown':'activate',seconds};
}
