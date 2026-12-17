import type {IslandDevelopment} from './island-development';
import {householdPurchasers} from './household-purchase-plans';
import {residentFurniture} from './resident-furnishing-model';
import {citizenFurnitureNeed} from './citizen-living';
import {furnishingNeed} from './resident-furnishing';
/** Shared homes display installed purchases, never savings, an order or wealth alone. */
export function homePurchasedDetails(d:IslandDevelopment,at:number){
 const homes=new Map<string,{home:string;bed:boolean;lamp:boolean;personal:string[]}>();
 for(const p of householdPurchasers(d)){const f=p.furnishing;if(!f)continue;const state=homes.get(p.home)??{home:p.home,bed:false,lamp:false,personal:[]};state.bed||=!!f.bedAt&&f.bedAt<=at;state.lamp||=!!f.lampAt&&f.lampAt<=at;if(f.personal&&f.personal.placedAt<=at&&!state.personal.includes(f.personal.item))state.personal.push(f.personal.item);if(state.bed||state.lamp||state.personal.length)homes.set(p.home,state);}
 return [...homes.values()];
}
export function homeSavingThought(d:IslandDevelopment,kind:'resident'|'citizen',id:string,at:number){
 const i=kind==='resident'?d.residents.findIndex(r=>r.id===id):-1,c=kind==='citizen'?d.population.citizens?.find(c=>c.id===id):undefined,need=i>=0?furnishingNeed(d,i,at)?.id:c?citizenFurnitureNeed(c,d,at):undefined;
 if(!need||!d.economy.startedAt||!d.carpentry.startedAt)return;
 const key=c?'citizen:'+c.id:id,order=d.carpentry.orders.find(o=>o.resident===key&&o.item===need&&!['collected','cancelled'].includes(o.state)),name=residentFurniture.find(f=>f.id===need)!.name.toLowerCase();
 if(order?.state==='delivering')return 'My '+name+' is on its way.';
 if(order?.state==='working')return 'The carpenter is making my '+name+'.';
 if(order?.state==='ready')return 'My '+name+' is ready for delivery.';
 if(order?.state==='queued')return 'I’ve ordered a '+name+'.';
 return need==='bed'?'I’m saving for a better bed.':'I’m saving for a '+name+'.';
}
