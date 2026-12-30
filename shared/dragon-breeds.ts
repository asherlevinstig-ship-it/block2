export const dragonBreeds=[
 {id:'grove',name:'Grove Drake',egg:'Grove egg',region:'Elderwild',shell:'#73be76',mark:'#e2f3a7',pattern:'leaves',care:8,speed:1,handling:1.15,gravity:1,trait:'Gentle turns',detail:'15% easier steering. A calm first companion.',keeper:'A Grove egg! This little one will be easy to steer.'},
 {id:'ember',name:'Ember Drake',egg:'Ember egg',region:'Ironreach',shell:'#df8553',mark:'#ffe4aa',pattern:'scales',care:8,speed:1,handling:1,gravity:.85,trait:'Soft descent',detail:'15% gentler downward pull when flying.',keeper:'An Ember egg. Its strong wings help it descend gently.'},
 {id:'storm',name:'Storm Drake',egg:'Storm egg',region:'Cloudrest',shell:'#869ee8',mark:'#e2f8ff',pattern:'lightning',care:12,speed:1.12,handling:1,gravity:1,trait:'Swift wings',detail:'12% faster flight. Needs 12 feeding visits instead of 8.',keeper:'A Storm egg! Quick in flight, but it needs four extra feeding visits.'}
] as const;
export type DragonBreedId=typeof dragonBreeds[number]['id'];
export const readDragonBreed=(id:unknown):DragonBreedId|undefined=>dragonBreeds.find(b=>b.id===id)?.id;
export const dragonBreed=(id:unknown)=>dragonBreeds.find(b=>b.id===id);
export const breedForRegion=(region:unknown):DragonBreedId=>dragonBreeds.find(b=>b.region===region)?.id??'ember';
export const dragonFeedingVisits=(id:unknown)=>dragonBreed(id)?.care??8;
