import {roamingPackPose} from './roaming-pack-model';
import {elderwildReturnPoint} from './elderwild-journey';
import type {DragonCargoTrip} from './dragon-cargo-model';
import {islandDevelopment} from './island-development';
import {dragonDiscoveries} from './dragon-exploration-model';
import type {WildDragonEgg} from './dragon-egg-spawns';
import type {WorldKingdomView} from './kingdom-atlas';
import type {PublicKingdomDetails} from './kingdom-map';
import {airshipStops} from './airship';
import {frontierCamp} from './frontier-model';
import {ironreachLanding} from './ironreach-layout';
export type SkyPin={id:string;name:string;x:number;z:number;kind:'kingdom'|'wild'|'nest'|'discovery'};
export type SkyDestination=SkyPin&{owner:string;requests:number;notes:string[];danger?:string;online?:boolean};
export const skyWildIslands=[
 {id:'cloudrest',name:'Cloudrest',x:433,z:170,danger:'Guardian patrols'},
 {id:frontierCamp.id,name:'Elderwild',x:frontierCamp.x,z:frontierCamp.z,danger:'Wolves, boars and raiders'},
 {id:'frontier:ironreach',name:'Ironreach',x:ironreachLanding.x,z:ironreachLanding.z,danger:'Stronger highland monsters'},
 {id:'wildheart',name:'Wildheart Sanctuary',x:115,z:-72,danger:'Wild creatures'},
 {id:'vaultreach',name:'Vaultreach',x:145,z:-22.5,danger:'Dungeon entrance'},
 {id:'stormreach',name:'Stormreach',x:222,z:-80,danger:'Hostile territory'},
 {id:'galecrest',name:'Galecrest Isle',x:205,z:25,danger:'Flying race course'},
 {id:'sanctuary',name:'Skykeeper Sanctuary',x:697,z:114,danger:'Sanctuary'}
] as const;
export function readSkyPin(v:any):SkyPin|undefined{if(!v||typeof v.id!=='string'||!v.id||v.id.length>100||typeof v.name!=='string'||!v.name||v.name.length>80||!['kingdom','wild','nest','discovery'].includes(v.kind)||!Number.isFinite(v.x)||!Number.isFinite(v.z)||Math.abs(v.x)>1e7||Math.abs(v.z)>1e7)return;return {id:v.id,name:v.name,x:v.x,z:v.z,kind:v.kind};}
/** Public kingdom metadata plus only this player's recorded discoveries or currently sensed nests. */
export function skyDestinations(kingdoms:WorldKingdomView[],h:{combatLoot?:string},eggs:WildDragonEgg[]=[]):SkyDestination[]{
 const d=islandDevelopment(h),rows:SkyDestination[]=kingdoms.map(k=>({id:k.id,name:k.name,owner:k.owner,x:k.x,z:k.z,kind:'kingdom',requests:k.supplyRequests??0,online:k.online,notes:[k.population+' residents']}));
 const finds=d.dragonExploration?.finds??[],frontier=d.adventurersGuild?.frontier;
 for(const w of skyWildIslands){const notes:string[]=[];for(const f of finds){const p=dragonDiscoveries.find(v=>v.id===f.id)!;if(p.region.includes(w.name))notes.push(p.title+' discovered');}if(w.name==='Elderwild'&&frontier?.sites?.includes('stonevein'))notes.push('Brightstone Quarry discovered');if(w.name==='Ironreach'&&frontier?.sites?.includes('ironreach'))notes.push('Iron resources discovered');rows.push({...w,kind:'wild',owner:'Wild island',requests:0,notes:notes.length?notes:['Explore to discover resources and nests']});}
 const outpost=d.steward.miningOutpost;if(outpost?.pack&&!outpost.pack.clearedAt){const p=roamingPackPose(outpost,Date.now());rows.push({id:'roaming-pack:'+outpost.pack.raid,name:'Brightstone roaming pack',x:p.x,z:p.z,kind:'discovery',owner:'Elderwild',requests:0,notes:['Workers sheltered · Clear the pack or send a Guild hunt']});}
 if(!rows.some(r=>r.id==='hearthgate')){const capital=airshipStops[0];rows.push({...capital,kind:'kingdom',owner:'Public capital',requests:0,notes:['Shops and public transport']});}
 // Saved sightings can be old. They never promise that a shared egg is still there.
 const sensed=new Set(eggs.map(e=>e.id)),nests=new Map((d.dragonNursery?.found??[]).map(e=>[e.id,e]));for(const e of eggs)nests.set(e.id,e);
 for(const e of nests.values())rows.push({id:e.id,name:e.name,x:e.x,z:e.z,kind:'nest',owner:e.region,requests:0,notes:[sensed.has(e.id)?'Egg sensed nearby':'Past egg sighting · May already be collected']});
 for(const f of finds){const p=dragonDiscoveries.find(v=>v.id===f.id)!;if(!f.collectedAt)rows.push({id:'discovery:'+f.id,name:p.title,x:p.cargoX,z:p.cargoZ,kind:'discovery',owner:p.region,requests:0,notes:['Discovered dragon resource']});}
 return rows;
}
export function skyLanding(k:SkyDestination,detail?:PublicKingdomDetails):SkyPin{const point=detail?.id===k.id?detail.dock:undefined;if(k.kind==='kingdom'&&point)return {id:k.id,name:k.name+' Dock',kind:k.kind,x:k.x+point.x,z:k.z+point.z-700};return {id:k.id,name:k.name,kind:k.kind,x:k.x,z:k.z};}
export type SkyTravelTarget=SkyPin&{delivery?:DragonCargoTrip;resource?:boolean};
export function skyTravelTarget(h:{combatLoot?:string},manual?:SkyPin):SkyTravelTarget|undefined{const a=islandDevelopment(h).dragonCargo?.active;if(a?.trade)return {id:'delivery:'+a.loadedAt,name:a.trade.buyerName+' Dock',x:a.trade.x,z:a.trade.z,kind:'kingdom' as const,delivery:a};if(manual?.id.startsWith('roaming-pack:')){const o=islandDevelopment(h).steward.miningOutpost;if(!o?.pack||o.pack.clearedAt||manual.id!=='roaming-pack:'+o.pack.raid)return;return {...manual,...roamingPackPose(o,Date.now())};}const home=elderwildReturnPoint(h);if(home)return {...home,resource:true};return manual?{...manual,delivery:undefined}:undefined;}
export function skyTravelState(h:{x:number;z:number;rideMode:string;combatLoot?:string},manual:SkyPin|undefined,forward:{x:number;z:number},now:number){
 const target=skyTravelTarget(h,manual);if(!target)return;const dx=target.x-h.x,dz=target.z-h.z,distance=Math.hypot(dx,dz),angle=Math.atan2(-forward.z*dx+forward.x*dz,forward.x*dx+forward.z*dz)*180/Math.PI,air=h.rideMode==='air',a=target.delivery;
 const text=a?a.trade!.expiresAt<=now?'Delivery expired · Returning cargo':a.offeredAt?distance<=7&&!air?'Resident unloading · Stay here':'Return to the Dock for unloading':distance<=7?air?'Land at the glowing Dock':!a.flownAt?'Take a short dragon flight first':'Press E to deliver '+a.amount+' stone':h.rideMode==='off'?'Mount your dragon, then follow the arrow':air?'Fly to the marked Dock':'Take flight toward the marked Dock':target.resource?distance<=4?air?'Land beside your Steward':h.rideMode==='ground'?'Dismount, then press E to unload':'Press E to unload 18 Brightstone':air?'Bring Brightstone home to your Steward':'Return to your Steward by flight or airship':distance<8?air?'Land to explore this island':h.rideMode==='ground'?'Dismount to explore':'You are here · Explore or clear the pin':air?'Follow the arrow to your destination':'Fly or use public transport';
 return {target,distance:Math.ceil(distance),angle,text,atDestination:distance<=7,air};
}
