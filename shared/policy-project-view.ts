import type {IslandDevelopment} from './island-development';
import {activePhilosophyProject} from './philosophy-development';
import {islandBuildingTypes,hasIslandBuilding,projectComplete} from './island-planning';
import {kingdomFocusCards} from './kingdom-focus-model';
import {residentPresent} from './kingdom';
import {residentName} from './resident-migration-model';
import {islandCottages} from './island-development';
import {residentWorkMatch} from './resident-work-match';
import {builderSite} from './resident-building';

const roles:Record<string,string>={school:'teacher',inn:'innkeeper','guard-post':'guard',lumberyard:'wood',stoneworks:'stone',tailor:'shopkeeper',potions:'alchemist',blacksmith:'smith','herb-garden':'gardener',farmhouse:'farmer',granary:'farmer',tavern:'shopkeeper','adventurers-guild':'adventurer',warehouse:'build','trading-house':'shopkeeper'};
export function policyProjectView(h:{wood:number},d:IslandDevelopment,at:number){
 const state=d.steward.philosophyDevelopment,p=activePhilosophyProject(d)??state?.proposal??state?.plans.slice().reverse().find(p=>!!p.outcomeAt);
 if(!p)return;
 const type=islandBuildingTypes.find(t=>t.id===p.id)!,building=d.projects.find(b=>b.id===p.id),built=!!building&&projectComplete(building),role=roles[p.id]??'build';
 const workers=d.residents.flatMap((w,i)=>residentPresent(d,i)&&(w.job===role&&(role!=='shopkeeper'||w.shopStore===p.id)||!built&&w.job==='build'&&builderSite(d,i,h.wood)?.key===p.id)?[residentName(d,i,islandCottages[i].resident)]:[]);
 const candidates=d.residents.map((w,i)=>({w,i})).filter(({w,i})=>residentPresent(d,i)&&!d.steward.locks.includes(w.id)&&!['guard','cook','farmer','miller','baker'].includes(w.job)&&!w.settlement&&!w.incoming).sort((a,b)=>residentWorkMatch(d,b.i,role as any)-residentWorkMatch(d,a.i,role as any));
 const candidate=candidates[0],planned=role==='adventurer'?'Household adventurers':candidate?residentName(d,candidate.i,islandCottages[candidate.i].resident):'An available resident';
 const prerequisite=p.id==='guard-post'&&!hasIslandBuilding(d,'blacksmith')?'blacksmith':undefined;
 const shortage=[Math.max(0,type.wood-(building?.wood??0)-h.wood),Math.max(0,type.stone-(building?.stone??0)-d.stone)];
 const goal=p.id==='school'?'Teach the first pupil':p.id==='inn'?'Welcome the first paying guest':p.id==='guard-post'?'Equip the first guard':'Finish this building';
 const reason=p.id==='school'?'Help neighbours improve their working skills.':p.id==='inn'?'Give visiting shoppers a place to stay.':p.id==='guard-post'?'Protect your neighbours when raiders arrive.':type.benefit.split(' · ').at(-1)!;
 let stage=!building?'Choose a location':!built?'Building':p.outcomeAt?'Result saved':'Getting started',detail=!building?'You choose the site. The Steward organises the work.':!built?shortage.some(Boolean)?'Gathering '+shortage[0]+' timber · '+shortage[1]+' stone':'Supplies ready · Builders are on the way':prerequisite?'Needs a Blacksmith to make guard equipment.':goal;
 if(built&&p.id==='guard-post'&&!prerequisite&&!p.outcomeAt)detail=d.survey.iron<3?'Preparing '+d.survey.iron+'/3 iron for the first guard kit.':'Finding an idle adult · Food workers stay at work.';if(built&&p.id==='school'&&!p.outcomeAt)detail=workers.length?'Teacher ready · Waiting for free pupils and a completed lesson.':'The Steward is finding an available teacher.';if(built&&p.id==='inn'&&!p.outcomeAt)detail=d.inn?.rooms.some(r=>r.ready)?'Room ready · Waiting for a paying traveller.':'Preparing a room and supper for the first guest.';if(!d.steward.enabled&&!p.outcomeAt){stage='Steward paused';detail='Turn on Steward help to organise jobs.';}
 if(p.outcomeAt)detail=p.id==='school'?(p.amount??0)+' pupils taught new skills':p.id==='inn'?(p.amount??0)+' paid stays · '+(p.gold??0)+' gold earned':p.id==='guard-post'?(p.amount??0)+' guards equipped and ready':type.name+' completed by the kingdom';
 const progress=p.outcomeAt?1:!building?0:!built?.8*(building.wood+building.stone)/(type.wood+type.stone):.8;
 return {id:p.id,name:type.name,card:kingdomFocusCards.find(c=>c.id===p.card)!.name,reason,role,planned,workers,wood:type.wood,stone:type.stone,shortage,stage,detail,goal,progress,complete:!!p.outcomeAt,place:!building,prerequisite,prerequisitePlaced:!!prerequisite&&d.projects.some(p=>p.id===prerequisite),action:prerequisite??p.id};
}
