import type {IslandDevelopment} from './island-development';

/** Summarise authoritative completed trips without replaying old visits on join. */
export class VisitorTradeReportTracker {
 private identity='';
 private visitors=0;
 private gold=0;
 private stays=0;
 private pendingVisitors=0;
 private pendingGold=0;
 private pendingStays=0;
 private lastAt=0;
 private nextAt=0;

 update(identity:string,d:IslandDevelopment,at:number) {
  const capital=d.visitors.completed, travelling=d.visitors.travellingCompleted;
  const visitors=(capital?.visitors??0)+(travelling?.visitors??0);
  const gold=(capital?.income??0)+(travelling?.income??0);
  const stays=capital?.stays??0;
  if(identity!==this.identity||at<this.lastAt||visitors<this.visitors||gold<this.gold||stays<this.stays){
   this.identity=identity;this.visitors=visitors;this.gold=gold;this.stays=stays;
   this.pendingVisitors=this.pendingGold=this.pendingStays=0;this.lastAt=at;this.nextAt=0;
   return;
  }
  if(!this.identity)return;
  if(visitors>this.visitors){
   this.pendingVisitors+=visitors-this.visitors;
   this.pendingGold+=gold-this.gold;
   this.pendingStays+=stays-this.stays;
   this.lastAt=at;
  }
  this.visitors=visitors;this.gold=gold;this.stays=stays;
  if(!this.pendingVisitors||at-this.lastAt<15000||at<this.nextAt)return;
  const guestText=this.pendingStays?' · '+this.pendingStays+' overnight guest'+(this.pendingStays===1?'':'s'):'';
  const goldText=this.pendingStays?' gold spent':' gold in sales';
  const text=this.pendingVisitors+' visitor'+(this.pendingVisitors===1?'':'s')+guestText+' · '+this.pendingGold+goldText;
  this.pendingVisitors=this.pendingGold=this.pendingStays=0;this.nextAt=at+120000;
  return text;
 }
}
