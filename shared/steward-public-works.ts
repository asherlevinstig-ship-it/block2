import {stewardLandReserved} from './steward-siting-model';
import {kingdomStreetDestinations,streetPolicyBias,streetCharacter} from './kingdom-streets';
import {kingdomCashPosition} from './kingdom-finance';
import {citizenHouseComplete} from './citizen-housing-model';
import {specialityDistrictCandidate,districtAnchor,districtCost} from './speciality-district';
import {craftInfo} from './kingdom-craft-specialities-model';
import {busyShopRoute} from './kingdom-appearance';
import {visitorGoods} from './capital-visitors';
import {observeLeisureDemand,sustainedLeisureDemand} from './leisure-demand';
import {hallBuilt,islandHall,islandCottageSites,islandCottageDoor,cottageBuilt,type IslandDevelopment} from './island-development';
import {kingdomDecor,decorPlacementReason} from './kingdom-decor';
import {constructionRoadRoute,roadSite} from './construction-roads';
import {pathTileReason,islandPathLimit,islandRoadKeys} from './island-paths';
import {projectComplete,islandProjectEntrance} from './island-planning';
import {publicResidentWage} from './resident-wages-model';
import {kingdomPopulation} from './kingdom-population';
import {residentPresent} from './kingdom';
import {kingdomFocusCards} from './kingdom-focus-model';
import {citizenHomeSites} from './citizen-housing';
import type {CivicKind,CivicTask} from './steward-public-works-model';

