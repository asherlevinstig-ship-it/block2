/** Hysteresis prevents scenery being rebuilt repeatedly along a distance boundary. */
export function islandScenePlan<T extends {id:string;x:number;z:number;slot:number}>(
 islands:readonly T[],viewer:{x:number;z:number},active:string|undefined,loaded:ReadonlySet<string>,detailBudget:number,ahead?:{x:number;z:number}){
 const nearby=islands.filter(k=>k.id!==active&&Math.hypot(k.x-viewer.x,k.z-viewer.z)<650)
  .sort((a,b)=>Math.hypot(a.x-viewer.x,a.z-viewer.z)-Math.hypot(b.x-viewer.x,b.z-viewer.z)||a.slot-b.slot);
 const distance=(k:T)=>Math.hypot(k.x-viewer.x,k.z-viewer.z);
 const priority=(k:T)=>ahead&&distance(k)>100?Math.min(distance(k),Math.hypot(k.x-ahead.x,k.z-ahead.z)+60):distance(k);
 const detailed=nearby.filter(k=>distance(k)<(loaded.has(k.id)?220:170)||
  !!ahead&&distance(k)<320&&Math.hypot(k.x-ahead.x,k.z-ahead.z)<145)
  .sort((a,b)=>priority(a)-priority(b)||a.slot-b.slot).slice(0,Math.max(0,detailBudget));
 const ids=new Set(detailed.map(k=>k.id));
 return {detailed,distant:nearby.filter(k=>!ids.has(k.id)).slice(0,Math.max(8,detailBudget*2))};
}


export function makeTravelLookahead(){
 let previous:{x:number;z:number;at:number}|undefined,vx=0,vz=0;
 return (point:{x:number;z:number},now:number)=>{
  if(!previous){previous={...point,at:now};return {...point};}
  const dt=(now-previous.at)/1000,dx=point.x-previous.x,dz=point.z-previous.z;
  if(dt<0||dt>2||Math.hypot(dx,dz)>160){vx=vz=0;previous={...point,at:now};}
  else if(dt>=.02){
   const speed=Math.hypot(dx,dz)/dt,scale=speed>80?80/speed:1,blend=1-Math.exp(-dt*5);
   vx+=(dx/dt*scale-vx)*blend;vz+=(dz/dt*scale-vz)*blend;previous={...point,at:now};
  }
  return {x:point.x+vx*2.5,z:point.z+vz*2.5};
 };
}
