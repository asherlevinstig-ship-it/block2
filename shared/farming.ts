import {playerFamiliarHelp} from './familiar-help';
import {transforming} from './transformation-model';
import {familiarPerk,wolfForm} from './familiar-model';
export const farmBeds=Array.from({length:6},(_,i)=>({id:String(i),x:32+(i%2)*4,z:13+Math.floor(i/2)*4}));
export const farmStand={x:29,z:17};
export const crops=[{id:'wheat',name:'Wheat',level:1,time:120000,xp:5,value:3,color:'#d8bc58'},{id:'carrot',name:'Carrots',level:3,time:300000,xp:12,value:7,color:'#df883f'}] as const;
export type CropId=typeof crops[number]['id'];
export type FarmBook={xp:number;seeds:Record<CropId,number>;produce:Record<CropId,number>;plots:Record<string,{crop:CropId;plantedAt:number}>};
export type Farmer={powers?:string;combatLoot?:string;x:number;z:number;health:number;rideMode:string;castAt:number;woodcutTree?:string;swingAt?:number;hitAt?:number;dodgeAt?:number;pvpAt?:number;gold:number;farming?:number;farmState?:string};
const count=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1000000,Math.floor(v))):0;
export const farmingLevel=(xp=0)=>1+Math.floor(Math.sqrt(Math.max(0,Math.min(4294967295,xp))/25));
export const farmingNext=(xp=0)=>25*farmingLevel(xp)**2;
export function readFarm(raw?:string):FarmBook{const b:FarmBook={xp:0,seeds:{wheat:6,carrot:0},produce:{wheat:0,carrot:0},plots:{}};if(!raw)return b;try{const r=JSON.parse(raw);if(!r||typeof r!=='object')return b;b.xp=typeof r.xp==='number'&&Number.isFinite(r.xp)?Math.max(0,Math.min(4294967295,Math.floor(r.xp))):0;for(const c of crops){b.seeds[c.id]=count(r.seeds?.[c.id]);b.produce[c.id]=count(r.produce?.[c.id]);}for(const bed of farmBeds){const p=r.plots?.[bed.id];if(p&&crops.some(c=>c.id===p.crop)&&typeof p.plantedAt==='number'&&Number.isFinite(p.plantedAt)&&p.plantedAt>0)b.plots[bed.id]={crop:p.crop,plantedAt:Math.min(Number.MAX_SAFE_INTEGER,Math.floor(p.plantedAt))};}}catch{}return b;}
export function readFarmFor(h:{combatLoot?:string;farmState?:string}){try{const raw=JSON.parse(h.combatLoot??'null');if(raw?.farm)return readFarm(JSON.stringify(raw.farm));}catch{}return readFarm(h.farmState);}
export function nearFarm(h:{x:number;z:number}){return Math.hypot(h.x-farmStand.x,h.z-farmStand.z)<4||farmBeds.some(b=>Math.hypot(h.x-b.x,h.z-b.z)<3.2);}
export function farmAction(h:Farmer,payload:unknown,now=Date.now()){
 const p=payload as {action?:unknown;crop?:unknown;bed?:unknown};const fail=(message:string)=>({ok:false,message});if(!p||typeof p!=='object')return fail('Choose a farming action.');
 if(!nearFarm(h))return fail('Visit the Hearthgate allotment, east of the town gate.');
 if(transforming(h,now)||wolfForm(h,now)||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||[h.hitAt,h.swingAt,h.dodgeAt,h.pvpAt].some(t=>!!t&&now-t!<2500))return fail('Finish your activity or fight, and dismount before farming.');
 const b=readFarmFor(h),level=farmingLevel(b.xp||h.farming);let message='';
 if(p.action==='buy'){const c=crops.find(c=>c.id===p.crop);if(!c)return fail('Choose a seed.');if(level<c.level)return fail(c.name+' requires Farming level '+c.level+'.');if(h.gold<5)return fail('Five seeds cost 5 gold.');if(b.seeds[c.id]>999995)return fail('Your seed bag is full.');h.gold-=5;b.seeds[c.id]+=5;message='+5 '+c.name+' seeds · −5 gold';}
 else if(p.action==='sell'){const total=crops.reduce((n,c)=>n+b.produce[c.id]*(c.value+(familiarPerk(h,'fox')?1:0)),0),space=65535-h.gold;if(!total)return fail('Harvest some crops first.');if(total>space)return fail('Your gold purse is full. Make room before selling.');h.gold+=total;for(const c of crops)b.produce[c.id]=0;message='Produce sold · +'+total+' gold';}
 else {const bed=farmBeds.find(v=>v.id===p.bed);if(!bed)return fail('Choose a planting bed.');if(Math.hypot(h.x-bed.x,h.z-bed.z)>=3.2)return fail('Walk closer to that planting bed.');const plot=b.plots[bed.id];
 if(p.action==='plant'){const c=crops.find(c=>c.id===p.crop);if(!c)return fail('Choose a seed.');if(plot)return fail('This bed is already planted.');if(level<c.level)return fail(c.name+' requires Farming level '+c.level+'.');if(!b.seeds[c.id])return fail('Buy more seeds at the allotment.');b.seeds[c.id]--;b.plots[bed.id]={crop:c.id,plantedAt:now};message=c.name+' planted · grows in '+Math.round(c.time/60000)+' minutes, including offline.';}
 else if(p.action==='harvest'){if(!plot)return fail('Plant a seed in this bed first.');const c=crops.find(c=>c.id===plot.crop)!;if(now-plot.plantedAt<c.time)return fail('Still growing · '+Math.ceil((c.time-now+plot.plantedAt)/1000)+'s remaining.');const baseYield=2+Math.min(3,Math.floor((level-1)/3));let yieldCount=baseYield;if(b.produce[c.id]+baseYield>1000000)return fail('Sell some produce before harvesting.');yieldCount+=playerFamiliarHelp(h,'stag','harvest','bed:'+bed.id+':'+plot.plantedAt,now,1000000-b.produce[c.id]-baseYield,bed);b.produce[c.id]+=yieldCount;delete b.plots[bed.id];const earned=c.xp+(familiarPerk(h,'stag')?1:0);h.farming=b.xp=Math.min(4294967295,(b.xp||h.farming||0)+earned);message='Harvest! +'+yieldCount+' '+c.name+' · +'+earned+' Farming XP'+(farmingLevel(h.farming)>level?' · Farming level '+farmingLevel(h.farming)+'!':'');}
 else return fail('Choose plant, harvest, buy or sell.');}
 h.farmState=JSON.stringify(b);if(typeof h.combatLoot==='string'){let raw:Record<string,unknown>={version:1};try{const parsed=JSON.parse(h.combatLoot);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))raw=parsed;}catch{}raw.version=1;raw.farm=b;h.combatLoot=JSON.stringify(raw);}return {ok:true,message};
}
