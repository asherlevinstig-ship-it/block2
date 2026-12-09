import {citizenAwakeningView} from './citizen-awakening';
import {travelShoppingStatus} from './resident-travel-shopping-view';
import {citizenHomeSites,citizenHomeBuilt} from './citizen-housing';
import {islandCottages,islandCottageSites,cottageBuilt,type IslandDevelopment,type ResidentJob} from './island-development';
import {residentHomeId} from './citizen-residence';
import {citizenAge,type CitizenLife} from './citizen-life-model';
import {seededNpcPersonality,type NpcPersonality} from './npc-decisions';
import {residentPersonality} from './resident-personality';
import {activeFamilyChildren} from './citizen-families-model';
export type RegisteredCitizen={className:string;awakened:boolean;id:string;name:string;home:string;address:string;housed:boolean;age?:number;life?:CitizenLife;traits:NpcPersonality;role:'worker'|'citizen'|'child';job?:ResidentJob;workSlot?:string;status:string};
/** Unified read-only directory: identity, living address and employment are separate fields.
 * Existing specialist work records remain an adapter; households do not depend on those jobs. */
export function kingdomCitizenRegister(d:IslandDevelopment,at:number):RegisteredCitizen[]{const homes=new Map<string,string>(citizenHomeSites(d).filter(h=>citizenHomeBuilt(d,h.id)).map(h=>[h.id,h.name])),seen=new Set<string>(),out:RegisteredCitizen[]=[];
 const add=(c:Omit<RegisteredCitizen,'address'|'housed'|'age'|'className'|'awakened'>)=>{if(seen.has(c.id))return;seen.add(c.id);const address=homes.get(c.home),housed=!!address,magic=citizenAwakeningView(c.life,at);out.push({...c,className:magic.label,awakened:magic.awakened,address:address??'Needs housing',housed,...(c.life?{age:citizenAge(c.life,at)}:{}),status:housed?c.status:'Needs housing'});};
 for(const [i,w]of d.residents.entries())if(w.present&&(cottageBuilt(d.cottages[i])||w.citizen)){const life=w.citizen?.life;add({id:w.citizen?.uid??'pending:'+w.id,name:w.citizen?.name??islandCottages[i].resident,home:residentHomeId(d,i),life,traits:residentPersonality(d,i),role:'worker',job:w.job,workSlot:w.id,status:w.migration==='arriving'?'Arriving':w.job==='rest'?'Available for work':w.job});}
 for(const c of d.population.citizens??[])add({id:c.id,name:c.name,home:c.home,life:c.life,traits:c.personalityProfile??seededNpcPersonality(c.id),role:'citizen',...(c.work?{job:c.work.job}:{}),status:c.life?.adventurer?.duty?'Adventurers Guild · '+(c.life.adventurer.duty==='guild-member'?'Ready or recovering':c.life.adventurer.duty.startsWith('training:')?'Training':'Expedition'):c.mobility?.move?(c.mobility.move.returning?'Returning home':c.mobility.move.phase==='notice'?'Considering a move to ':'Moving to ')+c.mobility.move.destinationName:c.mobility?.shopping&&!c.mobility.shopping.returnedAt?travelShoppingStatus(c.mobility.shopping,at):c.work?.status??'Household citizen'});
 for(const c of activeFamilyChildren(d))add({id:c.id,name:c.name,home:c.home,life:c.life,traits:c.personality,role:'child',status:'Dependent child'});
 return out;
}
export function citizenRegisterPage(d:IslandDevelopment,at:number,query='',page=0,size=20){const all=kingdomCitizenRegister(d,at),q=query.trim().toLocaleLowerCase().slice(0,80),matches=all.filter(c=>!q||(['ordinary','ordinary citizen','no abilities'].includes(q)?!c.awakened:[c.name,c.address,c.status,c.role,c.awakened?c.className:''].some(v=>v.toLocaleLowerCase().includes(q)))).sort((a,b)=>a.name.localeCompare(b.name)||a.id.localeCompare(b.id)),length=Math.max(1,Math.min(50,Math.floor(size)||20)),pages=Math.max(1,Math.ceil(matches.length/length)),current=Math.max(0,Math.min(pages-1,Math.floor(page)||0));return {total:all.length,awakened:all.filter(c=>c.awakened).length,workers:all.filter(c=>c.role==='worker'||c.role==='citizen'&&c.job&&c.job!=='rest').length,children:all.filter(c=>c.role==='child').length,unhoused:all.filter(c=>!c.housed).length,matches:matches.length,page:current,pages,rows:matches.slice(current*length,(current+1)*length)};}
