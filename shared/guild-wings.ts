import {readCombatLoot} from './combat-loot';
import {familiarBook} from './familiar-model';
import type {GuildRecord} from './guilds';
export const guildWings=[
 {id:'workshop',name:'Workshop',wood:40,gold:120,description:'Craft a Padded Vest for 20 gold and 2 timber instead of buying one for 35 gold.'},
 {id:'conservatory',name:'Conservatory',wood:30,gold:100,description:'Prepare four familiar treats for 5 gold and 2 timber. Use treats for companion care.'},
 {id:'war-room',name:'War room',wood:35,gold:110,description:'Recover to full health for 5 gold before an expedition.'}
] as const;
export type WingId=typeof guildWings[number]['id'];
export type GuildWing={ballot:string;proposed:WingId;eligible:string[];votes:Record<string,WingId>;selected?:WingId;wood:number;gold:number};
export const isWing=(id:unknown):id is WingId=>guildWings.some(w=>w.id===id);
export function reconcileWing(g:GuildRecord){const w=g.wing;if(!w||w.selected)return;const eligible=w.eligible.filter(k=>g.members.some(m=>m.key===k));for(const k of Object.keys(w.votes))if(!eligible.includes(k))delete w.votes[k];for(const option of guildWings)if(eligible.length&&eligible.filter(k=>w.votes[k]===option.id).length>eligible.length/2){w.selected=option.id;break;}}
export function wingView(g?:GuildRecord,key?:string){if(!g?.wing)return;const w=g.wing,eligible=w.eligible.filter(k=>g.members.some(m=>m.key===k));return {ballot:w.ballot,proposed:w.proposed,selected:w.selected,wood:w.wood,gold:w.gold,eligible:eligible.length,required:Math.floor(eligible.length/2)+1,canVote:!!key&&eligible.includes(key),vote:key?w.votes[key]:undefined,counts:Object.fromEntries(guildWings.map(o=>[o.id,eligible.filter(k=>w.votes[k]===o.id).length]))};}
export type WingView=ReturnType<typeof wingView>;
export function wingBuilt(w:WingView){const o=guildWings.find(o=>o.id===w?.selected);return !!o&&w!.wood>=o.wood&&w!.gold>=o.gold;}

export function wingStation(h:{combatLoot?:string;health:number;gold:number;wood?:number},w:WingView){
 const fail=(message:string)=>({ok:false as const,message});if(!wingBuilt(w))return fail('Complete your selected wing before using its station.');
 const b=readCombatLoot(h.combatLoot);let cost=0,woodCost=0,health=h.health,message='';
 if(w!.selected==='workshop'){if(b.armour.owned.includes('padded'))return fail('You already own a Padded Vest. Equip it in Inventory.');cost=20;woodCost=2;b.armour.owned.push('padded');message='Padded Vest crafted · Equip it in Inventory.';}
 else if(w!.selected==='conservatory'){const f=familiarBook(h);if(f.treats>9995)return fail('Your familiar treat storage is full.');cost=5;woodCost=2;f.treats+=4;b.familiars=f;message='Four familiar treats prepared · Use it when caring for a companion.';}
 else {if(h.health>=100)return fail('You are already at full health.');cost=5;health=100;message='Expedition preparation complete · Health restored.';}
 if(h.gold<cost||(h.wood??0)<woodCost)return fail('You need '+cost+' gold'+(woodCost?' and '+woodCost+' timber':'')+'.');
 return {ok:true as const,message,cost,woodCost,health,combatLoot:JSON.stringify(b)};
}
