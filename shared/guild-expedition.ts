import {guildProjectBoard,inGuildRoom} from './guild-room';
export const shipmentBoard={x:-5,z:520,radius:2.7};
export const shipmentPickup={x:-36,z:-43,radius:2.8};
export const shipmentReturn={x:31,z:-16.5,radius:3};
export const shipmentGoal=3,shipmentReward={gold:20,scrap:2};
export type ShipmentHelper={key:string;name:string;joinedAt:number;fought:boolean;deliveries:number;claimedAt?:number};
export type GuildShipment={id:string;startedAt:number;securedAt?:number;completedAt?:number;delivered:number;helpers:ShipmentHelper[]};
export type ShipmentView={id:string;secured:boolean;complete:boolean;delivered:number;enlisted:boolean;contributed:boolean;claimed:boolean;helpers:{name:string;fought:boolean;deliveries:number}[];carrying:boolean};
export type ShipmentHero={x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree:string;hitAt:number;swingAt:number;gold:number;combatLoot?:string;name:string};
export const nearShipment=(h:{x:number;z:number},p:{x:number;z:number;radius:number})=>Math.hypot(h.x-p.x,h.z-p.z)<=p.radius;
export const nearShipmentBoard=(h:{x:number;z:number})=>inGuildRoom(h.x,h.z)&&Math.hypot(h.x-shipmentBoard.x,h.z-shipmentBoard.z)<=shipmentBoard.radius;
export const shipmentContributor=(h:ShipmentHelper)=>h.fought||h.deliveries>0;
export function shipmentView(s:GuildShipment|undefined,key:string,carrying=false):ShipmentView|undefined{if(!s)return;const me=s.helpers.find(h=>h.key===key);return {id:s.id,secured:!!s.securedAt,complete:!!s.completedAt,delivered:s.delivered,enlisted:!!me,contributed:!!me&&shipmentContributor(me),claimed:!!me?.claimedAt,helpers:s.helpers.map(h=>({name:h.name,fought:h.fought,deliveries:h.deliveries})),carrying};}
export function shipmentSafe(h:ShipmentHero,now:number){return h.health>0&&h.rideMode==='off'&&!h.castAt&&!h.woodcutTree&&now-h.hitAt>=4500&&now-h.swingAt>=1200;}
