import {citizenHomeSites,citizenHomeBuilt} from './citizen-housing';
import {cottageBuilt,islandCottageSites,islandCottageDoor,islandHall,type IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {projectComplete,islandProjectBox,islandProjectEntrance} from './island-planning';
import {personalIslandWalkable,islandTrees,islandHouse} from './personal-island';
import {waterContains} from './island-resources';
import type {VisitorStore} from './capital-visitors';

export function exteriorPoint(site:{x:number;z:number;rotation:number},x:number,z:number){const a=site.rotation*Math.PI/2;return {x:site.x+x*Math.cos(a)-z*Math.sin(a),z:site.z+x*Math.sin(a)+z*Math.cos(a)};}
/** Small cosmetic props must leave roads, entrances, water and neighbouring plots readable. */
export function exteriorRoom(d:IslandDevelopment,site:{id:string;x:number;z:number;rotation:number},x:number,z:number,radius=.7){const p=exteriorPoint(site,x,z),homes=islandCottageSites(d),others=[islandHall,islandHouse,...citizenHomeSites(d).filter(c=>c.id!==site.id&&(c.id.startsWith('home:')||citizenHomeBuilt(d,c.id))),...d.projects.filter(v=>v.id!==site.id).map(islandProjectBox)];
 if([-radius,radius].some(dx=>[-radius,radius].some(dz=>!personalIslandWalkable(p.x+dx,p.z+dz,d.resources??null)))||waterContains(d.resources,p.x,p.z,radius))return false;
 if(d.paths.some(t=>Math.abs(t.x-p.x)<1+radius&&Math.abs(t.z-p.z)<1+radius)||others.some(b=>Math.abs(b.x-p.x)<b.w/2+radius&&Math.abs(b.z-p.z)<b.d/2+radius))return false;
 if(homes.filter((_,i)=>cottageBuilt(d.cottages[i])).some(c=>{const door=islandCottageDoor(c);return Math.hypot(door.x-p.x,door.z-p.z)<2+radius;})||d.projects.filter(projectComplete).some(c=>{const door=islandProjectEntrance(c);return Math.hypot(door.x-p.x,door.z-p.z)<2+radius;}))return false;
 if(d.shields.pillars.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<1.4+radius)||d.decor.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<1.1+radius)||islandTrees.some((t,i)=>!d.trees[i]?.regrowAt&&Math.hypot(t.x-p.x,t.z-p.z)<1.8+radius))return false;return true;
}
export function cottageAppearance(d:IslandDevelopment,i:number|string,now:number){if(typeof i==='string')return householdAppearance(d,i,now);const w=d.residents[i],c=islandCottageSites(d)[i];if(!w||!c||!cottageBuilt(d.cottages[i]))return;
 const occupied=residentPresent(d,i),start=w.migrationAt||d.kingdom.startedAt||d.cottages[i].builtAt,settled=occupied&&now>=start&&(w.migration!=='arriving'||now>=w.migrationAt+migrationDuration),age=settled?now-start:0;
 const poor=settled&&w.unhappySince>0&&now>=w.unhappySince+900000&&(w.happiness<40||w.hunger<=20||w.missedPaydays>=3&&w.arrears>0),vacated=!occupied&&d.kingdom.events.some(e=>e.id===c.id&&e.kind==='departure'&&e.at<=now);
 const established=settled&&age>=300000,flourishing=established&&age>=900000&&w.happiness>=65&&!poor;
 return {id:c.id,site:c,offsets:{side:4.7,back:-4.7},settled,established,flourishing,neglected:poor||vacated,garden:established&&exteriorRoom(d,c,4.7,-1.5,.55),laundry:established&&exteriorRoom(d,c,-1.8,-4.7,1),personal:flourishing&&exteriorRoom(d,c,4.7,1.7,.55),wear:(poor||vacated)&&exteriorRoom(d,c,4.7,-1.5,.55),cloth:established&&!poor&&w.happiness>=50,state:!occupied?'vacant':!settled?'arriving':poor?'neglected':flourishing?'flourishing':established?'settled':'new'};
}
/** Appearance follows committed shop receipts, never listed prices, wealth or idle time alone. */
export function shopAppearance(d:IslandDevelopment,store:VisitorStore,now:number){const site=d.projects.find(p=>p.id===store&&projectComplete(p));if(!site)return;
 const receipts=d.visitors.receipts.filter(r=>r.store===store&&r.at<=now&&r.at>=now-1800000),paid=receipts.filter(r=>r.outcome==='bought'&&r.gold>0),windows=new Set(paid.map(r=>Math.floor(r.at/300000))).size;
 const failures=new Set(receipts.filter(r=>['empty','closed','unreachable','expensive'].includes(r.outcome)).map(r=>Math.floor(r.at/300000))).size;
 const stock=d.visitors.shelves[store].stock,successful=paid.length>0,thriving=windows>=3&&stock>0,neglected=!stock&&failures>=3&&!paid.length;
 const traffic=d.visitors.active.filter(v=>v.store===store&&v.arrivalAt<=now&&now<v.endAt&&['pending','bought'].includes(v.outcome)).length;
 return {id:store,site,stock,successful,thriving,neglected,traffic,windows,dressing:exteriorRoom(d,site,-3.7,4.85,.85),state:neglected?'neglected':thriving?'thriving':stock>0?'stocked':'quiet'};
}

