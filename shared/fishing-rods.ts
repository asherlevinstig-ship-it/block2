import {readStillwaterGear,type StillwaterGear} from './stillwater-gear-model';
export const fishingRods=[
 {id:'reed',craftOnly:false,rareFish:false,name:'Reed Rod',price:0,patience:0,biteWindow:1800,uncommonBonus:0,color:'#b48f61',description:'Your free starter rod. Simple, reliable and yours to keep.'},
 {id:'angler',craftOnly:false,rareFish:true,name:"Angler’s Rod",price:150,patience:10,biteWindow:2200,uncommonBonus:0,color:'#82b797',description:'Unlocks rare Moonscale and gives a more forgiving reel window.'},
 {id:'moonwood',craftOnly:false,rareFish:true,name:'Moonwood Rod',price:650,patience:50,biteWindow:2400,uncommonBonus:.04,color:'#c5a5ec',description:'Unlocks Moonscale, widens the reel window and favours uncommon fish.'},
 {id:'stillwater',craftOnly:true,rareFish:true,name:'Stillwater Moonwood Rod',price:0,patience:75,biteWindow:2700,uncommonBonus:.04,color:'#77d7ca',description:'A crafted Moonwood upgrade with a longer reel window and a crystal-tipped, wrapped shaft.'}
] as const;
export type RodId=typeof fishingRods[number]['id'];
export type RodBook={version:1;owned:RodId[];equipped:RodId;gear?:StillwaterGear};
export function readRodBook(text?:string):RodBook{const b:RodBook={version:1,owned:['reed'],equipped:'reed'};try{const raw=JSON.parse(text??'');if(raw.version!==1)return b;if(raw.gear&&typeof raw.gear==='object')b.gear=readStillwaterGear(raw.gear);b.owned=fishingRods.filter(r=>r.id==='reed'||Array.isArray(raw.owned)&&raw.owned.includes(r.id)).map(r=>r.id);if(b.owned.includes(raw.equipped))b.equipped=raw.equipped;}catch{}return b;}
export const equippedRod=(text?:string)=>fishingRods.find(r=>r.id===readRodBook(text).equipped)!;
export const fishingShop={x:-4.6,z:-9,radius:2.18};
export const nearFishingShop=(p:{x:number;z:number})=>Math.hypot(p.x-fishingShop.x,p.z-fishingShop.z)<=fishingShop.radius;
export type RodOwner={wood?:number;fish?:number;fishCollection?:string;fishingRods?:string;gold:number;patience:number;luck?:number;x:number;z:number;rideMode:string;castAt:number;health:number};
export function rodAction(p:RodOwner,payload:unknown):{ok:boolean;message:string;spent?:number;id?:RodId}{
 if(!payload||typeof payload!=='object')return {ok:false,message:'Choose a rod.'};const {action,id}=payload as {action?:unknown;id?:unknown},r=fishingRods.find(r=>r.id===id);if(!r||!['buy','equip'].includes(String(action)))return {ok:false,message:'Choose a valid rod.'};
 if(p.rideMode!=='off'||p.castAt||p.health<=0)return {ok:false,message:'Finish fishing and dismount before changing rods.'};const b=readRodBook(p.fishingRods);
 if(action==='buy'){if(r.craftOnly)return {ok:false,message:'Nell crafts this upgrade from materials. Choose the Stillwater recipe at her shop.'};
  if(!nearFishingShop(p))return {ok:false,message:'Visit Nell at Rods & Tackle in Hearthgate to buy a rod.'};
  if(b.owned.includes(r.id))return {ok:false,message:'You already own this rod. Equip it from your fish bag.'};
  if(p.patience<r.patience)return {ok:false,message:`Requires Patience ${r.patience}. Yours is ${p.patience}.`};
  if(p.gold<r.price)return {ok:false,message:`You need ${r.price-p.gold} more gold.`};
  p.gold-=r.price;b.owned.push(r.id);b.equipped=r.id;p.fishingRods=JSON.stringify(b);return {ok:true,message:`${r.name} bought and equipped · −${r.price} gold`,spent:r.price,id:r.id};
 }
 if(!b.owned.includes(r.id))return {ok:false,message:'Buy this rod before equipping it.'};b.equipped=r.id;p.fishingRods=JSON.stringify(b);return {ok:true,message:`${r.name} equipped.`,id:r.id};
}
