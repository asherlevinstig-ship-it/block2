import type {IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';

/** Only saved, completed move-ins count. Reads never create settlers or replay old catch-up events. */
export function kingdomGrowthNotice(d:IslandDevelopment,now:number,duration=8000,skipHouseholdAt?:number){
 if(!d.steward.enabled)return;
 const arrivals=[
  ...d.kingdom.events.flatMap(e=>{
   const i=d.residents.findIndex(w=>w.id===e.id),w=d.residents[i];
   return e.kind==='arrival'&&i>=0&&residentPresent(d,i)&&w.migration==='arriving'&&w.migrationAt===e.at?[{key:e.id+':'+e.at,at:e.at+migrationDuration,count:1}]:[];
  }),
  ...d.population.events.flatMap(e=>e.kind==='arrival'&&e.people>0&&e.at!==skipHouseholdAt?[{key:'household:'+e.at,at:e.at+60000,count:e.people}]:[])
 ].filter(e=>now>=e.at&&now<e.at+duration).sort((a,b)=>a.at-b.at||a.key.localeCompare(b.key));
 if(!arrivals.length)return;
 const count=arrivals.reduce((n,e)=>n+e.count,0);
 return {id:'growth:'+(d.worldSlot??'solo')+':'+arrivals.map(e=>e.key).join('/'),text:count+' new resident'+(count===1?' has':'s have')+' arrived. Your village is growing!'};
}
