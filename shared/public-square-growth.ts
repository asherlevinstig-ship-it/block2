import type {PublicDecor} from './kingdom-decor';
/** A newly completed square opens gradually; existing squares are immediately available. */
export function squareArrivalReady(placedAt:number,resident:number,now:number){return now>=placedAt+4000+(resident%8)*2200;}
export class SquareCompletionTracker{
 private identity='';private ready=false;private last=0;private seen=new Set<string>();
 update(identity:string,decor:PublicDecor[],now:number,visible:boolean){
  const squares=decor.filter(p=>p.kind==='village-square'),keys=new Set(squares.map(p=>p.id+':'+p.placedAt));
  if(identity!==this.identity||now<this.last||!visible){this.identity=identity;this.ready=false;this.seen=keys;this.last=now;return [];}
  const events=this.ready?squares.filter(p=>!this.seen.has(p.id+':'+p.placedAt)&&now-p.placedAt>=-2000&&now-p.placedAt<10000):[];
  this.seen=keys;this.last=now;this.ready=true;return events.slice(-3);
 }
}
