import type {IslandDevelopment} from './island-development';
import {islandCottageSites,cottageBuilt} from './island-development';
import {projectComplete,islandBuildingTypes} from './island-planning';
import {directionFromCards,directionBuildings} from './kingdom-direction';
import {stewardBuildSuggestion} from './steward-build-suggestion';
import {citizenHouseComplete} from './citizen-housing-model';
import type {ToolGrowth} from './tool-growth-model';
const max=4294967295;
function site(d:IslandDevelopment,key:string){
 if(key.startsWith('cottage:')){const i=d.cottages.findIndex(c=>c.id===key.slice(8));if(i<0||d.cottages[i].cancelled)return;const c=d.cottages[i],p=islandCottageSites(d)[i];return {name:p.name,stamp:JSON.stringify([p.x,p.z,p.rotation??0]),wood:c.wood,stone:0,completedAt:cottageBuilt(c)?c.builtAt:0};}
 if(key.startsWith('home:')){const p=d.population.housing?.homes.find(h=>h.id===key);if(!p)return;return {name:'Neighbourhood Cottage',stamp:JSON.stringify([p.x,p.z,p.rotation,p.placedAt]),wood:p.wood,stone:p.stone,completedAt:citizenHouseComplete(p)?p.builtAt:0};}
 const p=d.projects.find(p=>p.id===key);if(!p)return;return {name:islandBuildingTypes.find(t=>t.id===key)?.name??key,stamp:JSON.stringify([p.x,p.z,p.rotation,p.placedAt]),wood:p.wood,stone:p.stone,completedAt:projectComplete(p)?p.builtAt:0};
}
/** Unknown spending consumes attributable stock first: never claim sold/crafted materials for a building. */
export function syncToolStock(h:{wood:number},d:IslandDevelopment){const s=d.toolGrowth;if(!s)return;for(const k of ['wood','stone'] as const){const current=k==='wood'?h.wood:d.stone,mark=k==='wood'?'woodMark':'stoneMark',stock=k==='wood'?'woodStock':'stoneStock';s[stock]=Math.min(current,Math.max(0,s[stock]-Math.max(0,s[mark]-current)));s[mark]=current;}}
function state(h:{wood:number},d:IslandDevelopment,at:number){return d.toolGrowth??={since:at,wood:0,stone:0,woodStock:0,stoneStock:0,woodMark:h.wood,stoneMark:d.stone,baseline:{}};}
/** Compare the actual harvest with the same richness, mastery and work rate without its tool kit. */
export function recordToolHarvest(h:{wood:number},d:IslandDevelopment,i:number,at:number,kind:'wood'|'stone',received:number,withoutTools:number,rate=1,initialCredit=0,room=max){
 const w=d.residents[i];if(!w?.tools||received<=0)return 0;const s=state(h,d,at),key=w.id+':'+kind,person=w.citizen?.uid??w.id,old=s.baseline[key];if(old&&at<=old.at)return 0;
 const before={wood:h.wood-(kind==='wood'?received:0)},stone=d.stone;if(kind==='stone')d.stone=Math.max(0,d.stone-received);syncToolStock(before,d);d.stone=stone;
 const credit=(old?.person===person&&old.tier===w.tools?old.credit:initialCredit)+withoutTools*Math.max(0,rate-1),whole=Math.floor(credit+1e-8),extra=Math.max(0,received-Math.min(room,withoutTools+whole));
 s.baseline[key]={person,tier:w.tools,at,credit:Math.max(0,credit-whole)};const stock=kind==='wood'?'woodStock':'stoneStock',mark=kind==='wood'?'woodMark':'stoneMark';s[kind]=Math.min(max,s[kind]+extra);s[stock]=Math.min(max,s[stock]+extra);s[mark]=kind==='wood'?h.wood:d.stone;advanceToolGrowth(h,d,at);return extra;
}
/** Bind only a card-matching placed building. The owner still chooses every building site. */
export function advanceToolGrowth(h:{wood:number},d:IslandDevelopment,at:number){
 const s=d.toolGrowth;if(!s)return false;syncToolStock(h,d);const direction=directionFromCards(d.steward.cards),t=s.target,p=t&&site(d,t.key);let changed=false;
 if(t&&p&&p.stamp===t.stamp&&p.completedAt&&!t.completedAt){t.completedAt=p.completedAt;changed=true;}
 if(!d.steward.enabled||!direction)return changed;
 if(t&&p&&p.stamp===t.stamp&&!t.completedAt&&t.direction===direction)return changed;
 const project=d.steward.directionProject,suggestion=stewardBuildSuggestion(h,d,at),allowed=(key:string)=>directionBuildings(direction,d.resources).includes(key)||direction==='village'&&(key.startsWith('cottage:')||key.startsWith('home:'));
 const key=project&&allowed(project.target)&&site(d,project.target)&&!site(d,project.target)!.completedAt?project.target:suggestion&&allowed(suggestion.id)?suggestion.id:undefined,next=key&&site(d,key);
 if(!key||!next||next.completedAt||t?.key===key&&t.stamp===next.stamp)return changed;
 s.target={key,stamp:next.stamp,name:next.name,direction,startedAt:at,wood:0,stone:0,seenWood:next.wood,seenStone:next.stone,completedAt:0};return true;
}
export function toolBuildSnapshot(h:{wood:number},d:IslandDevelopment,key:string){syncToolStock(h,d);const p=site(d,key);return p?{wood:h.wood,stone:d.stone,deliveredWood:p.wood,deliveredStone:p.stone,stamp:p.stamp}:undefined;}
/** Credit only committed materials, excluding old kit reserves or unobserved household deliveries. */
export function recordToolBuild(h:{wood:number},d:IslandDevelopment,key:string,before:ReturnType<typeof toolBuildSnapshot>,at:number){
 const s=d.toolGrowth,p=site(d,key);if(!s||!before||!p||p.stamp!==before.stamp){syncToolStock(h,d);return;}
 const t=s.target,eligible=d.steward.enabled&&t?.key===key&&t.stamp===p.stamp&&t.direction===directionFromCards(d.steward.cards)&&!t.completedAt&&at>=t.startedAt;
 for(const k of ['wood','stone'] as const){const stock=k==='wood'?'woodStock':'stoneStock',mark=k==='wood'?'woodMark':'stoneMark',seen=k==='wood'?'seenWood':'seenStone',delivered=k==='wood'?before.deliveredWood:before.deliveredStone,current=k==='wood'?h.wood:d.stone,spent=Math.max(0,before[k]-current),used=Math.min(s[stock],spent),placed=Math.max(0,p[k]-Math.max(delivered,eligible?t![seen]:delivered));s[stock]-=used;s[mark]=current;if(eligible){t![k]+=Math.min(used,placed);t![seen]=p[k];}}
 if(eligible&&p.completedAt)t!.completedAt=p.completedAt;
}
export function toolGrowthView(d:IslandDevelopment){const s=d.toolGrowth;if(!s)return;const t=s.target,p=t&&site(d,t.key),valid=t&&p&&p.stamp===t.stamp,matching=valid&&t.direction===directionFromCards(d.steward.cards);return {wood:s.wood,stone:s.stone,target:matching?t:undefined,text:matching&&(t.wood||t.stone)?'Tools supplied '+[t.wood?t.wood+' extra timber':'',t.stone?t.stone+' extra stone':''].filter(Boolean).join(' + ')+' '+(t.completedAt?'to finish ':'toward ')+t.name+'.':'Tools have produced '+s.wood+' extra timber and '+s.stone+' extra stone.'};}
