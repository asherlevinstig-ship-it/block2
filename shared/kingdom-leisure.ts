import type {IslandDevelopment} from './island-development';
import type {NpcPersonality} from './npc-decisions';
import {kingdomPersonality} from './kingdom-personality';
/** One bounded snapshot per choice, never per opportunity, and never writes simulation state. */
export function kingdomLeisureInfluence(d:IslandDevelopment,at:number){
 const traits=Object.fromEntries(kingdomPersonality(d,at).filter(t=>t.score>=8).map(t=>[t.id,t.score]));
 return (p:NpcPersonality,activity:string,reason='')=>{
  const reading=activity==='public-study'||activity==='home-reading'||/reading/i.test(reason),community=['socialise','tavern','home-hosting','home-visit','neighbour-chat','square','friend-visit'].some(a=>activity===a||activity.startsWith(a+':'))||activity==='bench'&&!reading;
  let bonus=0;
  if(reading&&p.curiosity>=60)bonus+=(traits.scholarly??0)*.12*p.curiosity/100;
  if(community&&p.generosity>=55)bonus+=(traits.kind??0)*.12*p.generosity/100;
  if(['shopping-street','market','workshop','dock-visit'].some(a=>activity===a||activity.startsWith(a+':'))&&(p.ambition>=55||p.sociability>=65))bonus+=(traits.mercantile??0)*.10*Math.max(p.ambition,p.sociability)/100;
  if(activity==='guard-practice'&&p.ambition>=65&&p.ambition-p.caution>=20)bonus+=(traits.aggressive??0)*.12*(p.ambition-p.caution)/100;
  return Math.max(0,Math.min(12,bonus));
 };
}
