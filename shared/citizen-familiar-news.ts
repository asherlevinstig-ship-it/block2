import type {IslandDevelopment} from './island-development';
/** Observe committed friendships, once. Joining a kingdom never replays its old bonds. */
export class FamiliarFriendshipNews{
 private identity='';private seen=new Map<string,number>();
 update(identity:string,d:IslandDevelopment,at:number){
  const friends=[...d.residents.filter(w=>w.present&&!w.migration&&w.citizen?.life).map(w=>({id:w.citizen!.uid,name:w.citizen!.name,f:w.citizen!.life!.familiar})),...(d.population.citizens??[]).map(c=>({id:c.id,name:c.name,f:c.life?.familiar}))];
  const fresh=identity===this.identity;this.identity=identity;if(!fresh)this.seen.clear();const notices:{id:string;text:string}[]=[];
  for(const c of friends){const bond=c.f?.bondedAt??0,old=this.seen.get(c.id)??0;this.seen.set(c.id,bond);if(fresh&&bond&&bond!==old&&bond<=at&&at-bond<15000)notices.push({id:c.id+':'+bond,text:c.name+' has befriended '+c.f!.name+'!'});}
  while(this.seen.size>1024)this.seen.delete(this.seen.keys().next().value!);
  return notices.slice(-3);
 }
}