/** Household homes use real occupants, move-in times and purchased furnishings. */
export function householdAppearance(d:IslandDevelopment,id:string,now:number){
 const site=citizenHomeSites(d).find(h=>h.id===id),house=d.population.housing?.homes.find(h=>h.id===id);
 if(!site||!house||!citizenHomeBuilt(d,id)||house.builtAt>now)return;
 const people=(d.population.citizens??[]).filter(c=>c.home===id&&c.joinedAt<=now),settled=people.length>0,start=Math.max(house.builtAt,Math.min(...people.map(c=>c.joinedAt))),age=settled?now-start:0;
 const offsets={side:(site.rotation%2?site.d:site.w)/2+.8,back:-((site.rotation%2?site.w:site.d)/2+1.1)};
 const established=settled&&age>=300000,neglected=settled&&d.population.happiness<35;
 const purchased=people.some(c=>c.furnishing?.personal&&c.furnishing.personal.placedAt<=now),flourishing=established&&age>=900000&&d.population.happiness>=65&&!neglected;
 return {id,site,offsets,settled,established,flourishing,neglected,garden:established&&!neglected&&exteriorRoom(d,site,offsets.side,-1.5,.55),laundry:established&&exteriorRoom(d,site,-1.8,offsets.back,1),personal:flourishing&&purchased&&exteriorRoom(d,site,offsets.side,1.7,.55),wear:neglected&&exteriorRoom(d,site,offsets.side,-1.5,.55),cloth:established&&!neglected,state:!settled?'vacant':neglected?'neglected':flourishing?'flourishing':established?'settled':'new'};
}
/** Existing route tiles at a shop with sustained, paid custom are eligible for paving. */
export function busyShopRoute(d:IslandDevelopment,store:VisitorStore,now:number,includePaved=false){
 const state=shopAppearance(d,store,now);if(!state?.thriving)return [];
 const door=islandProjectEntrance(state.site),paved=new Set(d.steward.publicWorks?.paved?.map(p=>p.x+','+p.z));
 return d.paths.filter(p=>(includePaved||!paved.has(p.x+','+p.z))&&Math.hypot(p.x-door.x,p.z-door.z)<=10).sort((a,b)=>Math.hypot(a.x-door.x,a.z-door.z)-Math.hypot(b.x-door.x,b.z-door.z)||a.x-b.x||a.z-b.z).slice(0,12);
}
