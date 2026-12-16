import {islandCottageSites,islandCottageDoor,islandHall,cottageBuilt,type IslandDevelopment} from './island-development';
import {citizenHomeSites} from './citizen-housing';
import {residentHomeSite} from './citizen-lives';
import {projectComplete,islandProjectEntrance} from './island-planning';
import {islandBuildingTypes} from './island-building-types';
import {publicLifeAvailable} from './resident-public-life';
import {requestNeedsAttention} from './resident-requests';
import {residentPersonality} from './resident-personality';

export const buildingOpeningDuration=45000;
export type BuildingOpening={key:string;kind:string;name:string;at:number;x:number;z:number;rotation:number};
/** Shared completion timestamps, not local notifications. Old saves and future events never replay. */
export function recentBuildingOpenings(d:IslandDevelopment,now:number):BuildingOpening[]{
 const sites:BuildingOpening[]=[
  ...(d.hall.builtAt?[{key:'hall',kind:'hall',name:'Town Hall',at:d.hall.builtAt,...islandHall.board,rotation:0}]:[]),
  ...islandCottageSites(d).flatMap((p,i)=>cottageBuilt(d.cottages[i])?[{key:'cottage:'+p.id,kind:'home',name:p.name,at:d.cottages[i].builtAt,...islandCottageDoor(p),rotation:p.rotation}]:[]),
  ...citizenHomeSites(d).filter(p=>p.id.startsWith('home:')).flatMap(p=>{const h=d.population.housing?.homes.find(h=>h.id===p.id);return h?.builtAt?[{key:p.id,kind:'home',name:'Neighbourhood Cottage',at:h.builtAt,...islandCottageDoor(p),rotation:p.rotation}]:[];}),
  ...d.projects.filter(projectComplete).map(p=>({key:'project:'+p.id,kind:p.id,name:islandBuildingTypes.find(t=>t.id===p.id)!.name,at:p.builtAt,...islandProjectEntrance(p),rotation:p.rotation}))
 ];
 return sites.filter(p=>p.at>0&&now>=p.at&&now-p.at<buildingOpeningDuration).sort((a,b)=>b.at-a.at||a.key.localeCompare(b.key));
}
export function openingReaction(d:IslandDevelopment,i:number,kind:string){const w=d.residents[i],p=residentPersonality(d,i);
 if(['kitchen','bakery','tavern'].includes(kind)&&w.hunger<70)return 'Warm meals! Just what we need.';
 if(kind==='blacksmith'&&(p.ambition>=60||['smith','stone','wood','build'].includes(w.job)))return 'I could put those new tools to work!';
 if(kind==='school'&&p.curiosity>=50)return 'So much to learn here!';
 if(kind==='home'&&p.generosity>=50)return 'Room for more neighbours!';
 if(['tailor','potions','trading-house'].includes(kind)&&p.ambition>=60)return 'New chances for our kingdom!';
 return p.sociability>=60?'Look how our kingdom is growing!':'A good addition to our island.';
}
/** At most four available neighbours. Safety callback keeps this independent of the life planner. */
export function residentOpeningVisit(d:IslandDevelopment,i:number,now:number,safe:(p:{x:number;z:number})=>boolean){
 const available=(j:number)=>publicLifeAvailable(d,j,now)&&!(d.requests.active?.resident===d.residents[j].id&&requestNeedsAttention(d,d.requests.active));if(!available(i))return;
 for(const event of recentBuildingOpenings(d,now)){
  const people=d.residents.map((_,j)=>j).filter(j=>{const home=islandCottageDoor(residentHomeSite(d,j));return available(j)&&Math.hypot(home.x-event.x,home.z-event.z)<=28;}).sort((a,b)=>{
   const score=(j:number)=>{const p=residentPersonality(d,j),home=islandCottageDoor(residentHomeSite(d,j));return p.sociability*.3+p.curiosity*.15+(event.kind==='blacksmith'?p.ambition*.2:0)-Math.hypot(home.x-event.x,home.z-event.z);};return score(b)-score(a)||a-b;
  }).slice(0,4),rank=people.indexOf(i);if(rank<0)continue;
  const r=event.rotation*Math.PI/2,side=[-5,-3,3,5][i%4],forward=4+Math.floor(i/4)*2.8,startedAt=event.at+(i%4)*700;
  const doors=[islandHall.board,...islandCottageSites(d).filter((_,j)=>cottageBuilt(d.cottages[j])).map(islandCottageDoor),...citizenHomeSites(d).filter(h=>h.id.startsWith('home:')).map(islandCottageDoor),...d.projects.map(islandProjectEntrance)];
  const target=[forward,forward+6].map(f=>({x:event.x+Math.cos(r)*side-Math.sin(r)*f,z:event.z+Math.sin(r)*side+Math.cos(r)*f})).find(p=>safe(p)&&!doors.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<3.3)&&!d.decor.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<2.4));
  if(!target||now<startedAt)continue;
  return {activity:'opening' as const,target,startedAt,origin:islandCottageDoor(residentHomeSite(d,i)),home:islandCottageDoor(residentHomeSite(d,i)),key:'opening:'+event.key+':'+event.at+':'+i,reason:'Celebrating '+event.name+' / '+openingReaction(d,i,event.kind),seated:false,inside:false,heading:Math.atan2(event.x-target.x,event.z-target.z)*180/Math.PI,choice:undefined,moveUntil:undefined};
 }
}
export function openingGesture(now:number,i:number){const phase=(now+i*1100)%8500;return phase<3000?'Clap':phase<5200?'Cheer':'Unarmed_Idle';}
