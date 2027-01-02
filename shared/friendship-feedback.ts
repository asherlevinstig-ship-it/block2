import type {ResidentFriendships} from './resident-friendships';
export class FriendshipMilestoneTracker{
 private world='';private ready=false;private seen=new Set<string>();
 update(world:string,events:ResidentFriendships['events'],now:number,visible:boolean){const fresh=this.ready&&world===this.world;const key=(e:ResidentFriendships['events'][number])=>e.at+':'+e.a+':'+e.b+':'+e.kind;const result=fresh&&visible?events.filter(e=>['friends','close'].includes(e.kind)&&!this.seen.has(key(e))&&now>=e.at&&now-e.at<15000):[];this.seen=new Set(events.map(key));this.world=world;this.ready=true;return result.slice(0,1);}
}
