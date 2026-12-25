import type {IslandResources} from './island-resources';
import {resourceGrade} from './island-resources';
import {kingdomSpeciality} from './kingdom-specialities';
import {kingdomFocusCards,type FocusLoadout} from './kingdom-focus-model';

export const kingdomDirections=[
 {id:'military',name:'Protected kingdom',art:'guard-post',focus:'growth',
  description:'Build a watch. Keep neighbours safe.',work:'Guards, equipment and patrols.',policies:['strength-protects']},
 {id:'trade',name:'Trade hub',art:'airship-dock',focus:'prosperity',
  description:'Serve customers. Sell your surplus.',
  work:'Shops, hospitality and deliveries.',
  policies:['trade-builds-bridges']},
 {id:'village',name:'Welcoming village',art:'cottage',focus:'comfort',
  description:'Make room for neighbours and shared spaces.',
  work:'Homes, meals and furnishings.',
  policies:['everyone-has-a-home','no-one-left-behind']},
 {id:'industry',name:'Industry centre',art:'blacksmith',focus:'growth',
  description:'Turn local materials into useful goods.',
  work:'Gathering, workshops and construction.',
  policies:['earn-your-place']}
] as const;
export type KingdomDirection=typeof kingdomDirections[number]['id'];
export function isKingdomDirection(value:unknown):value is KingdomDirection{return kingdomDirections.some(d=>d.id===value);}
export function directionDetails(id:KingdomDirection|undefined){return kingdomDirections.find(d=>d.id===id);}

/** A featured project follows equipped cards; other values retain their existing philosophy planners. */
export function directionFromCards(cards:FocusLoadout|undefined):KingdomDirection|undefined{
 const equipped=[...new Set(cards?.filter(Boolean)??[])];
 const ranked=kingdomDirections.map(direction=>({id:direction.id,matches:equipped.filter(id=>(direction.policies as readonly string[]).includes(id!))})).filter(d=>d.matches.length);
 ranked.sort((a,b)=>b.matches.length-a.matches.length||equipped.indexOf(a.matches[0])-equipped.indexOf(b.matches[0]));
 return ranked[0]?.id;
}
/** All card purposes contribute, including defence, learning, exploration and cultivation. */
export function cardWorkBias(cards:FocusLoadout|undefined,job:string){
 const amount=[...new Set(cards?.filter(Boolean)??[])].reduce((sum,id)=>{
  const card=kingdomFocusCards.find(c=>c.id===id);
  return sum+(card?(card.actions as Record<string,number>)[job]??0:0);
 },0);
 return Math.max(-6,Math.min(6,amount));
}
export function cardWorkFocus(cards:FocusLoadout|undefined):'balanced'|'growth'|'prosperity'|'comfort'{
 const first=cards?.find(Boolean);
 if(first==='everyone-has-a-home')return 'comfort';
 if(first==='trade-builds-bridges'||first==='fortune-favours-bold')return 'prosperity';
 if(first==='earn-your-place'||first==='strength-protects')return 'growth';
 return 'balanced';
}

export function recommendedDirection(resources:IslandResources|undefined):KingdomDirection{
 if(!resources)return 'trade';
 if(resources.fertility>=65&&resources.fertility>=Math.max(resources.timber,resources.stone))return 'village';
 if(Math.max(resources.timber,resources.stone,resources.herbs)>=75)return 'industry';
 return 'trade';
}
export function directionIslandFit(id:KingdomDirection,resources:IslandResources|undefined){
 if(!resources)return 'Explore your island to learn its strengths.';
 if(id==='military')return 'A Guard Post needs equipped residents, meals and wages.';
 if(id==='trade')return 'Local trade strength: '+kingdomSpeciality(resources).name+'.';
 if(id==='village')return resources.fertility>=50?resourceGrade(resources.fertility)+' soil can support your food supply.':'Food imports can support a growing village.';
 const strengths:[string,number][]=[['timber',resources.timber],['stone',resources.stone],['herbs',resources.herbs]];
 const best=strengths.sort((a,b)=>b[1]-a[1])[0];
 return resourceGrade(best[1])+' '+best[0]+' can supply your workshops.';
}

const directionJobs:Record<KingdomDirection,Record<string,number>>={
  military:{smith:6,stone:3,build:4},
  trade:{shopkeeper:6,innkeeper:6,courier:4,tailor:3,baker:3},
  village:{carpenter:6,courier:5,cook:4,farmer:4,build:3,teacher:3},
  industry:{wood:6,stone:6,smith:6,tailor:6,carpenter:6,alchemist:6,miller:4,build:4}
};
export function directionWorkBias(direction:KingdomDirection|undefined,job:string){
 return direction?directionJobs[direction][job]??0:0;
}

export function directionBuildings(direction:KingdomDirection|undefined,resources:IslandResources|undefined):string[]{
 if(direction==='military')return ['guard-post','blacksmith','stoneworks'];
 if(direction==='trade')return ['airship-dock','tavern','hunting-lodge','tailor','inn','trading-house'];
 if(direction==='village')return ['granary','tavern','school','farmhouse'];
 if(direction!=='industry')return [];
 if(resources&&resources.herbs>resources.timber&&resources.herbs>resources.stone)return ['herb-garden','potions','lumberyard','stoneworks'];
 return resources&&resources.stone>resources.timber?['stoneworks','blacksmith','lumberyard']:['lumberyard','blacksmith','stoneworks'];
}
