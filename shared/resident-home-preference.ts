import {philosophyDecisionBias} from './kingdom-focus-model';
import {residentPersonality} from './resident-personality';
import type {IslandDevelopment} from './island-development';
import {residentHomePreferences,type PersonalFurnitureId} from './resident-furnishing-model';
import {residentPersonalities} from './resident-profiles';
export function residentHomePreference(d:IslandDevelopment,i:number){
 const w=d.residents[i],p=w.personality??(d.steward.cards?.some(Boolean)?residentPersonality(d,i):undefined);if(w.ambitions?.active?.kind==='workshop'&&!w.furnishing?.personal)return {item:'workbench' as const,why:'I am saving for a Maker’s Workbench as part of my home workshop ambition.'};if(!p)return residentHomePreferences[i];
 const talent=w.citizen?.talent??residentPersonalities[i].strength,affinity:PersonalFurnitureId=['wood','farmer','gardener'].includes(talent)?'garden':['cook','courier','shopkeeper'].includes(talent)?'hosting':['alchemist','tailor'].includes(talent)?'reading':'workbench';
 const scores:{item:PersonalFurnitureId;value:number;why:string}[]=[{item:'garden',value:(100-p.sociability)*.14+p.caution*.12,why:'I want a quiet planter to tend outside my home.'},{item:'reading',value:p.curiosity*.28+(100-p.sociability)*.08,why:'I want books and a quiet chair for exploring ideas.'},{item:'hosting',value:p.sociability*.3+p.generosity*.1,why:'I want a tea table where I can welcome neighbours.'},{item:'workbench',value:p.diligence*.25+p.ambition*.08,why:'I want a workbench for making things in my own time.'}];
 for(const s of scores){if(s.item===affinity)s.value+=12;s.value+=philosophyDecisionBias(d.steward.cards,p,s.item);}
 const owned=w.furnishing?.personal?.item,choice=owned?scores.find(s=>s.item===owned)!:scores.sort((a,b)=>b.value-a.value)[0];return {item:choice.item,why:choice.why};
}
