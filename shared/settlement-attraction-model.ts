export const settlementAttractions=['trade','safety','community'] as const;
export type SettlementAttraction=typeof settlementAttractions[number];
export const isSettlementAttraction=(v:unknown):v is SettlementAttraction=>settlementAttractions.includes(v as SettlementAttraction);
export const settlementAttractionLabels:Record<SettlementAttraction,string>={trade:'Trading opportunities',safety:'An active guard watch',community:'A welcoming neighbourhood'};
export const settlementAttractionReasons:Record<SettlementAttraction,string>={
 trade:'We chose this island for its paying customers and funded work.',
 safety:'We chose this island for its equipped guards on watch.',
 community:'We chose this island for its comfortable surroundings and places to meet.'
};
