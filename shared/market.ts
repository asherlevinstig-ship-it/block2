import {forgeLocation} from './forge';
import {readKitchen} from './kitchen-book';
import {readCombatLoot,sellCombatLoot,equippedWeapon} from './combat-loot';
import {readFishBook,fishSpecies,fishTotal,type FishId} from './fish-collection';
import { hearthgateGate, hearthgateStalls } from './world';

type Point = { x: number; z: number };
type Customer = Point & { fish: number; fishCollection?:string;combatLoot?:string; gold: number; ironSword: boolean; windglassSword: boolean };
export const fishBuyer = { x: -4.6, z: hearthgateStalls[0].z+.8, radius: 2.18 };
export const smithy=forgeLocation;
export const fishPrice = 12;
export const ironSwordCost = 55;
export const ironAvailable = (player: Customer) => !player.ironSword && !player.windglassSword&&!readCombatLoot(player.combatLoot).bag.sabre&&equippedWeapon(player).id!=='sabre';
const goldLimit = 65535;
const nearby = (player: Point, place: Point & { radius: number }) => Math.hypot(player.x-place.x, player.z-place.z) <= place.radius;
export const nearFishBuyer = (player: Point) => nearby(player, fishBuyer);
export const nearSmithy = (player: Point) => nearby(player, smithy);

export function fishQuote(player:Customer,species?:FishId,quantity=65535){
 const b=readFishBook(player.fishCollection,player.fish);let space=Math.max(0,goldLimit-player.gold),remaining=quantity,count=0,gold=0;const sold={silverfin:0,reedperch:0,moonscale:0};
 for(const p of fishSpecies){if(species&&species!==p.id)continue;const n=Math.max(0,Math.min(b.bag[p.id]-b.kept[p.id],Math.floor(space/p.price),remaining));sold[p.id]=n;count+=n;gold+=n*p.price;space-=n*p.price;remaining-=n;}
 return {count,gold,sold};
}

export function marketTrade(player:Customer,payload:unknown){
 const object=payload&&typeof payload==='object'?payload as {action?:unknown;species?:unknown;quantity?:unknown}:undefined,action=object?.action??payload;
 if(action==='sell-hide'&&nearFishBuyer(player)){const b=readFishBook(player.fishCollection,player.fish),k=readKitchen(b.kitchen),count=Math.min(k.hide,Math.floor((65535-player.gold)/10));if(!count)return;k.hide-=count;b.kitchen=k;player.fishCollection=JSON.stringify(b);player.gold+=count*10;return {action:'sell-hide',count,gold:count*10} as const;}
 if(action==='sell-fish'&&nearFishBuyer(player)){
  const species=object?.species,quantity=object?.quantity??65535;if(species!==undefined&&!fishSpecies.some(p=>p.id===species)||typeof quantity!=='number'||!Number.isInteger(quantity)||quantity<1||quantity>65535)return;
  const sale=fishQuote(player,species as FishId|undefined,quantity);if(!sale.count)return;const b=readFishBook(player.fishCollection,player.fish);for(const p of fishSpecies)b.bag[p.id]-=sale.sold[p.id];player.fish=fishTotal(b);if('fishCollection' in player)player.fishCollection=JSON.stringify(b);player.gold+=sale.gold;
  return {action:'sell-fish',count:sale.count,gold:sale.gold} as const;
 }
  if(action==='sell-loot'&&nearSmithy(player)){const sale=sellCombatLoot(player);if(sale)return {action:'sell-loot',...sale} as const;}
  if (action === 'buy-iron' && nearSmithy(player) && ironAvailable(player) && player.gold >= ironSwordCost) {
    player.gold -= ironSwordCost;
    player.ironSword = true;
    return { action, gold: ironSwordCost } as const;
  }
}

export type MarketReceipt = NonNullable<ReturnType<typeof marketTrade>>;

const porterRoute = [
  { x: hearthgateGate.x, z: 20.3 },
  { x: hearthgateGate.x, z: 10.4 },
  { x: -2.4, z: 7.6 },
  { x: fishBuyer.x+.12, z: fishBuyer.z+.7 }
];
const walkSpeed = 2.05;
const routeLength = porterRoute.slice(1).reduce((length, point, i) =>
  length+Math.hypot(point.x-porterRoute[i].x, point.z-porterRoute[i].z),0);
const walkTime = routeLength / walkSpeed;
const gateBreak = 4;
const dropBreak = 4.2;

export function porterAt(epochSeconds: number) {
  const period = gateBreak + dropBreak + 2 * walkTime;
  const time = ((epochSeconds % period) + period) % period;
  if (time < gateBreak) return { ...porterRoute[0], heading: 180, moving: false, load: 'carried' } as const;
  const sinceStart = time - gateBreak;
  if (sinceStart >= walkTime && sinceStart < walkTime + dropBreak) {
    return { ...porterRoute[3], heading: -90, moving: false, load: 'delivered', dropTime: sinceStart-walkTime } as const;
  }
  const outward = sinceStart < walkTime;
  let distance = (outward ? sinceStart : 2*walkTime + dropBreak - sinceStart) * walkSpeed;
  for (let i=1; i<porterRoute.length; i++) {
    const from=porterRoute[i-1], to=porterRoute[i];
    const dx=to.x-from.x, dz=to.z-from.z, length=Math.hypot(dx,dz);
    if (distance <= length || i === porterRoute.length-1) {
      const progress=Math.min(1,distance/length);
      return { x:from.x+dx*progress,z:from.z+dz*progress, heading:Math.atan2(dx,dz)*180/Math.PI+(outward?0:180),
        moving:true,load:outward?'carried':'none' } as const;
    }
    distance-=length;
  }
  return { ...porterRoute[0], heading: 180, moving: false, load: 'none' } as const;
}
