export const rarities={
 common:{name:'Common',color:'#b7c4c8',meaning:'Reliable equipment, ordinary supplies and materials.'},
 uncommon:{name:'Uncommon',color:'#8bca91',meaning:'Specialised equipment or a useful improvement.'},
 rare:{name:'Rare',color:'#79baf2',meaning:'Distinctive equipment, valuable materials or a build-focused property.'},
 epic:{name:'Epic',color:'#bd92ee',meaning:'A signature mechanic with a condition, cost or limitation.'},
 legendary:{name:'Legendary',color:'#f2c668',meaning:'A named item with a major identity, bespoke appearance and acquisition story.'},
 mythic:{name:'Mythic',color:'#f1838d',meaning:'An exceptional evolving relic obtained through a substantial journey.'}
} as const;
export type ItemRarity=keyof typeof rarities;
export const itemRanks=['Unranked','Bronze','Silver','Gold','Ascendant'] as const;
export type ItemRank=typeof itemRanks[number];
export const craftsmanship=['Standard','Fine','Masterwork'] as const;
export type Craftsmanship=typeof craftsmanship[number];
export type ItemAffinity='Neutral'|'Light'|'Darkness'|'Blood'|'Nature';
/** Older saves store ownership, not rarity. These aliases only normalise presentation. */
export function normaliseRarity(value:string):ItemRarity{
 const key=value.toLowerCase();return Object.hasOwn(rarities,key)?key as ItemRarity:'common';
}
