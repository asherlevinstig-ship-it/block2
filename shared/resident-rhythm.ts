export type NeighbourPose={id:string;name:string;x:number;z:number;social:number;available:boolean};
function pairHash(key:string){let h=0;for(const c of key)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return h;}
/** Brief shared-clock greetings between idle neighbours. Never interrupt an activity or grant friendship. */
export function neighbourGreeting(self:NeighbourPose,others:NeighbourPose[],now:number){
 if(!self.available)return;
 const other=others.filter(o=>o.available&&o.id!==self.id&&Math.hypot(self.x-o.x,self.z-o.z)> .35&&Math.hypot(self.x-o.x,self.z-o.z)<3.5).sort((a,b)=>Math.hypot(a.x-self.x,a.z-self.z)-Math.hypot(b.x-self.x,b.z-self.z)||a.id.localeCompare(b.id))[0];if(!other)return;
 const key=[self.id,other.id].sort().join(':'),period=60000+Math.round((100-Math.max(self.social,other.social))*600),phase=((now+pairHash(key))%period+period)%period;
 if(phase>=2400)return;return {id:other.id,name:other.name,elapsed:phase/1000,heading:Math.atan2(other.x-self.x,other.z-self.z)*180/Math.PI};
}
/** Live transitions leave from the actual position; catch-up retains the shared home commute. */
export function workDeparture(home:{x:number;z:number},current:{x:number;z:number},now:number,lastPose:number,ready:boolean,inside:boolean,safe:boolean){const recent=ready&&now>=lastPose&&now-lastPose<2000;return {origin:recent&&!inside&&safe?{...current}:{...home},emerging:!recent||inside};}
