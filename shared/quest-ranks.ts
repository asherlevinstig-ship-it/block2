import type {IslandDevelopment} from './island-development';
import type {AdventurerProgress} from './adventurers-guild-model';
import {kingdomPopulation} from './kingdom-population';

export const questRanks=['F','E','D','C','B','A','S'] as const;
export type QuestRank=typeof questRanks[number];
export const isQuestRank=(v:unknown):v is QuestRank=>questRanks.includes(v as QuestRank);
export const rankIndex=(rank:QuestRank)=>questRanks.indexOf(rank);
export const rankAllows=(ceiling:QuestRank,required:QuestRank)=>rankIndex(ceiling)>=rankIndex(required);
export const questLicences=[
 {rank:'F',stage:'Settlement',hall:1,population:0,example:'Local supplies and gathering'},
 {rank:'E',stage:'Village',hall:2,population:0,example:'Scouting and wildlife hunts'},
 {rank:'D',stage:'Developed Village',hall:2,population:12,example:'Guarded supplies and dangerous hunts'},
 {rank:'C',stage:'Town',hall:3,population:25,example:'Dungeon clears and hostile expeditions'},
 {rank:'B',stage:'City',hall:3,population:60,example:'Powerful bosses and dangerous routes'},
 {rank:'A',stage:'Advanced City',hall:3,population:120,example:'Major threats and coordinated expeditions'},
 {rank:'S',stage:'Capital',hall:3,population:250,example:'Legendary threats and regional disasters'}
] as const;
/** Current capacity, not a client-supplied title, population or licence. No currency minted. */
export function kingdomQuestLicence(d:IslandDevelopment){
 const hall=d.hall.builtAt?d.hall.tier:0,population=kingdomPopulation(d).total;
 const unlocked=questLicences.filter(r=>hall>=r.hall&&population>=r.population),rank:QuestRank=unlocked.at(-1)?.rank??'F';
 const next=questLicences.find(r=>rankIndex(r.rank)>rankIndex(rank));
 return {rank,hall,population,active:hall>0,next,requirements:next?'Hall Tier '+next.hall+' and '+next.population+' residents':'Highest quest licence unlocked'};
}
/** Actual encounter level and hazard set the floor; reward and owner labels never lower it. */
export function assessQuestRank(task:{kind:string;level?:number;risk?:string;distance?:number}):QuestRank{
 const level=Number.isFinite(task.level)?Math.max(1,Math.floor(task.level!)):1;
 const byLevel=Math.min(6,level-1),hazard=task.risk==='overcharged'?5:task.risk==='dangerous'?3:task.risk==='adventurous'?1:0;
 const travel=task.kind==='explore'&&(task.distance??0)>500?1:0;
 return questRanks[Math.max(byLevel,hazard,travel)];
}
/** Training preserves existing experience/level; top letters require real successful fieldwork. */
export function adventurerQuestRank(a?:AdventurerProgress):QuestRank{
 const xp=Math.max(0,Math.min(100,a?.xp??0)),r=a?.record,success=(r?.clears??0)+(r?.hunts??0)+(r?.finds??0);
 return xp>=100&&success>=25?'S':xp>=90&&success>=10?'A':xp>=80?'B':xp>=60?'C':xp>=40?'D':xp>=20?'E':'F';
}
export function questEligibility(d:IslandDevelopment,required:QuestRank,a?:AdventurerProgress){
 const licence=kingdomQuestLicence(d);
 if(!licence.active||!rankAllows(licence.rank,required))return 'Kingdom '+required+'-Rank licence required. Current: '+licence.rank+' · '+licence.requirements+'.';
 const rank=adventurerQuestRank(a);
 return rankAllows(rank,required)?'':'Requires a '+required+'-Rank adventurer. Selected adventurer: '+rank+'-Rank.';
}
