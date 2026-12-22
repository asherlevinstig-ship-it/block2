import type {PublicCraftSpeciality} from './kingdom-craft-specialities';
import type {PublicTradeReputation} from './kingdom-trade-reputation';
import type {PublicIdentity} from './kingdom-identity';
import type {PublicFrontierConflict} from './kingdom-map-model';
import type {IslandResources} from './island-resources';
/** Persistent islands share world coordinates; local building layouts remain relative to (0,700). */
export type WorldKingdom={speciality?:PublicCraftSpeciality;supplyRequests?:number;tradeReputation?:PublicTradeReputation;identity?:PublicIdentity;reputation?:number;conflict?:PublicFrontierConflict;allies?:string[];alliedServices?:{meals:boolean;potions:boolean};specialists?:number;householdPopulation?:number;housingCapacity?:number;resources?:IslandResources;id:string;slot:number;x:number;z:number;name:string;owner:string;online:boolean;appeal:number;population:number};
export type WorldKingdomView=WorldKingdom&{wood:number;combatLoot:string};
export type SatelliteView=WorldKingdomView&{wild?:boolean;colony?:{purpose?:'mining'|'farming'|'frontier';landing?:{x:number;z:number};work:number;completedAt:number;settled:number};satelliteOf:string;outpost:boolean;resources:IslandResources};
let atlas:WorldKingdomView[]=[];
let primary:WorldKingdomView[]=[],satellites:SatelliteView[]=[];
export function setKingdomAtlas(value:WorldKingdomView[]){atlas=value;primary=value.filter(k=>!isSatelliteView(k));satellites=value.filter(isSatelliteView);}
export function kingdomAtlas(){return atlas;}
export function isSatelliteView(k:WorldKingdom|undefined):k is SatelliteView{return !!k&&'satelliteOf' in k;}
export function kingdomOrigin(slot:number){const col=slot%7,row=Math.floor(slot/7),x=col===0?0:(col%2?1:-1)*Math.ceil(col/2)*180;return {x,z:700+row*180};}
export function kingdomAt(x:number,z:number){return satellites.find(k=>Math.hypot((x-k.x)/55,(z-k.z)/43)<1.16)??primary.find(k=>Math.abs(x-k.x)<84&&Math.abs(z-k.z)<74);}
export function localKingdomPoint(x:number,z:number){const k=kingdomAt(x,z);return k?{x:x-k.x,z:z-k.z+700}:{x,z};}
export function worldKingdomPoint(k:{x:number;z:number},p:{x:number;z:number}){return {x:k.x+p.x,z:k.z+p.z-700};}
export function kingdomSky(x:number,z:number){if(!atlas.length)return false;return x>=Math.min(-118,...atlas.map(k=>k.x-160))&&x<=Math.max(760,...atlas.map(k=>k.x+160))&&z>=230&&z<=Math.max(...atlas.map(k=>k.z))+160;}
