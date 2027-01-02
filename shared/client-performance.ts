/** Visual-only budgets. They must never cap authoritative population, enemies or gameplay updates. */
export type GraphicsPreference='auto'|'low-spec'|'laptop'|'balanced';
export type RenderTier=Exclude<GraphicsPreference,'auto'>;
export function performanceBudget(preference:GraphicsPreference,cores=4,memory=4){
 const mode:RenderTier=preference==='auto'?(cores<=4||memory<=4?'low-spec':'balanced'):preference;
 const low=mode==='low-spec',lightweight=mode!=='balanced';
 return {mode,automatic:preference==='auto',lowSpec:low,lightweight,textureLimit:low?512:lightweight?1024:2048,modelConcurrency:low?1:2,antialias:!lightweight,
  maxPixelRatio:lightweight?1:1.35,maxPixels:lightweight?1280*720:1920*1080,shadowSize:lightweight?512:1024,shadows:!low,
  panelMs:low?250:125,ambientMs:low?100:0,islandPlanMs:low?100:0,detailedIslands:low?1:undefined,householdActors:low?6:undefined,
  npcRange:low?55:Infinity};
}
/** Hysteresis avoids chasing individual loading stalls. Resolution changes only within the selected ceiling. */
export class AdaptiveResolution{
 scale=1;private started=0;private samples=0;private total=0;private lastChange=0;
 sample(at:number,gap:number,active:boolean){
  if(!active||gap<=0||gap>1000||!Number.isFinite(gap)){this.started=at;this.samples=this.total=0;return false;}
  if(!this.started)this.started=at;this.samples++;this.total+=gap;
  if(at-this.started<5000)return false;
  const mean=this.total/this.samples,elapsed=at-this.started;this.started=at;this.samples=this.total=0;
  if(elapsed>15000||at-this.lastChange<10000)return false;
  const next=mean>38?Math.max(.67,this.scale-.1):mean<23?Math.min(1,this.scale+.05):this.scale;
  if(Math.abs(next-this.scale)<.001)return false;this.scale=next;this.lastChange=at;return true;
 }
 reset(at=0){this.started=at;this.samples=this.total=0;}
}
export class VisualCadence{
 private times=new Map<string,number>();
 due(key:string,now:number,interval:number){const last=this.times.get(key);if(interval<=0||last===undefined||now<last||now-last>=interval){this.times.set(key,now);return true;}return false;}
}
export function npcAnimationActive(distance:number,critical:boolean,low:boolean){return !low||critical||distance<=55;}
export function framePercentile(values:readonly number[],p:number){if(!values.length)return 0;const sorted=[...values].sort((a,b)=>a-b);return Math.round(sorted[Math.min(sorted.length-1,Math.floor((sorted.length-1)*p))]*10)/10;}
/** Bound expensive visual planning before routes or personality decisions are evaluated. */
export function visualPlanningCandidates<T extends {id:string;x:number;z:number;priority?:number}>(rows:readonly T[],viewer:{x:number;z:number},active:ReadonlySet<string>,limit:number){
 const score=(r:T)=>{const distance=Math.hypot(r.x-viewer.x,r.z-viewer.z);return distance-(r.priority??0)*1000-(active.has(r.id)&&distance<65?15:0);};
 return [...rows].sort((a,b)=>score(a)-score(b)||a.id.localeCompare(b.id)).slice(0,Math.max(0,limit));
}
