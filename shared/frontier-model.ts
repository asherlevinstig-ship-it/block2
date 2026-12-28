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
export type FrontierBook={acceptedAt?:number;clueAt?:number;reportedAt?:number;chartedAt:number;sites:FrontierSite[];opened:FrontierSite[];trips:{key:string;at:number}[]};
export function readFrontierBook(r:any):FrontierBook|undefined{if(!r||typeof r!=='object')return;const ids=(v:any):FrontierSite[]=>[...new Set<FrontierSite>((Array.isArray(v)?v:[]).filter((s:any)=>s==='ironreach'||frontierSites.some(p=>p.id===s)))];return {clueAt:Number.isSafeInteger(r.clueAt)&&r.clueAt>0?r.clueAt:0,acceptedAt:Number.isSafeInteger(r.acceptedAt)&&r.acceptedAt>0?r.acceptedAt:0,reportedAt:Number.isSafeInteger(r.reportedAt)&&r.reportedAt>0?r.reportedAt:0,chartedAt:Number.isSafeInteger(r.chartedAt)&&r.chartedAt>0?r.chartedAt:0,sites:ids(r.sites),opened:ids(r.opened),trips:(Array.isArray(r.trips)?r.trips:[]).slice(-8).flatMap((t:any)=>typeof t.key==='string'&&t.key.length<=60&&Number.isSafeInteger(t.at)&&t.at>0?[{key:t.key,at:t.at}]:[])};}
export const frontierRegion=(x:number,z:number)=>Math.abs(x-elderwild.x)<elderwild.rx+12&&Math.abs(z-elderwild.z)<elderwild.rz+12;
export function frontierEdge(x:number,z:number){const dx=(x-elderwild.x)/elderwild.rx,dz=(z-elderwild.z)/elderwild.rz,a=Math.atan2(dz,dx);return Math.hypot(dx,dz)/(1+.035*Math.sin(a*7)+.025*Math.cos(a*11));}
export function frontierHeight(x:number,z:number){const camp=Math.hypot(x-frontierCamp.x,z-frontierCamp.z);if(camp<30)return 10;const ridge=24*Math.exp(-(((x-1460)/110)**2+((z+60)/100)**2))+24*Math.exp(-(((x-1360)/85)**2+((z+145)/60)**2)),h=12+ridge+Math.sin(x*.025)*2.5+Math.cos(z*.037)*2;return 10+(h-10)*Math.max(0,Math.min(1,(camp-30)/35));}
export const frontierWalkable=(x:number,z:number)=>frontierRegion(x,z)&&frontierEdge(x,z)<.945&&![[1080,7,9,8],[1095,29,7,6],[1350,96,8,8],[1370,96,8,8],[1484,-83,10,10],[1516,-83,10,10],[1500,-100,30,4]].some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2+.3&&Math.abs(z-cz)<d/2+.3);
export const frontierAirspace=(x:number,z:number)=>x>=730&&x<=1650&&z>=-270&&z<=270;
export const frontierFoes=[
 {x:1191,z:-53,kind:'wolf',health:115},{x:1208,z:-62,kind:'wolf',health:115},{x:1212,z:-41,kind:'boar',health:155},
 {x:1349,z:80,kind:'patrol',health:180},{x:1366,z:76,kind:'lookout',health:110},{x:1373,z:91,kind:'goblin',health:130},
 {x:1490,z:-64,kind:'patrol',health:240},{x:1509,z:-82,kind:'lookout',health:150},{x:1516,z:-59,kind:'patrol',health:240}
] as const;
export const frontierFoeAt=(p:{x:number;z:number})=>frontierFoes.find(f=>Math.hypot(f.x-p.x,f.z-p.z)<.1);

export function frontierJourneyPoint(site:string,fraction:number){const route:{x:number;z:number}[]=site==='stonevein'?[frontierCamp,{x:1140,z:105},frontierSites[4]]:[frontierCamp,{x:1125,z:5},{x:1160,z:-40},frontierSites[1]];if(['old-watch','crownroot'].includes(site))route.push({x:1280,z:-10},frontierSites[2]);if(site==='crownroot')route.push({x:1430,z:40},frontierSites[3]);const lengths=route.slice(1).map((p,i)=>Math.hypot(p.x-route[i].x,p.z-route[i].z)),total=lengths.reduce((a,b)=>a+b,0);let left=Math.max(0,Math.min(1,fraction))*total;for(let i=0;i<lengths.length;i++){if(left<=lengths[i]){const t=left/Math.max(.001,lengths[i]);return {x:route[i].x+(route[i+1].x-route[i].x)*t,z:route[i].z+(route[i+1].z-route[i].z)*t,heading:Math.atan2(route[i+1].x-route[i].x,route[i+1].z-route[i].z)*180/Math.PI};}left-=lengths[i];}return {...route.at(-1)!,heading:0};}

export function frontierStory(f?:FrontierBook){
 if(f?.reportedAt)return {stage:'complete',title:'The lost expedition recovered',text:'Your report is home. Crownroot Keep is now marked for a deeper expedition.'};
 if(!f?.acceptedAt)return {stage:'rumour',title:'The missing Elderwild expedition',text:'An expedition vanished near Old Watch. Accept the rumour at your Guild, then commission a survey or fly to the landing.'};
 if(!f.sites.includes('fangwood')||!f.clueAt)return {stage:'trail',title:'Find the expedition’s trail',text:'Inspect the abandoned trail marker at Fangwood. From camp, take the forest trail or the southern bypass.'};
 if(!f.opened.includes('old-watch'))return {stage:'cache',title:'Recover the Old Watch cache',text:'The marker points to Old Watch. Defeat the guards, then open the expedition cache at the tower.'};
 return {stage:'return',title:'Bring the expedition report home',text:'Return to Landing Camp and board the airship to Hearthgate, then your kingdom. Report at your Adventurers’ Guild.'};
}

export const isFrontierTarget=(id:string)=>id===elderwild.id||id===ironreach.id;
