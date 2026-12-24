import {kingdomFoodPlan} from './kingdom-food-plan';
import {kingdomCashPosition} from './kingdom-finance';
import type {IslandDevelopment} from './island-development';
import {islandCottageSites,islandCottages} from './island-development';
import {islandBuildingTypes} from './island-building-types';
import {residentPresent} from './kingdom';
import {residentWitness} from './resident-accounts';
import {residentName} from './resident-migration-model';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {toolStockBatch,consumeToolStock} from './tool-stock-model';
function impact(d:IslandDevelopment,at:number){const e=d.steward.ironExpedition;if(!e?.returnedAt||!e.kits||at<e.returnedAt)return;return e.impact??={startedAt:at,legacy:Math.max(0,e.kits-(d.toolStock??[]).filter(l=>l.good==='travelTools'&&l.expedition===e.acceptedAt).reduce((n,l)=>n+l.quantity,0)),issued:[],extraWood:0,reserved:0,expeditionReserved:0};}
function site(d:IslandDevelopment,key:string){
 if(key.startsWith('cottage:')){const i=d.cottages.findIndex(c=>c.id===key.slice(8));if(i<0)return;const p=islandCottageSites(d)[i],c=d.cottages[i];if(c.cancelled)return;return {name:p.name,x:p.x,z:p.z,rotation:p.rotation??0,placed:0,wood:c.wood,stone:0,need:20,needStone:0,completed:c.wood>=20?c.builtAt:0};}
 if(key.startsWith('home:')){const h=d.population.housing?.homes.find(h=>h.id===key);return h?{name:'Cottage',...h,placed:h.placedAt,need:30,needStone:10,completed:h.wood>=30&&h.stone>=10?h.builtAt:0}:undefined;}
 const p=d.projects.find(p=>p.id===key),t=islandBuildingTypes.find(t=>t.id===key);return p&&t?{name:t.name,...p,placed:p.placedAt,need:t.wood,needStone:t.stone,completed:p.wood>=t.wood&&p.stone>=t.stone?p.builtAt:0}:undefined;
}
const stamp=(p:{x:number;z:number;rotation:number;placed:number})=>[p.x,p.z,p.rotation,p.placed].join('/');
export function bindKitBuilding(d:IslandDevelopment,key:string,at:number){const s=impact(d,at),p=site(d,key);if(!s||!p||p.completed||key.startsWith('capital-')||s.target&&(!s.target.completedAt||s.target.delivered>0))return false;s.target={key,name:p.name,stamp:stamp(p),boundAt:at,delivered:0,expeditionDelivered:0,completedAt:0};return true;}
export function availableKitTimber(d:IslandDevelopment,key:string){const s=d.steward.ironExpedition?.impact,t=s?.target,p=t&&site(d,t.key);return d.steward.enabled&&s&&t?.key===key&&!t.completedAt&&p&&stamp(p)===t.stamp?Math.min(s.reserved,Math.max(0,p.need-p.wood)):0;}
/** Called only in a successful material commit, before adding that same wood to the building. */
export function consumeKitTimber(d:IslandDevelopment,key:string,wood:number){const amount=Math.min(wood,availableKitTimber(d,key)),s=d.steward.ironExpedition?.impact;if(!amount||!s?.target)return 0;const sourced=Math.min(s.expeditionReserved,amount);s.reserved-=amount;s.expeditionReserved-=sourced;s.target.delivered+=amount;s.target.expeditionDelivered+=sourced;return amount;}
export function advanceKitImpact(h:{wood:number},d:IslandDevelopment,at:number){const s=d.steward.ironExpedition?.impact;if(!s)return false;let changed=false;const t=s.target,p=t&&site(d,t.key),valid=p&&stamp(p)===t!.stamp;if(t&&valid&&p.completed&&!t.completedAt){t.completedAt=p.completed;changed=true;}
 if(t&&(!valid||t.completedAt)){const refund=Math.min(s.reserved,4294967295-h.wood);if(refund>0){h.wood+=refund;s.reserved-=refund;s.expeditionReserved=Math.min(s.expeditionReserved,s.reserved);changed=true;}if(!valid&&!s.reserved){delete s.target;changed=true;}}return changed;}
