import {quarryGrowthPriority} from './quarry-growth-model';
import {useBrightstone} from './frontier-resource-model';
import {advanceQuarryBuilder} from './quarry-outpost';
import {hallConstructionKey,advanceHallConstruction} from './hall-construction';
import {advancePublicWorksBuilder} from './steward-public-works';
import {availableKitTimber,consumeKitTimber} from './kit-impact';
import {capitalAvailable,capitalBuilderWork} from './capital-project';
import {advanceTownUpgrade,townUpgradeWaitingForOwner} from './town-upgrades';
import {activeImprovement,advanceImprovementBuilder} from './citizen-improvements';
import {builderSites} from './resident-building';
import {citizenHouseWork} from './citizen-housing';import {citizenHouseId} from './citizen-housing-model';
import {islandCottageSites,islandCottageDoor,type IslandDevelopment} from './island-development';
import {islandBuildingTypes,islandProjectBox} from './island-planning';import {advanceConstructionRoad} from './construction-roads';
/** Household builders handle ordinary placed buildings; specialist upgrade projects retain their own skilled workers. */
export function citizenConstructionSites(d:IslandDevelopment){return builderSites(d).filter(s=>s.key==='quarry-outpost'||s.key===hallConstructionKey||s.key==='public-works'||s.key==='citizen-improvement'||s.key.startsWith('town:')||s.key.startsWith('cottage:')||islandBuildingTypes.some(t=>t.id===s.key)||citizenHouseId(s.key));}
export function citizenConstructionSite(d:IslandDevelopment,wood:number){const supplied=citizenConstructionSites(d).filter(s=>s.key===hallConstructionKey||s.key==='public-works'||capitalAvailable(d,s.key)||s.wood<s.needWood&&(wood>0||availableKitTimber(d,s.key)>0)||s.stone<s.needStone&&d.stone>0||(s.key==='quarry-outpost'||s.key===hallConstructionKey||s.key==='public-works'||s.key==='citizen-improvement'||s.key.startsWith('town:'))&&s.wood===s.needWood&&s.stone===s.needStone);const priority=quarryGrowthPriority(d);return supplied.find(s=>s.key===priority&&!townUpgradeWaitingForOwner(d,s.key))??supplied.find(s=>!townUpgradeWaitingForOwner(d,s.key))??supplied[0];}
export function citizenConstructionWork(h:{wood:number;x?:number;z?:number},d:IslandDevelopment,id:string,at:number,worker={id:'household-builders',name:'Household builders'}){if(id==='quarry-outpost')return advanceQuarryBuilder(h,d,id,at,worker.name);if(id===hallConstructionKey)return advanceHallConstruction(d,at);if(id==='public-works'){if(!d.steward.publicWorks?.task)return false;return advancePublicWorksBuilder(h,d,id,at);}const capital=capitalBuilderWork(h,d,id,at,worker.name);if(capital!==undefined)return capital;if(id.startsWith('town:'))return advanceTownUpgrade(h,d,id,at);if(id==='citizen-improvement'){const p=activeImprovement(d);if(!p)return false;const before=p.g.wood+p.g.stone+p.g.work;advanceImprovementBuilder(h,d,id,at,worker);return p.g.wood+p.g.stone+p.g.work>before;}const s=citizenConstructionSites(d).find(s=>s.key===id);if(!s)return false;if(advanceConstructionRoad(d,id,at))return true;if(citizenHouseId(id))return citizenHouseWork(h,d,id,at,3,1,true);
 const p=d.projects.find(p=>p.id===id),c=d.cottages.find(c=>'cottage:'+c.id===id),site=p?islandProjectBox(p):c?islandCottageSites(d).find(s=>s.id===c.id):undefined;if(!site)return false;
 const wood=Math.min(3,s.needWood-s.wood,h.wood+availableKitTimber(d,id)),stone=Math.min(1,s.needStone-s.stone,d.stone);if(wood<=0&&stone<=0)return false;const finishing=s.wood+wood>=s.needWood&&s.stone+stone>=s.needStone;if(finishing&&typeof h.x==='number'&&typeof h.z==='number'&&Math.abs(h.x-site.x)<site.w/2+.4&&Math.abs(h.z-site.z)<site.d/2+.4)return false;
 h.wood-=wood-consumeKitTimber(d,id,wood);d.stone-=stone;useBrightstone(d,id,stone,at);if(p){p.wood+=wood;p.stone+=stone;if(finishing)p.builtAt=at;}else if(c){c.wood+=wood;if(finishing){c.builtAt=at;if(d.kingdom.startedAt){const resident=d.residents.find(w=>w.id===c.id)!;resident.present=false;resident.job='rest';resident.migration='';resident.migrationAt=at;}}}return true;
}
