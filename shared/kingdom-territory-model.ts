import {readKingdomSatellite,type KingdomSatellite} from './kingdom-satellite-model';

/** Fixed local parcels fit inside a kingdom's reserved 168 × 148 world footprint. */
export const frontierParcels=[
 {id:'west',name:'Westreach',x:-65,z:700,rx:16,rz:19,theme:'woodland',description:'Room for workshops and a western neighbourhood.'},
 {id:'east',name:'Eastwatch',x:65,z:700,rx:16,rz:19,theme:'highland',description:'A defensible eastern approach with space for industry.'},
 {id:'north',name:'Northwind',x:0,z:644,rx:21,rz:14,theme:'highland',description:'A northern overlook for your next district.'},
 {id:'south',name:'Southmeadow',x:0,z:756,rx:21,rz:14,theme:'meadow',description:'A southern meadow for homes and services.'}
] as const;
export type FrontierId=typeof frontierParcels[number]['id'];
export type KingdomTerritory={claims:{id:FrontierId;claimedAt:number;gold:number;wood:number;stone:number}[];satellite?:KingdomSatellite};
export function readTerritory(raw:unknown):KingdomTerritory{const r=raw as any,satellite=readKingdomSatellite(r?.satellite);return {...(satellite?{satellite}:{}),claims:frontierParcels.flatMap(p=>{const c=Array.isArray(r?.claims)?r.claims.find((c:any)=>c?.id===p.id&&Number.isSafeInteger(c.claimedAt)&&c.claimedAt>0):undefined;return c?[{id:p.id,claimedAt:c.claimedAt,gold:bounded(c.gold),wood:bounded(c.wood),stone:bounded(c.stone)}]:[];})};}
function bounded(v:unknown){return typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1000000,Math.floor(v))):0;}
export function frontierEdge(x:number,z:number){return Math.min(...frontierParcels.map(p=>Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz)));}
export function frontierBridge(x:number,z:number){return Math.abs(z-700)<3&&Math.abs(x)>=40&&Math.abs(x)<=65||Math.abs(x)<3&&Math.abs(z-700)>=32&&Math.abs(z-700)<=56;}
export function territoryGroundEdge(x:number,z:number){return Math.min(Math.hypot(x/55,(z-700)/43),frontierEdge(x,z),frontierBridge(x,z)?.5:10);}
/** Buildings never occupy bridges. Only the heartland and purchased parcels are buildable. */
export function ownedLandEdge(d:{territory?:KingdomTerritory},x:number,z:number){return Math.min(Math.hypot(x/55,(z-700)/43),...frontierParcels.filter(p=>d.territory?.claims.some(c=>c.id===p.id)).map(p=>Math.hypot((x-p.x)/p.rx,(z-p.z)/p.rz)));}
export function territoryCost(count:number){const n=Math.max(0,Math.min(3,Math.floor(count)));return {gold:[150,350,650,1000][n],wood:[30,50,75,100][n],stone:[15,25,40,60][n],level:n+2,hall:n<2?1:2};}

export function frontierLookout(p:typeof frontierParcels[number]){return {x:p.x+(p.id==='north'||p.id==='south'?12:0),z:p.z+(p.id==='west'||p.id==='east'?-12:0)};}
