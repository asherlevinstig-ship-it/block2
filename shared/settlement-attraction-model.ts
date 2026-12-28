export const settlementAttractions=['trade','safety','community','craft','adventure'] as const;
export type SettlementAttraction=typeof settlementAttractions[number];
export const isSettlementAttraction=(v:unknown):v is SettlementAttraction=>settlementAttractions.includes(v as SettlementAttraction);
export const settlementAttractionLabels:Record<SettlementAttraction,string>={craft:'Working workshops',adventure:'An active Adventurers Guild',trade:'Trading opportunities',safety:'An active guard watch',community:'A welcoming neighbourhood'};
export const settlementAttractionReasons:Record<SettlementAttraction,string>={
 craft:'We chose this island for its working workshops and useful paid work.',
 adventure:'We chose this island for its Guild and returning expeditions.',
 trade:'We chose this island for its paying customers and funded work.',
 safety:'We chose this island for its equipped guards on watch.',
 community:'We chose this island for its comfortable surroundings and places to meet.'
};

export const settlementHouseholdLabels:Record<SettlementAttraction,string>={craft:'Craftspeople',trade:'Merchant family',adventure:'Adventurous household',safety:'Safety-seeking household',community:'Community-minded household'};
export const settlementContributions:Record<SettlementAttraction,string>={craft:'Can gather supplies and build for your workshops.',trade:'Can supply shops and support trade through paid work.',adventure:'Can support the kingdom; available adults can volunteer for the Guild.',safety:'Can help keep everyday supplies and building work moving.',community:'Can help with food, supplies and new homes.'};
