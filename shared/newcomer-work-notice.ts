import type {IslandDevelopment,ResidentJob} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {residentName} from './resident-migration-model';
import {islandCottages} from './island-development';

const work:Partial<Record<ResidentJob,[string,string]>>={
 miller:['the Mill','The Bakery needs flour.'],baker:['the Bakery','Bread stocks need refilling.'],
 wood:['timber gathering','Your village needs timber.'],stone:['stone gathering','Your village needs stone.'],
 build:['the builders','A village project needs finishing.'],cook:['the Kitchen','Your villagers need meals.'],
 farmer:['the farm','Food crops need tending.'],innkeeper:['the Inn','Guest rooms need a host.'],
 shopkeeper:['the shop','Shelves need restocking.'],teacher:['the School','Villagers can learn useful skills.'],
 alchemist:['the Potion Shop','Potions need replenishing.'],gardener:['the garden','Useful plants need tending.'],
 smith:['the Blacksmith','Equipment needs crafting.'],tailor:['the Tailor','Clothing needs crafting.'],
 carpenter:['the Lumberyard','Furniture needs crafting.'],courier:['deliveries','Finished furniture needs delivering.']
};
/** Explain committed assignments, after the arrival banner; never suggest or execute a job from the HUD. */
export function newcomerWorkNotice(d:IslandDevelopment,now:number){
 if(!d.steward.enabled)return;
 const rows:{key:string;name:string;job:ResidentJob;at:number}[]=[];
 for(const [i,w] of d.residents.entries()){
  if(!residentPresent(d,i)||w.migration!=='arriving'||!w.migrationAt||w.job==='rest'||d.steward.locks.includes(w.id))continue;
  const finished=w.migrationAt+migrationDuration;
  const event=[...d.steward.events,...(d.steward.recruitment?.hires??[])].filter(e=>e.resident===w.id&&e.job!=='rest'&&e.at>=w.migrationAt&&e.at<=finished+900000).sort((a,b)=>a.at-b.at)[0];
  if(!event||event.job!==w.job||event.at!==w.assignedAt)continue;
  rows.push({key:w.id+':'+w.migrationAt,name:residentName(d,i,islandCottages[i].resident),job:w.job,at:Math.max(event.at,finished+8000)});
 }
 for(const c of d.population.citizens??[]){const first=c.work?.firstAssignment;if(!first||c.work?.manual||c.work?.job!==first.job||!c.work.task||first.at!==c.work.task.startedAt)continue;rows.push({key:c.id+':'+c.joinedAt,name:c.name,job:first.job,at:Math.max(first.at,c.joinedAt+68000)});}
 const row=rows.filter(r=>now>=r.at&&now<r.at+8000).sort((a,b)=>a.at-b.at||a.key.localeCompare(b.key))[0];
 if(!row||!work[row.job])return;
 const [place,reason]=work[row.job]!;
 return {id:'new-job:'+(d.worldSlot??'solo')+':'+row.key+':'+row.at,text:row.name+' joined '+place+'. '+reason};
}
