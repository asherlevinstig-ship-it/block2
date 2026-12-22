import {citizenHomeBuilt,citizenHomeSites} from './citizen-housing';
import type {IslandDevelopment} from './island-development';
import {startingCottageHome,startingFerryDisembark} from './starting-cottage';

export function householdArrivalCue(d:IslandDevelopment,now:number){
 const visit=d.population.visit;
 if(visit&&now>=visit.startAt&&now<visit.endAt&&visit.outcome!=='declined'&&visit.outcome!=='leaving'){
  const site=citizenHomeSites(d).find(home=>home.id===visit.home);
  if(!site||!citizenHomeBuilt(d,visit.home))return;
  const text=visit.outcome==='accepted'?(now>=visit.endAt-10000?'Family unpacking':'Family moving in'):
   visit.starter||now<visit.startAt+20000?'Family arriving by ferry':'Family visiting';
  return {site,text};
 }
 const home=startingCottageHome(d);
 if(!home||d.population.startingCottage?.arrivedAt||!citizenHomeBuilt(d,home.id))return;
 const site=citizenHomeSites(d).find(site=>site.id===home.id);
 if(!site)return;
 const blocked=visit?.starter&&visit.home===home.id&&visit.outcome==='declined';
 const text=!blocked?'Ready for a family':visit.reason.includes('clear path')?'Needs a clear path':'Needs room for a family';
 return {site,text};
}

export function namedHouseholdArrival(d:IslandDevelopment,now:number,duration:number){
 const v=d.population.visit;
 if(v?.outcome!=='accepted')return;
 const at=v.starter?v.decideAt+startingFerryDisembark:v.endAt;
 if(now<at||now>=at+duration)return;
 const names=(d.population.citizens??[]).filter(c=>c.home===v.home&&c.joinedAt===v.decideAt).map(c=>c.name);
 if(!names.length)return;
 return {id:'family-arrived:'+(d.worldSlot??'solo')+':'+v.startAt,names,joinedAt:v.decideAt};
}
