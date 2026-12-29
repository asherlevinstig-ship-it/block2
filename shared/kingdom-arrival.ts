import type {VisitorRecognition} from './visitor-help';
import {islandBuildingTypes} from './island-building-types';
import {citizenHomeSites} from './citizen-housing';
import type {WorldKingdomView} from './kingdom-atlas';
import {worldKingdomPoint} from './kingdom-atlas';
import {islandCottageSites,cottageBuilt,islandHall,type IslandDevelopment} from './island-development';
import {frontierParcels,ownedLandEdge} from './kingdom-territory-model';
import {islandProjectBox,projectComplete,islandProjectEntrance} from './island-planning';
import {islandDeparture,islandHouse,islandTrees} from './personal-island';
import {waterContains} from './island-resources';
import type {PublicKingdomDetails} from './kingdom-map';
import type {ShoppingGoal} from './kingdom-shopping';
import {kingdomFocusCards} from './kingdom-focus-model';

type Point={x:number;z:number};
import type {PublicVisitorCommission} from './visitor-commission';
export type ArrivalDestination={id:string;label:string;icon:string;hint:string;point:Point;shopping?:ShoppingGoal};
export type ArrivalSign={id:string;label:string;point:Point;destinations:string[]};
export type KingdomArrivalPlan={visitor?:VisitorRecognition;mooring?:Point;commission?:PublicVisitorCommission;id:string;name:string;values:string[];width:number;depth:number;expanded:boolean;destinations:ArrivalDestination[];signs:ArrivalSign[]};

/** Cosmetic, bounded guidance. Size comes from usable land, never population or Hall tier. */
export function kingdomArrivalPlan(k:WorldKingdomView,d:IslandDevelopment,details:PublicKingdomDetails,at:number):KingdomArrivalPlan{
 const parcels=frontierParcels.filter(p=>d.territory.claims.some(c=>c.id===p.id&&c.claimedAt<=at));
 const width=Math.max(55,...parcels.map(p=>p.x+p.rx))-Math.min(-55,...parcels.map(p=>p.x-p.rx));
 const depth=Math.max(743,...parcels.map(p=>p.z+p.rz))-Math.min(657,...parcels.map(p=>p.z-p.rz));
 const expanded=width>110||depth>86,world=(p:Point)=>worldKingdomPoint(k,p),destinations:ArrivalDestination[]=[];
 const built=(id:string)=>d.projects.find(p=>p.id===id&&projectComplete(p)&&p.builtAt<=at&&p.placedAt<=at);
 if(details.market&&d.hall.builtAt>0&&d.hall.builtAt<=at&&d.hall.wood>=30&&details.offers.length){
  const offer=details.offers[0],point={...details.market};
  destinations.push({id:'market',label:'Market Board',icon:'market',hint:details.offers.slice(0,2).map(o=>o.name).join(' · '),point:world(point),shopping:{kingdom:k.id,kind:'market',id:String(offer.id),label:offer.name,point}});
 }
 for(const s of details.shops)if(s.stock>0&&built(s.id)){
  const point={x:s.x,z:s.z};destinations.push({id:s.id,label:islandBuildingTypes.find(t=>t.id===s.id)?.name??s.name,icon:'shop',hint:s.name+' · '+s.price+' gold · In stock',point:world(point),shopping:{kingdom:k.id,kind:'shop',id:s.id,label:s.name,point}});
 }
 if(details.dungeon&&built('dungeon-gate')){const point=details.dungeon.point;destinations.push({id:'dungeon',label:'Dungeon Gate',icon:'dungeon',hint:'Check entry terms at the gate',point:world(point),shopping:{kingdom:k.id,kind:'dungeon',id:'gate',label:'Dungeon Gate',point:{...point}}});}
 for(const [id,label,icon]of [['inn','Inn','inn'],['adventurers-guild','Adventurers Guild','guild']]as const){const p=built(id);if(p)destinations.push({id,label,icon,hint:'Show the entrance',point:world(islandProjectEntrance(p))});}
 const buildings=[islandHouse,islandHall,...citizenHomeSites(d).filter(h=>h.id.startsWith('home:')),...islandCottageSites(d).filter((c,i)=>cottageBuilt(d.cottages[i])),...d.projects.map(islandProjectBox)];
 const safe=(p:Point)=>ownedLandEdge(d,p.x,p.z)<.85&&!waterContains(d.resources,p.x,p.z,1.3)&&!buildings.some(b=>Math.abs(p.x-b.x)<b.w/2+1.4&&Math.abs(p.z-b.z)<b.d/2+1.4)&&!islandTrees.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<2)&&!d.shields.pillars.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<2)&&!d.decor.some(t=>Math.hypot(p.x-t.x,p.z-t.z)<2);
 const place=(anchor:Point)=>{for(const [x,z]of [[-4,0],[4,0],[0,-4],[0,4],[-6,-3],[6,-3],[-6,3],[6,3]]){const p={x:anchor.x+x,z:anchor.z+z};if(safe(p))return p;}};
 const signs:ArrivalSign[]=[],dock=place(islandDeparture);
 if(dock)signs.push({id:'welcome',label:k.name,point:world(dock),destinations:destinations.map(v=>v.id)});
 // Only occupied, claimed distant districts need an extra direction sign. At most three signs total.
 for(const p of parcels){if(signs.length>=3)break;const nearby=destinations.filter(v=>Math.hypot((v.point.x-k.x-p.x)/p.rx,(v.point.z-k.z-p.z+700)/p.rz)<1&&Math.hypot(v.point.x-k.x-islandDeparture.x,v.point.z-k.z+700-islandDeparture.z)>45);if(!nearby.length)continue;
  const anchor={x:p.x*.9,z:700+(p.z-700)*.9},point=place(anchor);if(point)signs.push({id:p.id,label:p.name,point:world(point),destinations:nearby.map(v=>v.id)});
 }
 return {...(details.visitor?{visitor:{...details.visitor,...(details.visitor.result?{result:{...details.visitor.result,...(details.visitor.result.point?{point:world(details.visitor.result.point)}:{})}}:{})}}:{}),mooring:world(islandDeparture),...(details.commission?{commission:{...details.commission,point:world(details.commission.point)}}:{}),id:k.id,name:k.name,values:(details.philosophies??[]).slice(0,2).map(p=>kingdomFocusCards.find(c=>c.id===p.id)?.name??p.name),width,depth,expanded,destinations,signs};
}

export function arrivalSignNear(plan:KingdomArrivalPlan,h:Point&{rideMode:string;health:number;y?:number},aboard:boolean,previous?:string){
 if(aboard||h.rideMode!=='off'||h.health<=0||(h.y!==undefined&&(h.y>12||h.y<6)))return;
 // A wider exit radius prevents a sign prompt flickering at the boundary.
 const old=plan.signs.find(s=>s.id===previous);if(old&&Math.hypot(h.x-old.point.x,h.z-old.point.z)<=9)return old;
 return plan.signs.find(s=>Math.hypot(h.x-s.point.x,h.z-s.point.z)<=7);
}
