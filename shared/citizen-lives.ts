import type {IslandDevelopment} from './island-development';
import {islandCottages,cottageBuilt} from './island-development';
import {residentTalent} from './resident-profiles';
import {newAdultLife} from './citizen-life-model';
/** Server-side initialization only: no resources, skills, relationships or invented past events. */
export function ensureResidentLife(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(!w?.present||!cottageBuilt(d.cottages[i]))return false;
 if(w.citizen?.life)return false;
 const country=d.kingdom.publicId??'slot:'+(d.worldSlot??'home');
 w.citizen??={uid:w.accounts?.witness??('kingdom:'+(d.kingdom.publicId??d.worldSlot??'home')+'/'+w.id+'/'+(w.migrationAt||d.cottages[i].builtAt)),name:islandCottages[i].resident,talent:residentTalent(d,i),settledAt:w.migrationAt||d.cottages[i].builtAt,origin:String(country)};
 w.citizen.life=newAdultLife(w.citizen.uid,at);return true;
}
export function ensureCitizenLives(d:IslandDevelopment,at:number){let changed=false;for(let i=0;i<d.residents.length;i++)changed=ensureResidentLife(d,i,at)||changed;for(const c of [...(d.population.citizens??[]),...(d.population.departedCitizens??[])])if(!c.life){c.life=newAdultLife(c.id,at);changed=true;}return changed;}
/** Everyone listed here shares an address, not necessarily a family. */
export function citizenHomeMembers(d:IslandDevelopment,home:string){const i=d.residents.findIndex(w=>w.id===home),w=d.residents[i];return [...(w?.present&&cottageBuilt(d.cottages[i])?[{id:w.citizen?.uid??w.id,name:w.citizen?.name??islandCottages[i].resident,life:w.citizen?.life}]:[]),...(d.population.citizens??[]).filter(c=>c.home===home).map(c=>({id:c.id,name:c.name,life:c.life}))];}
