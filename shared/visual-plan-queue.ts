/** Cosmetic planning only. Authoritative simulation and movement never wait on this queue. */
export class VisualPlanQueue<T> {
 private pending=new Map<string,()=>T>();
 readonly results=new Map<string,T>();
 request(id:string,work:()=>T){this.pending.set(id,work);}
 retain(ids:ReadonlySet<string>){for(const map of [this.pending,this.results])for(const id of map.keys())if(!ids.has(id))map.delete(id);}
 clear(){this.pending.clear();this.results.clear();}
 get size(){return this.pending.size;}
 step(limit:number,budgetMs:number,clock:()=>number=()=>performance.now()){
  const start=clock();let count=0;
  while(this.pending.size&&count<limit){
   const [id,work]=this.pending.entries().next().value!;this.pending.delete(id);
   this.results.set(id,work());count++;
   if(clock()-start>=budgetMs)break;
  }
  return count;
 }
}
