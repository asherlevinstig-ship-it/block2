import {territoryGroundEdge} from './kingdom-territory-model';
import {waterContains,type IslandResources} from './island-resources';
import {isSatelliteView,kingdomAt,localKingdomPoint} from './kingdom-atlas';
/** Local island template; the shared atlas supplies each kingdom’s world origin. */
export const personalIsland={name:'Your Island',x:0,z:700,rx:55,rz:43,height:8};
export const personalSpawn={x:0,z:707,heading:180};
export const islandHouse={x:-20,z:682,w:9,d:8};
export const islandDoor={x:-20,z:686};
export const islandDeparture={x:33,z:716,radius:3.5};
export const islandPlot={x:8,z:698,w:24,d:20};
export const personalIslandRegion=(x:number,z:number)=>!!kingdomAt(x,z)||x> -84&&x<84&&z>626&&z<774;
export const personalIslandEdge=(x:number,z:number)=>{const p=localKingdomPoint(x,z);return isSatelliteView(kingdomAt(x,z))?Math.hypot(p.x/55,(p.z-700)/43):territoryGroundEdge(p.x,p.z);};
export const personalIslandHeight=(x:number,z:number)=>8-Math.max(0,Math.min(1,(personalIslandEdge(x,z)-.90)/.16))*40;
export const islandTrees=[{x:-39,z:696},{x:-32,z:674},{x:-15,z:667},{x:8,z:669},{x:28,z:677},{x:42,z:692},{x:-38,z:716},{x:-20,z:729},{x:6,z:730},{x:23,z:729}];
export const personalIslandWalkable=(x:number,z:number,resources?:IslandResources|null)=>{const island=kingdomAt(x,z),nature=resources===undefined?island?.resources:resources??undefined,edge=personalIslandEdge(x,z);const p=localKingdomPoint(x,z);x=p.x;z=p.z;if(waterContains(nature,x,z,.45)||edge>=.89)return false;if(isSatelliteView(island))return !island.outpost||Math.abs(x-16)>4||Math.abs(z-707)>3;return !(Math.abs(x-islandHouse.x)<islandHouse.w/2+.35&&Math.abs(z-islandHouse.z)<islandHouse.d/2+.35&&!(Math.abs(x-islandDoor.x)<1.3&&z>islandDoor.z-.8))&&!islandTrees.some(t=>Math.hypot(x-t.x,z-t.z)<.6);};
export const personalIslandSolid=(x:number,y:number,z:number)=>{const satellite=isSatelliteView(kingdomAt(x,z)),p=localKingdomPoint(x,z),edge=personalIslandEdge(x,z),height=personalIslandHeight(x,z);x=p.x;z=p.z;return personalIslandRegion(x,z)&&(edge<1&&y<height-.3||!satellite&&Math.abs(x-islandHouse.x)<5&&Math.abs(z-islandHouse.z)<4.5&&y<16);};
export const nearIslandDeparture=(h:{x:number;z:number})=>Math.hypot(h.x-islandDeparture.x,h.z-islandDeparture.z)<=islandDeparture.radius;

export const islandStoneNodes=[{x:-30,z:721},{x:14,z:723},{x:33,z:684}] as const;
