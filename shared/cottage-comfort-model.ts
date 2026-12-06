import type {IslandDevelopment} from './island-development';
export const cottageComfortUpgrades=[
 {id:'bed',bit:1,name:'Comfortable Bed',wood:12,stone:2,gold:15,effect:'Sleep restores 4 rest per cycle instead of 3. Rest improves during sleep; this does not refill it instantly.',look:'A blue-quilted bed inside and warmer bedroom windows.'},
 {id:'hearth',bit:2,name:'Hearth',wood:10,stone:8,gold:25,effect:'+3 happiness target. Happiness moves towards the target on normal kingdom ticks.',look:'A stone chimney and a stocked firewood basket.'},
 {id:'personal',bit:4,name:'Personal Furnishing',wood:8,stone:2,gold:20,effect:'+2 happiness target. A small lasting comfort benefit alongside their other needs.',look:'A doorstep garden, hobby bench or market display matching the resident’s personality.'},
] as const;
export type CottageComfortId=typeof cottageComfortUpgrades[number]['id'];
export function cottageComfort(d:Pick<IslandDevelopment,'cottages'>,i:number){const c=d.cottages[i];if(!c||c.wood<20||!c.builtAt)return 0;const installed=[1,3,7].includes(c.comfort??0)?c.comfort!:0;return installed|((d as IslandDevelopment).residents?.[i]?.furnishing?.bedAt?1:0)|((d as IslandDevelopment).residents?.[i]?.furnishing?.personal?4:0);}
export function cottageComfortBonuses(d:Pick<IslandDevelopment,'cottages'>,i:number){const mask=cottageComfort(d,i);const f=(d as IslandDevelopment).residents?.[i]?.furnishing;return {sleepRest:mask&1?1:0,happiness:(mask&2?3:0)+(mask&4?2:0)+(d.cottages[i]?.wood>=20&&d.cottages[i]?.builtAt&&f?.lampAt?1:0)};}
export function nextCottageComfort(d:Pick<IslandDevelopment,'cottages'>,i:number){const mask=cottageComfort(d,i);return cottageComfortUpgrades.find(u=>!(mask&u.bit));}
