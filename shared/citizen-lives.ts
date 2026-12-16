import {residentAppearanceCode} from './resident-appearance';
import {citizenHomeSites} from './citizen-housing';
import {residentHomeId} from './citizen-residence';
import type {IslandDevelopment} from './island-development';
import {islandCottages,islandCottageSites,cottageBuilt} from './island-development';
import {residentTalent} from './resident-profiles';
import {newAdultLife} from './citizen-life-model';
/** Server-side initialization only: no resources, skills, relationships or invented past events. */
export function ensureResidentLife(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(!w?.present||!cottageBuilt(d.cottages[i]))return false;
 if(w.citizen?.life){if(w.citizen.appearance!==undefined)return false;w.citizen.appearance=residentAppearanceCode(d,i);return true;}
 const country=d.kingdom.publicId??'slot:'+(d.worldSlot??'home');
 w.citizen??={uid:w.accounts?.witness??('kingdom:'+(d.kingdom.publicId??d.worldSlot??'home')+'/'+w.id+'/'+(w.migrationAt||d.cottages[i].builtAt)),name:islandCottages[i].resident,talent:residentTalent(d,i),settledAt:w.migrationAt||d.cottages[i].builtAt,origin:String(country)};
 w.citizen.appearance??=residentAppearanceCode(d,i);
 w.citizen.life=newAdultLife(w.citizen.uid,at);return true;
}
export function ensureCitizenLives(d:IslandDevelopment,at:number){let changed=false;for(let i=0;i<d.residents.length;i++)changed=ensureResidentLife(d,i,at)||changed;for(const c of [...(d.population.citizens??[]),...(d.population.departedCitizens??[])])if(!c.life){c.life=newAdultLife(c.id,at);changed=true;}return changed;}
/** Everyone listed here shares an address, not necessarily a family. */
export function residentHomeSite(d:IslandDevelopment,i:number){return citizenHomeSites(d).find(c=>c.id===residentHomeId(d,i))??islandCottageSites(d)[i];}
export function citizenHomeMembers(d:IslandDevelopment,home:string){return [...d.residents.flatMap((w,i)=>w.present&&cottageBuilt(d.cottages[i])&&residentHomeId(d,i)===home?[{id:w.citizen?.uid??w.id,name:w.citizen?.name??islandCottages[i].resident,life:w.citizen?.life}]:[]),...(d.population.citizens??[]).filter(c=>c.home===home).map(c=>({id:c.id,name:c.name,life:c.life})),...(d.population.families?.children??[]).filter(c=>!c.adultAt&&c.home===home).map(c=>({id:c.id,name:c.name,life:c.life}))];}
