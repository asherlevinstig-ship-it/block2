import {dungeonBreakShelter} from './dungeon-threat-model';
import {raidShelter} from './kingdom-raid-model';
import type {IslandDevelopment} from './island-development';
import {islandDevelopment} from './island-development';
import {hasIslandBuilding,islandProjectEntrance,projectComplete} from './island-planning';
import {kingdomPopulation} from './kingdom-population';
import {kingdomCashPosition} from './kingdom-finance';
import {kingdomSafety} from './kingdom-standing';
import {shelfStockAfterHolds,marketDayTailorGoal} from './retail-stock-model';
import {readCombatLoot} from './combat-loot';
import {worldDayDurationMs} from './day-night';
import {personalIslandRegion} from './personal-island';
import {marketDayStores,marketDayOffers,type MarketDayEvent,type MarketDayStore,type MarketDayResult} from './market-day-model';
export function marketDayBlock(d:IslandDevelopment,at:number){
 const built=(id:string)=>d.projects.some(p=>p.id===id&&projectComplete(p)&&p.builtAt<=at),cash=kingdomCashPosition(d);
 if(!d.steward.enabled)return 'The Steward is paused.';
 if(!built('airship-dock'))return 'Build an Airship Dock.';
 if(d.meals+d.bread*2<Math.max(6,kingdomPopulation(d).foodPerBreak*2))return 'Keep two meal breaks ready for residents.';
 if(!d.economy.startedAt||cash.arrears||cash.available<Math.max(24,cash.payroll*2))return 'Keep resident wages funded.';
 if((raidShelter(d.raid,at)||!!dungeonBreakShelter(d.dungeon,at)))return 'Visitors wait until the raid is over.';
 if(d.kingdom.reputation<50||kingdomSafety(d,at)<70)return 'Visitors need a safe, reputable kingdom.';
 const shops=marketDayStores.filter(id=>id!=='tavern'&&built(id)&&shelfStockAfterHolds(d,id,at)>0);
 if(shops.length<2||!shops.some(id=>id==='kitchen'||id==='bakery'))return 'Stock a food shop and one other shop.';
 const cloaks=marketDayTailorGoal(d,at,true);if(cloaks&&built('tailor')&&shelfStockAfterHolds(d,'tailor',at)<cloaks)return 'Prepare '+cloaks+' cloaks at the Tailor.';
 return '';
}
export function marketDayOpen(d:IslandDevelopment,at:number){const e=d.visitors.marketDay?.current;return e?.phase==='open'&&at>=e.startsAt&&at<e.endsAt?e:undefined;}
/** Called only from the authoritative visitor clock. It never stocks shops or awards income. */
export function planMarketDay(d:IslandDevelopment,at:number){let day=d.visitors.marketDay;if(day?.current||at<(day?.nextAt??0)||(day?.sequence??0)>=1e9||marketDayBlock(d,at))return false;day??=d.visitors.marketDay={nextAt:0,sequence:0};const id=++day.sequence;day.current={id,plannedAt:at,startsAt:at+90000,endsAt:at+330000,phase:'preparing',arrivals:0,served:0,sales:0,gold:0,treasury:0,wanted:{},stock:{sabre:1,leather:1,scrap:1}};day.nextAt=at+worldDayDurationMs;return true;}
export function advanceMarketDay(d:IslandDevelopment,at:number){const day=d.visitors.marketDay,e=day?.current;if(!day||!e)return false;
 if(e.phase==='preparing'&&at>=e.startsAt){if(marketDayBlock(d,at)){day.last={...result(e,at),cancelled:true};delete day.current;return true;}e.phase='open';return true;}
 if(e.phase==='open'&&at>=e.endsAt){e.phase='closing';if(!d.visitors.active.some(v=>v.marketDay===e.id)){day.last=result(e,at);delete day.current;}return true;}
 if(e.phase==='closing'&&!d.visitors.active.some(v=>v.marketDay===e.id)){day.last=result(e,at);delete day.current;return true;}return false;
}
function result(e:MarketDayEvent,at:number):MarketDayResult{return {id:e.id,at,arrivals:e.arrivals,served:e.served,sales:e.sales,gold:e.gold,treasury:e.treasury,wanted:{...e.wanted}};}
export function recordMarketDaySale(d:IslandDevelopment,visit:{marketDay?:number},store:MarketDayStore,outcome:string,gold:number,treasury:number,second:boolean){const e=d.visitors.marketDay?.current;if(!e||visit.marketDay!==e.id)return;if(outcome==='bought'){if(!second)e.served++;e.sales++;e.gold+=gold;e.treasury+=treasury;}else if(outcome!=='full')e.wanted[store]=(e.wanted[store]??0)+1;}
export function marketDayPoint(d:IslandDevelopment){const dock=d.projects.find(p=>p.id==='airship-dock'&&projectComplete(p));return dock?islandProjectEntrance(dock):undefined;}
type Customer={x:number;z:number;gold:number;health:number;rideMode:string;castAt:number;woodcutTree:string;combatLoot?:string};
/** Draft-only purchase; multiplayer saves both buyer and host before committing either. */
export function buyMarketDayGood(buyer:Customer,host:{combatLoot?:string},payload:unknown,at:number){const p=payload as {event?:unknown;item?:unknown},d=islandDevelopment(host),e=marketDayOpen(d,at),point=marketDayPoint(d),offer=marketDayOffers.find(o=>o.id===p?.item),fail=(message:string)=>({ok:false as const,message});
 if(!e||p?.event!==e.id||!offer)return fail('This Market Day offer has ended.');
 if(!personalIslandRegion(buyer.x,buyer.z)||!point||Math.hypot(buyer.x-point.x,buyer.z-point.z)>6||buyer.health<=0||buyer.rideMode!=='off'||buyer.castAt||buyer.woodcutTree)return fail('Meet the Market Day merchant at the Dock on foot.');
 if(!e.stock[offer.id])return fail('That bundle has sold out.');
 if(!Number.isFinite(buyer.gold)||buyer.gold<offer.price)return fail('You need '+offer.price+' personal gold.');
 const loot=readCombatLoot(buyer.combatLoot);if(loot.bag[offer.id]+offer.quantity>65535)return fail('Your inventory is full.');
 buyer.gold-=offer.price;e.stock[offer.id]--;loot.bag[offer.id]+=offer.quantity;if(offer.id==='sabre')loot.kept.sabre=Math.max(loot.kept.sabre,1);
 const hostLoot=readCombatLoot(host.combatLoot);hostLoot.island=d;
 if(buyer===host){loot.island=d;buyer.combatLoot=JSON.stringify(loot);}else{buyer.combatLoot=JSON.stringify(loot);host.combatLoot=JSON.stringify(hostLoot);}
 return {ok:true as const,message:offer.name+' bought · '+offer.price+' personal gold.'};
}
export function marketDayNotice(d:IslandDevelopment,at:number){const day=d.visitors.marketDay,e=day?.current,last=day?.last;if(e){const stamp=e.phase==='preparing'?e.plannedAt:e.phase==='open'?e.startsAt:0;if(stamp&&at>=stamp&&at<stamp+8000)return {id:'market-day:'+e.id+':'+e.phase,text:e.phase==='preparing'?'Market Day soon · The Steward is preparing the shops.':'Market Day is open · Meet the travelling merchant at the Dock.'};}if(last&&at>=last.at&&at<last.at+8000)return {id:'market-day:'+last.id+':report',text:last.cancelled?'Market Day postponed · Shops, food or wages need attention.':'Market Day · '+last.served+' visitors served · '+last.gold+' gold spent.'};}
