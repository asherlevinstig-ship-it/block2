import type {IslandDevelopment} from './island-development';

/** Client-side delivery of authoritative lifetime departure counters. No receipt
 * scanning, historical replay on join, missed-sale income or treasury mutation. */
export class VisitorTradeReportTracker{
 private identity='';private visitors=0;private gold=0;private pendingVisitors=0;private pendingGold=0;private lastAt=0;private nextAt=0;
 update(identity:string,d:IslandDevelopment,at:number){const c=d.visitors.completed,t=d.visitors.travellingCompleted,visitors=(c?.visitors??0)+(t?.visitors??0),gold=(c?.income??0)+(t?.income??0);
  if(identity!==this.identity||at<this.lastAt||visitors<this.visitors||gold<this.gold){this.identity=identity;this.visitors=visitors;this.gold=gold;this.pendingVisitors=this.pendingGold=0;this.lastAt=at;this.nextAt=0;return;}
  if(!this.identity){this.identity=identity;this.visitors=visitors;this.gold=gold;return;}
  const added=visitors-this.visitors;if(added){this.pendingVisitors+=added;this.pendingGold+=gold-this.gold;this.lastAt=at;}this.visitors=visitors;this.gold=gold;
  if(!this.pendingVisitors||at-this.lastAt<15000||at<this.nextAt)return;
  const text=this.pendingVisitors+' visitor'+(this.pendingVisitors===1?'':'s')+' · '+this.pendingGold+' gold in sales';this.pendingVisitors=this.pendingGold=0;this.nextAt=at+120000;return text;
 }
}
