import {specialitySummary} from './kingdom-specialities';
/** Permanent island nature. Missing profiles preserve legacy production until server migration. */
export type ResourceKind='timber'|'stone'|'fertility'|'herbs';
export type IslandResources={version:1;seed:number;biome:'woodland'|'highland'|'meadow'|'dryland';timber:number;stone:number;fertility:number;herbs:number;water:{kind:'none'|'pond'|'spring';x:number;z:number;rx:number;rz:number}};
export function seededRandom(seed:number){let n=seed>>>0;return ()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^(n>>>15),1|n);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
export function generateIslandResources(seed:number,safe:(p:IslandResources['water'])=>boolean=()=>true):IslandResources{
 const random=seededRandom(seed),biomes=['woodland','highland','meadow','dryland'] as const,biome=biomes[Math.floor(random()*4)],keys:ResourceKind[]=['timber','stone','fertility','herbs'];
 const r:IslandResources={version:1,seed:seed>>>0,biome,timber:0,stone:0,fertility:0,herbs:0,water:{kind:'none',x:0,z:700,rx:0,rz:0}};
 for(const k of keys)r[k]=Math.floor(10+random()*66);
 const main=keys[biomes.indexOf(biome)];r[main]=Math.floor(65+random()*31);
 if(biome==='dryland'){r.fertility=Math.floor(8+random()*25);r.herbs=Math.floor(8+random()*25);}
 const rare=random();if(rare<.035){for(const k of keys)r[k]=Math.floor(82+random()*19);}else if(rare<.15)r[keys[Math.floor(random()*4)]]=Math.floor(95+random()*6);
 if(random()<(biome==='dryland'?.22:.58)){
  const kind=random()<.27?'spring':'pond',candidates=[{x:-29,z:701},{x:22,z:684},{x:-5,z:680}],start=Math.floor(random()*candidates.length);
  for(let i=0;i<candidates.length;i++){const water={kind,...candidates[(start+i)%candidates.length],rx:kind==='pond'?4.2:1.7,rz:kind==='pond'?3.2:1.5} as IslandResources['water'];if(safe(water)){r.water=water;break;}}
 }
 return r;
}
export function readIslandResources(raw:unknown):IslandResources|undefined{
 const r=raw as any,keys:ResourceKind[]=['timber','stone','fertility','herbs'];
 if(r?.version!==1||!Number.isInteger(r.seed)||r.seed<0||r.seed>4294967295||!['woodland','highland','meadow','dryland'].includes(r.biome)||keys.some(k=>!Number.isInteger(r[k])||r[k]<0||r[k]>100))return;
 const w=r.water;if(!w||!['none','pond','spring'].includes(w.kind)||![w.x,w.z,w.rx,w.rz].every(Number.isFinite)||Math.abs(w.x)>42||w.z<667||w.z>733||w.rx<0||w.rx>5||w.rz<0||w.rz>4||w.kind!=='none'&&(w.rx<1||w.rz<1))return;
 return {version:1,seed:r.seed,biome:r.biome,timber:r.timber,stone:r.stone,fertility:r.fertility,herbs:r.herbs,water:{kind:w.kind,x:w.x,z:w.z,rx:w.kind==='none'?0:w.rx,rz:w.kind==='none'?0:w.rz}};
}
export function resourceMultiplier(r:IslandResources|undefined,k:ResourceKind){if(!r)return 1;const v=r[k],base=v<25?.65:v<50?1:v<75?1.35:v<90?1.8:v<97?2.3:3;return base*((k==='fertility'||k==='herbs')&&r.water.kind!=='none'?1.2:1);}
export function resourceHarvest(r:IslandResources|undefined,k:ResourceKind,base:number){return Math.max(1,Math.floor(base*resourceMultiplier(r,k)));}
export function resourceRegrowth(r:IslandResources|undefined){return r?Math.min(2,Math.max(.4,1/resourceMultiplier(r,'timber'))):1;}
export function waterContains(r:IslandResources|undefined,x:number,z:number,padding=0){const w=r?.water;return !!w&&w.kind!=='none'&&Math.hypot((x-w.x)/(w.rx+padding),(z-w.z)/(w.rz+padding))<1;}
export function resourceGrade(value:number){return value>=97?'Extraordinary':value>=90?'Exceptional':value>=75?'Rich':value>=50?'Good':value>=25?'Modest':'Scarce';}
export function resourceSummary(r:IslandResources|undefined){if(!r)return 'Island survey pending';return r.biome[0].toUpperCase()+r.biome.slice(1)+' · '+specialitySummary(r)+' · '+(r.water.kind==='none'?'No fresh water':r.water.kind==='pond'?'Freshwater pond':'Natural spring')+' · '+(['timber','stone','fertility','herbs'] as ResourceKind[]).map(k=>k+': '+resourceGrade(r[k])+' ('+resourceMultiplier(r,k).toFixed(2)+'×)').join(' · ');}
