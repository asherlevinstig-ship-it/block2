import {islandDevelopment,hallBuilt} from './island-development';
export function needsFirstIslandName(h:{combatLoot?:string}){const d=islandDevelopment(h);return !d.kingdom.namedAt&&!hallBuilt(d)&&(!d.visitorAccess.name||d.visitorAccess.name==='Island Kingdom');}