export const civicInterval=300000;
const name:Record<CivicKind,string>={path:'Village path','village-square':'Village square',bench:'Public bench',garden:'Flower garden',lantern:'Street lantern',statue:'Speciality display'};
const key=(p:{x:number;z:number})=>p.x+','+p.z;
/** Stronger clearance than manual placement: never put automatic furniture across roads or cottage doors. */
export function civicPlacementReason(d:IslandDevelopment,kind:Exclude<CivicKind,'path'>,x:number,z:number,rotation=0,roads?:{x:number;z:number}[]){
 if(stewardLandReserved(d,{x,z,w:kind==='village-square'?9:4,d:kind==='village-square'?9:4}))return 'Keep-clear area';
 const reason=decorPlacementReason(d,kind,x,z,rotation);if(reason)return reason;const radius=kingdomDecor.find(t=>t.id===kind)!.radius;
 if(citizenHomeSites(d).some(h=>Math.abs(x-h.x)<h.w/2+radius+.7&&Math.abs(z-h.z)<h.d/2+radius+.7))return 'Keep household homes clear.';
 if(citizenHomeSites(d).map(islandCottageDoor).some(p=>Math.hypot(x-p.x,z-p.z)<radius+2.8))return 'Keep cottage doors clear.';
 if((roads??[...islandRoadKeys(d)].map(k=>{const [x,z]=k.split(',').map(Number);return {x,z};})).some(p=>Math.hypot(p.x-x,p.z-z)<radius+1.5))return 'Keep roads clear.';
 return '';
}
function healthy(d:IslandDevelopment){const pop=kingdomPopulation(d);return d.meals+d.bread*2>=Math.max(2,pop.foodPerBreak*2)&&!d.residents.some((w,i)=>residentPresent(d,i)&&(w.hunger<35||w.rest<20||w.arrears>0));}
function spendingRoom(d:IslandDevelopment){const households=kingdomCashPosition(d).payroll-d.residents.reduce((n,w,i)=>n+(residentPresent(d,i)?publicResidentWage(d,w):0),0);const wages=households*2+d.residents.reduce((n,w)=>n+publicResidentWage(d,w)*2+w.arrears+Math.ceil(w.wageAccrued),0);return Math.max(0,d.economy.treasury-d.steward.reserve-wages-20);}
function event(d:IslandDevelopment,at:number,text:string){const state=d.steward.publicWorks!;state.events.push({at,text});state.events=state.events.slice(-5);}
function eligible(d:IslandDevelopment){return d.steward.enabled&&!!d.steward.initializedAt&&hallBuilt(d)&&(d.residents.some((_,i)=>residentPresent(d,i))||!!d.population.citizens?.length);}
/** Build a modest optional-work buffer only after essentials are safe. Never reserve wages or force jobs. */
export function publicWorksSupplyGoal(d:IslandDevelopment){
 if(!eligible(d)||!healthy(d)||d.population.unhappyTicks>0||spendingRoom(d)<15||d.decor.length>=70||d.steward.publicWorks?.task||d.projects.some(p=>!projectComplete(p))||d.cottages.some(c=>c.wood>0&&!cottageBuilt(c))||d.population.housing?.homes.some(h=>!citizenHouseComplete(h)))return;
 return {wood:30,stone:18};
}
export function publicWorksSite(d:IslandDevelopment){const t=d.steward.publicWorks?.task;return t?{key:'public-works',id:'public-works',name:t.district?craftInfo[t.district].name+' district display':t.pave?'Stone walkway':name[t.kind],x:t.x,z:t.z,w:0,d:0,entrance:{x:t.x+(t.kind==='village-square'?2.6:0),z:t.z},needWood:0,needStone:0,wood:0,stone:0}:undefined;}
/** Reserve a single affordable project. No menus or approval records are involved. */
export function planStewardPublicWorks(h:{wood:number},d:IslandDevelopment,at:number){
 if(!eligible(d))return false;const s=d.steward.publicWorks??={nextAt:0,done:[],events:[]};observeLeisureDemand(d,at);const demand=sustainedLeisureDemand(d,at);if(s.task||at<s.nextAt)return false;s.nextAt=at+civicInterval;
 if(!healthy(d)||d.population.unhappyTicks>0||spendingRoom(d)<4||d.decor.length>=70)return false;
 // Committed construction and household materials take precedence over cosmetic expansion.
 if(d.projects.some(p=>!projectComplete(p))||d.cottages.some(c=>c.wood>0&&!cottageBuilt(c))||d.population.housing?.homes.some(h=>!citizenHouseComplete(h)))return false;
 const saved=(k:string)=>s.done.includes(k),roads=d.constructionRoads?.enabled!==false;
 let task:Omit<CivicTask,'work'|'queuedAt'>|undefined;
 const districtCash=kingdomCashPosition(d);if(!d.population.housing?.homes.some(h=>!citizenHouseComplete(h))&&districtCash.available>=districtCash.payroll*2+districtCost.gold+20&&h.wood>=24+districtCost.wood&&d.stone>=12+districtCost.stone&&spendingRoom(d)>=districtCost.gold)task=specialityDistrictCandidate(d,at,(x,z,rotation)=>!civicPlacementReason(d,'statue',x,z,rotation)&&!d.paths.some(p=>Math.hypot(x-p.x,z-p.z)<3.2));
 const destinations=kingdomStreetDestinations(d);
 if(!task&&roads)for(const p of destinations){const site=roadSite(d,p.id)!,id='road:'+p.id+':'+site.signature;if(saved(id))continue;const tiles=constructionRoadRoute(d,p.id);if(tiles?.length&&d.paths.length+tiles.length<=islandPathLimit){task={key:id,kind:'path',x:tiles[0].x,z:tiles[0].z,rotation:0,tiles,gold:4,wood:0,stone:0,reason:'Connect '+p.name+' to the village.'};break;}}
 const bias=(action:string)=>streetPolicyBias(d,action);

 if(!task&&roads&&(bias('shopkeeper')>=Math.max(bias('community'),bias('garden'))||d.decor.length>=3))for(const store of visitorGoods){
  const tiles=busyShopRoute(d,store.id,at).filter(p=>!stewardLandReserved(d,{...p,w:2,d:2})&&!pathTileReason(d,p)&&!d.decor.some(v=>Math.hypot(v.x-p.x,v.z-p.z)<2.6));
  const site=roadSite(d,store.id),id='pave:'+store.id+':'+site?.signature;
  if(!site||tiles.length<2||saved(id)||(s.paved?.length??0)+tiles.length>128||d.stone<12+tiles.length||spendingRoom(d)<4)continue;
  task={key:id,kind:'path',pave:true,x:tiles[0].x,z:tiles[0].z,rotation:0,tiles,gold:4,wood:0,stone:tiles.length,reason:'Paid customers keep this route busy. Lay a stone walkway.'};break;
 }
 if(!task&&streetCharacter(d)==='market'&&d.decor.filter(p=>p.kind==='lantern').length<6){
  const cost=kingdomDecor.find(t=>t.id==='lantern')!;
  if(h.wood>=24+cost.wood&&d.stone>=12+cost.stone&&spendingRoom(d)>=cost.gold)for(const store of visitorGoods){
   const route=busyShopRoute(d,store.id,at,true);if(!route.length)continue;
   const anchor=destinations.find(p=>p.id===store.id);if(!anchor)continue;
   const id='street-light:'+store.id+':'+roadSite(d,store.id)!.signature;if(saved(id))continue;
   let point:{x:number;z:number}|undefined;
   for(const tile of route)for(const [dx,dz]of [[3,0],[-3,0],[0,3],[0,-3]]){const p={x:tile.x+dx,z:tile.z+dz};if(!point&&!civicPlacementReason(d,'lantern',p.x,p.z)&&!d.decor.some(v=>v.kind==='lantern'&&Math.hypot(v.x-p.x,v.z-p.z)<8))point=p;}
   if(point){task={key:id,kind:'lantern',...point,rotation:0,tiles:[],gold:cost.gold,wood:cost.wood,stone:cost.stone,reason:'Light the busy route to '+anchor.name+'.'};break;}
  }
 }
 if(!task){const counts=(kind:string)=>d.decor.filter(v=>v.kind===kind).length,options:Exclude<CivicKind,'path'>[]=['village-square','bench','garden','lantern'];options.sort((a,b)=>{const score=(k:string)=>(k==='village-square'?(counts('village-square')||counts('residents-square')?-100:30):k==='bench'?20:k==='garden'?15:10)+1.5*(k==='garden'?bias('garden'):k==='lantern'?bias('shopkeeper'):bias('community'))-counts(k)*20+(k==='bench'&&(demand.quiet||demand.company)?75:k==='garden'&&demand.quiet?15:0);return score(b)-score(a);});
  const roadPoints=[...islandRoadKeys(d)].map(k=>{const [x,z]=k.split(',').map(Number);return {x,z};});const anchors=[...(demand.quiet?d.decor.filter(p=>p.kind==='garden').map(p=>({...p})):[]),...destinations,{id:'hall',...islandHall}];
  outer:for(const kind of options){const max=kind==='village-square'?1:kind==='bench'&&(demand.quiet||demand.company)?6:kind==='bench'?3:kind==='garden'?3:4;if(counts(kind)>=max||kind==='village-square'&&counts('residents-square'))continue;for(const anchor of anchors){const id=kind+':'+anchor.id;if(saved(id))continue;const cost=kingdomDecor.find(t=>t.id===kind)!;if(h.wood<24+cost.wood||d.stone<12+cost.stone||spendingRoom(d)<cost.gold)continue;
   for(const r of [7,10,13])for(let n=0;n<12;n++){const a=n*Math.PI/6,x=Math.round(anchor.x+Math.cos(a)*r),z=Math.round(anchor.z+Math.sin(a)*r);if(civicPlacementReason(d,kind,x,z,0,roadPoints))continue;if(Math.min(...roadPoints.map(p=>Math.hypot(p.x-x,p.z-z)))>10)continue;task={key:id,kind,x,z,rotation:0,tiles:[],gold:cost.gold,wood:cost.wood,stone:cost.stone,reason:kind==='bench'&&demand.quiet?'Residents need more quiet seats.':kind==='bench'&&demand.company?'Neighbours need more places to meet.':kind==='garden'?'Care for our shared green space.':kind==='lantern'?'Light a useful village stopping point.':'Give neighbours somewhere to gather.'};break outer;}
  }}
 }
 if(!task)return false;const action=task.kind==='garden'?'garden':task.kind==='lantern'||task.kind==='path'?'shopkeeper':'community',card=kingdomFocusCards.filter(c=>d.steward.cards?.includes(c.id)).map(c=>({c,n:(c.actions as Record<string,number>)[action]??0})).filter(v=>v.n>0).sort((a,b)=>b.n-a.n||a.c.id.localeCompare(b.c.id))[0]?.c;if(card)task.reason+=' '+card.name+'.';d.economy.treasury-=task.gold;d.economy.ledger.push({at,kind:'development',amount:task.gold,payer:'Public works: '+name[task.kind]});d.economy.ledger=d.economy.ledger.slice(-96);h.wood-=task.wood;d.stone-=task.stone;s.task={...task,work:0,queuedAt:at};event(d,at,'Builders are starting '+(task.pave?'a stone walkway':name[task.kind].toLowerCase())+(task.kind==='bench'&&demand.quiet?' · More quiet seats for residents.':task.kind==='bench'&&demand.company?' · More room for neighbours to meet.':card?' · '+card.name:'.'));return true;
}
function taskValid(d:IslandDevelopment,t:CivicTask){const prefix=['road:','pave:','street-light:'].find(p=>t.key.startsWith(p));if(prefix&&!kingdomStreetDestinations(d).some(p=>t.key===prefix+p.id+':'+roadSite(d,p.id)?.signature))return false;if(t.district&&districtAnchor(d,t.district)!==t.districtAnchor)return false;return t.kind==='path'?(!t.pave||t.tiles.every(p=>d.paths.some(q=>key(q)===key(p))))&&t.tiles.length>0&&d.paths.length+t.tiles.filter(p=>!d.paths.some(q=>key(p)===key(q))).length<=islandPathLimit&&t.tiles.every(p=>!stewardLandReserved(d,{...p,w:2,d:2})&&!pathTileReason(d,p)&&!d.decor.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<2.6)):!civicPlacementReason(d,t.kind,t.x,t.z,t.rotation);}
export function advancePublicWorksBuilder(h:{wood:number},d:IslandDevelopment,site:string,at:number){
 if(site!=='public-works')return false;const s=d.steward.publicWorks,t=s?.task;if(!s||!t)return true;
 if(!taskValid(d,t)){d.economy.treasury+=t.gold;d.economy.ledger.push({at,kind:'deposit',amount:t.gold,payer:'Public works supplies returned'});d.economy.ledger=d.economy.ledger.slice(-96);h.wood+=t.wood;d.stone+=t.stone;delete s.task;s.nextAt=at+civicInterval;event(d,at,'The site changed. Supplies returned; I will find another spot.');return true;}
 if(++t.work<(t.kind==='village-square'?3:2))return true;
 if(t.kind==='path'&&t.pave){s.paved=[...(s.paved??[]),...t.tiles.filter(p=>!s.paved?.some(q=>key(q)===key(p)))].slice(0,128);}else if(t.kind==='path'){for(const p of t.tiles)if(!d.paths.some(q=>key(p)===key(q)))d.paths.push({...p});}else d.decor.push({id:'steward-'+t.queuedAt,kind:t.kind,...(t.district?{district:t.district}:{}),x:t.x,z:t.z,rotation:t.rotation,placedAt:at});
 s.done=[...s.done,t.key].slice(-64);event(d,at,(t.district?craftInfo[t.district].name+' display':t.pave?'Stone walkway':name[t.kind])+' finished. '+t.reason);delete s.task;s.nextAt=at+civicInterval;return true;
}
