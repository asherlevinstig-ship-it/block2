import {readBond,type DragonBond,type DragonEvolution} from './dragon-bond-model';
export const dragonEvolutions=[
 {id:'windcrest',name:'Windcrest Drake',xp:90,landings:2,races:1,color:'#77e6e8',description:'Swept skyglass horns, luminous wing tips and a longer Wing Burst.',perk:'Wing Burst lasts 2 seconds.',burst:2000,cooldown:15000},
 {id:'stormwing',name:'Stormwing Drake',xp:240,landings:3,races:4,color:'#b5a1ff',description:'A stormglass crown, a dorsal crystal crest and violet wing wakes.',perk:'Wing Burst lasts 2.5 seconds and recharges in 12 seconds.',burst:2500,cooldown:12000}
] as const;
export const evolutionDefinition=(id?:DragonEvolution)=>dragonEvolutions.find(e=>e.id===id);
export function dragonEvolutionProgress(bond?:DragonBond){const b=readBond(bond),current=evolutionDefinition(b.evolution),next=b.evolution==='stormwing'?undefined:dragonEvolutions[b.evolution==='windcrest'?1:0];const requirements=next?[{name:'Bond XP',have:b.xp,need:next.xp},{name:'Landing discoveries',have:b.landings.length,need:next.landings},{name:'Completed races',have:b.races,need:next.races}]:[];return {bond:b,current,next,requirements,earned:!!next&&requirements.every(r=>r.have>=r.need)};}
