import {readRoamingBook,type RoamingBook} from './elderwild-roaming-model';
import {ironreach,ironreachDeposit,ironreachFoes} from './ironreach-layout';
export const elderwild={id:'frontier:elderwild',name:'Elderwild',x:1320,z:-20,rx:300,rz:220};
export const frontierCamp={id:elderwild.id,name:'Elderwild Landing',x:1080,z:20,y:12.2};
export const frontierSites=[
 {id:'landing',name:'Landing Camp',x:1080,z:20,level:1,risk:'controlled',description:'A sheltered expedition camp and the return airship mooring.'},
 {id:'fangwood',name:'Fangwood',x:1200,z:-55,level:2,risk:'controlled',description:'Wolves and tusked boars roam the forest. Hunt for gold and crafting supplies.'},
 {id:'old-watch',name:'Old Watch',x:1360,z:85,level:3,risk:'adventurous',description:'Raiders guard a ruined watchtower and its supply cache.'},
 {id:'crownroot',name:'Crownroot Keep',x:1500,z:-70,level:4,risk:'adventurous',description:'A broken stronghold, stronger guards and richer salvage.'},
 {id:'stonevein',name:'Brightstone Quarry',x:1160,z:105,level:1,risk:'controlled',description:'Rich building stone beside the southern bypass. Recover a shipment for your kingdom’s Quarry Yard.'}
] as const;
export type FrontierSite=typeof frontierSites[number]['id']|'ironreach';
export type FrontierBook={roaming?:RoamingBook;acceptedAt?:number;clueAt?:number;reportedAt?:number;chartedAt:number;sites:FrontierSite[];opened:FrontierSite[];trips:{key:string;at:number}[]};
export function readFrontierBook(r:any):FrontierBook|undefined{if(!r||typeof r!=='object')return;const ids=(v:any):FrontierSite[]=>[...new Set<FrontierSite>((Array.isArray(v)?v:[]).filter((s:any)=>s==='ironreach'||frontierSites.some(p=>p.id===s)))];return {...(r.roaming?{roaming:readRoamingBook(r.roaming)}:{}),clueAt:Number.isSafeInteger(r.clueAt)&&r.clueAt>0?r.clueAt:0,acceptedAt:Number.isSafeInteger(r.acceptedAt)&&r.acceptedAt>0?r.acceptedAt:0,reportedAt:Number.isSafeInteger(r.reportedAt)&&r.reportedAt>0?r.reportedAt:0,chartedAt:Number.isSafeInteger(r.chartedAt)&&r.chartedAt>0?r.chartedAt:0,sites:ids(r.sites),opened:ids(r.opened),trips:(Array.isArray(r.trips)?r.trips:[]).slice(-8).flatMap((t:any)=>typeof t.key==='string'&&t.key.length<=60&&Number.isSafeInteger(t.at)&&t.at>0?[{key:t.key,at:t.at}]:[])};}
export const frontierRegion=(x:number,z:number)=>Math.abs(x-elderwild.x)<elderwild.rx+12&&Math.abs(z-elderwild.z)<elderwild.rz+12;
export function frontierEdge(x:number,z:number){const dx=(x-elderwild.x)/elderwild.rx,dz=(z-elderwild.z)/elderwild.rz,a=Math.atan2(dz,dx);return Math.hypot(dx,dz)/(1+.035*Math.sin(a*7)+.025*Math.cos(a*11));}
export function frontierHeight(x:number,z:number){const camp=Math.hypot(x-frontierCamp.x,z-frontierCamp.z);if(camp<30)return 10;const ridge=24*Math.exp(-(((x-1460)/110)**2+((z+60)/100)**2))+24*Math.exp(-(((x-1360)/85)**2+((z+145)/60)**2)),h=12+ridge+Math.sin(x*.025)*2.5+Math.cos(z*.037)*2+3.5*Math.sin(x*.014+z*.009)*Math.cos(z*.018);return 10+(h-10)*Math.max(0,Math.min(1,(camp-30)/35));}
export const frontierWalkable=(x:number,z:number)=>frontierRegion(x,z)&&frontierEdge(x,z)<.945&&![[1080,7,9,8],[1095,29,7,6],[1350,96,8,8],[1370,96,8,8],[1484,-83,10,10],[1516,-83,10,10],[1500,-100,30,4]].some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2+.3&&Math.abs(z-cz)<d/2+.3);
export const frontierAirspace=(x:number,z:number)=>x>=730&&x<=1650&&z>=-270&&z<=270;
export const frontierFoes=[
 {x:1191,z:-53,kind:'wolf',health:115},{x:1208,z:-62,kind:'wolf',health:115},{x:1212,z:-41,kind:'boar',health:155},
 {x:1349,z:80,kind:'patrol',health:180},{x:1366,z:76,kind:'lookout',health:110},{x:1373,z:91,kind:'goblin',health:130},
 {x:1490,z:-64,kind:'patrol',health:240},{x:1509,z:-82,kind:'lookout',health:150},{x:1516,z:-59,kind:'patrol',health:240}
] as const;
export const frontierFoeAt=(p:{x:number;z:number})=>frontierFoes.find(f=>Math.hypot(f.x-p.x,f.z-p.z)<.1);

