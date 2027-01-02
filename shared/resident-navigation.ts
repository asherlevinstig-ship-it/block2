import {citizenHomeSites} from './citizen-housing';
import {islandHall,islandCottageSites,cottageBuilt,type IslandDevelopment} from './island-development';
import {islandProjectBox} from './island-planning';
import {personalIslandWalkable} from './personal-island';
import {waterContains} from './island-resources';
import {islandRoadKeys} from './island-paths';
export function residentNavigation(d:IslandDevelopment,memoize=true){
 const resources=d.resources,pillars=d.shields.pillars,buildings=[...citizenHomeSites(d).filter(h=>h.id.startsWith('home:')),islandHall,...islandCottageSites(d).filter(c=>cottageBuilt(d.cottages.find(v=>v.id===c.id)!)),...d.projects.map(islandProjectBox)],cells=new Map<string,boolean>();
 const check=(x:number,z:number)=>personalIslandWalkable(x,z,resources??null)&&!pillars.some(p=>Math.hypot(x-p.x,z-p.z)<1.3)&&!waterContains(resources,x,z,.6)&&!buildings.some(b=>Math.abs(x-b.x)<b.w/2+.6&&Math.abs(z-b.z)<b.d/2+.6);
 return {roads:islandRoadKeys(d),get checkedCells(){return cells.size;},open(x:number,z:number){if(!memoize)return check(x,z);const key=x+','+z;let value=cells.get(key);if(value===undefined){value=check(x,z);cells.set(key,value);}return value;}};
}
export function residentPath(d:IslandDevelopment,start:{x:number;z:number},end:{x:number;z:number},navigation?:ReturnType<typeof residentNavigation>){
 const {open,roads}=navigation??residentNavigation(d,false);
 const key=(x:number,z:number)=>x+','+z,sx=Math.round(start.x),sz=Math.round(start.z),seen=new Map<string,{x:number;z:number}|null>([[key(sx,sz),null]]),cost=new Map<string,number>([[key(sx,sz),0]]),heap:{x:number;z:number;cost:number}[]=[];
 function push(p:{x:number;z:number;cost:number}){heap.push(p);let i=heap.length-1;while(i>0){const parent=(i-1)>>1;if(heap[parent].cost<=p.cost)break;heap[i]=heap[parent];i=parent;}heap[i]=p;}
 function pop(){const first=heap[0],last=heap.pop()!;if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1].cost<heap[j].cost)j++;if(heap[j].cost>=last.cost)break;heap[i]=heap[j];i=j;}heap[i]=last;}return first;}
 push({x:sx,z:sz,cost:0});let found:{x:number;z:number}|undefined;
 for(let k=0;heap.length&&k<16000;k++){const p=pop();if(p.cost!==(cost.get(key(p.x,p.z))??Infinity))continue;if(Math.hypot(p.x-end.x,p.z-end.z)<2){found=p;break;}for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=p.x+dx,z=p.z+dz,id=key(x,z),next=p.cost+(roads.has(id)?.55:1.25);if(open(x,z)&&next<(cost.get(id)??Infinity)){cost.set(id,next);seen.set(id,p);push({x,z,cost:next});}}}
 if(!found)return [start];const path:{x:number;z:number}[]=[];let p:typeof found|null=found;while(p){path.push(p);p=seen.get(key(p.x,p.z))??null;}path.reverse();return [start,...path];
}
export function pointOnResidentPath(path:{x:number;z:number}[],fraction:number){const lengths=path.slice(1).map((p,i)=>Math.hypot(p.x-path[i].x,p.z-path[i].z)),total=lengths.reduce((a,b)=>a+b,0);let left=Math.max(0,Math.min(1,fraction))*total;for(let i=0;i<lengths.length;i++){if(left<=lengths[i]){const t=lengths[i]?left/lengths[i]:0;return {x:path[i].x+(path[i+1].x-path[i].x)*t,z:path[i].z+(path[i+1].z-path[i].z)*t,heading:Math.atan2(path[i+1].x-path[i].x,path[i+1].z-path[i].z)*180/Math.PI};}left-=lengths[i];}return {...path.at(-1)!,heading:0};}
