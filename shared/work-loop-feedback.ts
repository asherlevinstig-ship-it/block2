import type {ConstructionSite} from './construction';
export type SupplyReceipt={site:string;name:string;x:number;z:number;wood:number;stone:number};
/** Observe saved contributions only. Never award resources or replay offline catch-up. */
export class ConstructionReceiptTracker{
 private sites=new Map<string,{wood:number;stone:number}>();private kingdom='';private at=0;private ready=false;
 update(kingdom:string,sites:ConstructionSite[],now:number,visible:boolean){
  const fresh=this.ready&&this.kingdom===kingdom&&now>=this.at&&now-this.at<10000&&visible;
  const receipts:SupplyReceipt[]=[];
  for(const s of sites){const before=this.sites.get(s.id);if(fresh&&before){const wood=Math.max(0,s.wood-before.wood),stone=Math.max(0,s.stone-before.stone);if(wood||stone)receipts.push({site:s.id,name:s.name,...s.entrance,wood,stone});}}
  this.sites=new Map(sites.map(s=>[s.id,{wood:s.wood,stone:s.stone}]));this.kingdom=kingdom;this.at=now;this.ready=visible;
  return receipts.slice(0,3);
 }
}
export function mealJourney(age:number){return age<0||age>=30000?undefined:age<8000?'Going for food':age<22000?'Eating a meal':'Returning to work';}
/** Needs a witnessed meal and actual resumed work, not merely an expired timer. */
export class WorkResumeTracker{
 private meals=new Map<string,number>();
 update(id:string,mealAt:number,now:number,working:boolean,eligible:boolean){
  const previous=this.meals.get(id);
  if(eligible&&mealJourney(now-mealAt)&&mealAt>0)this.meals.set(id,mealAt);
  if(previous&&now-previous>=30000&&(working||now-previous>=60000)){this.meals.delete(id);return eligible&&working&&now-previous<60000;}
  if(!eligible)this.meals.delete(id);return false;
 }
}