export function equipExpeditionTools(d:IslandDevelopment,at:number){if(!d.steward.enabled)return 0;const e=d.steward.ironExpedition,s=impact(d,at);if(!e||!s||!d.steward.enabled)return 0;let count=0;
 for(const [i,w]of d.residents.entries()){
  if(s.issued.length>=Math.min(3,e.kits))break;if(!residentPresent(d,i)||!['wood','stone'].includes(w.job)||w.goods.blacksmith>0||w.migration||foreignShoppingAway(w,at))continue;
  const lot=d.toolStock?.find(l=>l.good==='travelTools'&&l.quantity>0&&l.expedition===e.acceptedAt),batch=lot??(s.legacy>0?toolStockBatch(d,'travelTools',1):undefined);
  if(!batch?.quantity||d.travelTools<=0)continue;
  const tagged=!!lot;if(lot){lot.quantity--;d.toolStock=d.toolStock!.filter(l=>l.quantity>0);}else{consumeToolStock(d,'travelTools',1);s.legacy--;}
  d.travelTools--;w.goods.blacksmith=1;if(batch.maker)w.equipmentMaker=batch.maker;else delete w.equipmentMaker;if(batch.supplier)w.equipmentOrigin={supplier:batch.supplier,at};else delete w.equipmentOrigin;
  s.issued.push({resident:w.id,person:w.citizen?.uid??residentWitness(d,i,at),name:residentName(d,i,islandCottages[i].resident),kitAt:batch.at??0,maker:batch.maker?.uid??'',equippedAt:at,expedition:tagged,credit:0,extra:0,lastAt:0,lastWood:0});count++;
 }return count;
}
export function kitIssue(d:IslandDevelopment,i:number){const w=d.residents[i],s=d.steward.ironExpedition?.impact;if(!w||w.goods.blacksmith!==1||!w.equipmentMaker)return;return s?.issued.find(v=>v.resident===w.id&&v.person===(w.citizen?.uid??w.accounts?.witness)&&v.kitAt===w.equipmentMaker?.at&&v.maker===w.equipmentMaker?.uid);}
/** Quantise only the kit's contribution to the existing yield bonus. Never grant materials. */
export function recordKitTimber(h:{wood:number},d:IslandDevelopment,i:number,at:number,yieldWood:number,rate:number,desired:number,received:number){const row=kitIssue(d,i),s=d.steward.ironExpedition?.impact;if(!row||!s||row.lastAt>=at||received<desired||received<=0)return 0;row.lastAt=at;row.lastWood=0;
 const contribution=yieldWood*(Math.max(0,rate-1)-Math.max(0,rate/1.05-1));row.credit=Math.min(1.999999,row.credit+Math.max(0,contribution));const extra=Math.min(Math.floor(row.credit+1e-8),Math.max(0,received-yieldWood));if(!extra)return 0;row.credit=Math.max(0,row.credit-extra);row.extra+=extra;row.lastWood=extra;s.extraWood+=extra;
 const p=s.target&&site(d,s.target.key),valid=!s.target||p&&stamp(p)===s.target.stamp&&!s.target.completedAt,room=s.target&&p?Math.max(0,p.need-p.wood-s.reserved):20-s.reserved;
 const held=d.steward.enabled&&valid?Math.min(extra,Math.max(0,room),h.wood):0;if(held){h.wood-=held;s.reserved+=held;if(row.expedition)s.expeditionReserved+=held;}return extra;
}
export function kitImpactView(d:IslandDevelopment){const s=d.steward.ironExpedition?.impact;if(!s)return;const t=s.target;const active=d.residents.flatMap((w,i)=>residentPresent(d,i)&&kitIssue(d,i)?[{name:residentName(d,i,islandCottages[i].resident)}]:[]);return {equipped:active.length,workers:active.map(v=>v.name+' · +5% work'),extra:s.extraWood,reserved:s.reserved,target:t?.key,progress:t?{delivered:t.delivered,completed:!!t.completedAt,name:t.name}:undefined,result:t?.completedAt&&t.delivered>0?(t.expeditionDelivered>0?'Your iron expedition':'Gathering kits')+' helped build '+t.name+' · '+t.delivered+' extra timber used.':undefined};}

/** The owner's next placed building is a bounded project; needs and job locks stay authoritative. */
export function kitProjectTask(h:{wood:number},d:IslandDevelopment){const s=d.steward.ironExpedition?.impact,t=s?.target,p=t&&site(d,t.key);if(!d.steward.enabled||!s||!t||t.completedAt||!p||p.completed||stamp(p)!==t.stamp||d.meals+d.bread*2<Math.max(2,kingdomFoodPlan(d).meals)||kingdomCashPosition(d).low)return;const job=h.wood+s.reserved<p.need-p.wood?'wood' as const:d.stone<p.needStone-p.stone?'stone' as const:'build' as const;return {job,priority:95,reason:(job==='build'?'Build ':job==='wood'?'Gather timber for ':'Quarry stone for ')+t.name+' · Your kit-supported building project.'};}
export function kitProjectHandoff(h:{wood:number},d:IslandDevelopment,from:string,to:string,store?:string){return kitProjectTask(h,d)?.job===to&&(['wood','stone','build','hunter'].includes(from)||from==='shopkeeper'&&!['kitchen','bakery'].includes(store??''));}