export const frontierTrails=[
 {id:'forest',name:'Fangwood shortcut',hint:'Wolves · Optional supply cache',width:3.4,points:[frontierCamp,{x:1120,z:4},{x:1162,z:-33},frontierSites[1],{x:1284,z:6},frontierSites[2]]},
 {id:'meadow',name:'Meadow trail',hint:'Longer · Brightstone detour · Avoids Fangwood',width:6.2,points:[frontierCamp,{x:1140,z:105},{x:1195,z:164},{x:1290,z:172},{x:1368,z:140},frontierSites[2]]}
] as const;
export function roundedFrontierTrail(points:readonly {x:number;z:number}[],radius=8){if(points.length<3)return [...points];const out=[points[0]];for(let i=1;i<points.length-1;i++){const a=points[i-1],p=points[i],b=points[i+1],la=Math.hypot(p.x-a.x,p.z-a.z),lb=Math.hypot(b.x-p.x,b.z-p.z),r=Math.min(radius,la*.25,lb*.25),enter={x:p.x+(a.x-p.x)*r/la,z:p.z+(a.z-p.z)*r/la},exit={x:p.x+(b.x-p.x)*r/lb,z:p.z+(b.z-p.z)*r/lb};out.push(enter);for(let j=1;j<=4;j++){const t=j/4,u=1-t;out.push({x:u*u*enter.x+2*u*t*p.x+t*t*exit.x,z:u*u*enter.z+2*u*t*p.z+t*t*exit.z});}}out.push(points.at(-1)!);return out;}
export const brightstoneTrail=[frontierCamp,{x:1140,z:105},frontierSites[4]] as const;
export const frontierClues=[
 {id:'fork',x:1107,z:22,title:'Choose your trail',text:'Fangwood: wolves & a supply cache. Meadow: longer, safer, past Brightstone.'},
 {id:'nest',x:1143,z:66,title:'Feathers caught on the roots',text:'Watch the nearby woodland for nests. Eggs may already have been collected.'},
 {id:'ore',x:1138,z:105,title:'Pale stone on the cart track',text:'Brightstone Quarry is just off the meadow trail.'},
 {id:'ruins',x:1305,z:146,title:'The broken tower',text:'Old Watch is ahead. Its guards protect an expedition chest.'}
] as const;
export const frontierCacheRewards={fangwood:{gold:12,scrap:0,leather:2,sabre:0},'old-watch':{gold:22,scrap:4,leather:2,sabre:1},crownroot:{gold:40,scrap:6,leather:2,sabre:0}} as const;
export function frontierGuardTrail(home:{x:number;z:number}){const i=frontierFoes.findIndex(f=>f.x===home.x&&f.z===home.z);return i>=0&&i<6?'elderwild-'+(i<3?'fangwood':'watch')+':'+i:'';}
/** Stable spawn identities keep living guards linked to their own cache during pursuit. */
export function frontierCacheGuardBlock(site:string,enemies:Iterable<{x:number;z:number;health:number;trail?:string;encounterTag?:string}>){const all=[...enemies],range=site==='fangwood'?[0,1,2]:site==='old-watch'?[3,4,5]:[6,7,8],ids=range.map(i=>i<6?frontierGuardTrail(frontierFoes[i]):i===6?'raider-captain:6':'raider-sentry:'+i),stable=all.some(e=>ids.includes(e.encounterTag||e.trail||''));if(stable)return ids.every(id=>all.some(e=>(e.encounterTag||e.trail)===id&&e.health===0)&&!all.some(e=>(e.encounterTag||e.trail)===id&&e.health>0))?'':'Defeat the guards protecting this cache first.';const point=frontierSites.find(s=>s.id===site);return point&&all.some(e=>e.health>0&&Math.hypot(e.x-point.x,e.z-point.z)<20)?'Defeat the nearby guards before opening this cache.':'';}

export function frontierJourneyPoint(site:string,fraction:number){const route:{x:number;z:number}[]=site==='stonevein'?[...brightstoneTrail]:[...frontierTrails[0].points.slice(0,4)];if(['old-watch','crownroot'].includes(site))route.push(...frontierTrails[0].points.slice(4));if(site==='crownroot')route.push({x:1430,z:40},frontierSites[3]);const path=roundedFrontierTrail(route),lengths=path.slice(1).map((p,i)=>Math.hypot(p.x-path[i].x,p.z-path[i].z)),total=lengths.reduce((a,b)=>a+b,0);let left=Math.max(0,Math.min(1,fraction))*total;for(let i=0;i<lengths.length;i++){if(left<=lengths[i]){const t=left/Math.max(.001,lengths[i]);return {x:path[i].x+(path[i+1].x-path[i].x)*t,z:path[i].z+(path[i+1].z-path[i].z)*t,heading:Math.atan2(path[i+1].x-path[i].x,path[i+1].z-path[i].z)*180/Math.PI};}left-=lengths[i];}return {...path.at(-1)!,heading:0};}

export function frontierStory(f?:FrontierBook){
 if(f?.reportedAt)return {stage:'complete',title:'The lost expedition recovered',text:'Your report is home. Crownroot Keep is now marked for a deeper expedition.'};
 if(!f?.acceptedAt)return {stage:'rumour',title:'The missing Elderwild expedition',text:'An expedition vanished near Old Watch. Accept the rumour at your Guild, then commission a survey or fly to the landing.'};
 if(!f.sites.includes('fangwood')||!f.clueAt)return {stage:'trail',title:'Find the expedition’s trail',text:'Inspect the abandoned trail marker at Fangwood. From camp, take the forest trail or the southern bypass.'};
 if(!f.opened.includes('old-watch'))return {stage:'cache',title:'Recover the Old Watch cache',text:'The marker points to Old Watch. Defeat the guards, then open the expedition cache at the tower.'};
 return {stage:'return',title:'Bring the expedition report home',text:'Return to Landing Camp and board the airship to Hearthgate, then your kingdom. Report at your Adventurers’ Guild.'};
}

export const isFrontierTarget=(id:string)=>id===elderwild.id||id===ironreach.id;
