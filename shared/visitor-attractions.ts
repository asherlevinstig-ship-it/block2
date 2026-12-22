import type {VisitorPreference} from './visitor-preferences';
import type {IslandDevelopment} from './island-development';
import {kingdomSafety} from './kingdom-standing';
import {islandBuildingTypes} from './island-building-types';

export const visitorPurposes=['shopper','guest','adventurer'] as const;
export type VisitorPurpose=typeof visitorPurposes[number];
export const visitorPurposeNames:Record<VisitorPurpose,string>={shopper:'Shopper',guest:'Guest',adventurer:'Adventurer'};
export function visitorAttractions(d:IslandDevelopment,at:number){
 const built=(id:string)=>{const t=islandBuildingTypes.find(t=>t.id===id);return !!t&&d.projects.some(p=>p.id===id&&p.builtAt>0&&p.builtAt<=at&&p.wood>=t.wood&&p.stone>=t.stone);},safe=kingdomSafety(d,at),amenities=d.decor.filter(p=>p.placedAt<=at&&['village-square','residents-square','bench','heartwood-bench','oak-bench','royal-bench','garden','fountain','statue'].includes(p.kind)).length;
 return {safe,amenities,welcoming:safe>=70&&amenities>=2&&d.population.happiness>=65&&(built('kitchen')||built('tavern')||built('inn')),equipped:safe>=85&&built('guard-post')&&built('blacksmith')};
}
/** Only real, stocked destinations offered by demand are eligible. This chooses
 * motives and a destination, never creates goods, visitors or money. */
export function chooseVisitorAttraction<T extends {id:string}>(d:IslandDevelopment,shops:T[],id:number,at:number,select:(shops:T[])=>T|undefined,preference?:VisitorPreference){
 if(!shops.length)return;const a=visitorAttractions(d,at),food=shops.filter(s=>['kitchen','bakery','tavern'].includes(s.id)),supplies=shops.filter(s=>['blacksmith','potions'].includes(s.id)),choices:{purpose:VisitorPurpose;shops:T[]}[]=[{purpose:'shopper',shops},{purpose:'shopper',shops}];
 if(a.welcoming&&food.length)choices.push({purpose:'guest',shops:food});
 if(a.equipped&&supplies.length)choices.push({purpose:'adventurer',shops:supplies});
 const preferred=preference==='company'?'guest':preference==='adventure'||preference==='safety'?'adventurer':preference==='shopping'?'shopper':undefined;const choice=(preferred?choices.find(c=>c.purpose===preferred):undefined)??choices[Math.max(0,id)%choices.length],shop=select(choice.shops);return shop?{shop,purpose:choice.purpose}:undefined;
}
