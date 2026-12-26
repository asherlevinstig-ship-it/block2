import type {IslandDevelopment} from './island-development';
import {islandBuildingTypes} from './island-building-types';
import {requiredHallTier} from './island-hall-upgrades';
import {hallBuildingLock} from './hall-growth-model';

/** Only blueprints actually unlocked at this completed tier; no speculative card rewards. */
export function hallRewards(d:IslandDevelopment){
 const u=d.hall.construction;if(!u?.completedAt||u.tier!==d.hall.tier)return [];
 return [{id:'home:new',name:'More homes',icon:'cottage',placed:false},...islandBuildingTypes.filter(t=>!t.id.startsWith('capital-')&&requiredHallTier(t.id)===u.tier&&!hallBuildingLock(d,t.id)).map(t=>({id:t.id,name:t.name,icon:t.id,placed:d.projects.some(p=>p.id===t.id)}))];
}
