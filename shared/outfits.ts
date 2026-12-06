export const outfitSets=[
  {id:'adventurer',name:'Adventurer',price:0,formal:false,color:'#78906e',description:'Your original travelling clothes.',pieces:['Adventurer jacket','Travelling trousers']},
  {id:'midnight-suit',name:'Midnight Suit',price:0,formal:true,color:'#405576',description:'A matching two-piece suit with an ivory shirt and burgundy tie.',pieces:['Midnight suit jacket','Matching suit trousers']},
  {id:'ranger-coat',name:'Ranger’s Field Set',price:80,formal:false,color:'#4b765e',description:'A forest-green field coat with charcoal trousers and warm leather accents.',pieces:['Forest field coat','Charcoal travelling trousers']},
  {id:'crimson-suit',name:'Crimson Gala Suit',price:160,formal:true,color:'#974550',description:'A crimson two-piece suit with dark trousers and gold tailoring details.',pieces:['Crimson gala jacket','Dark formal trousers']}
] as const;
export type OutfitSet=typeof outfitSets[number]['id'];
export function validOutfit(value:unknown):value is OutfitSet{return outfitSets.some(set=>set.id===value);}
export const isFormalOutfit=(value:unknown)=>outfitSets.some(set=>set.id===value&&set.formal);
