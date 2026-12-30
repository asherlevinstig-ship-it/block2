import {regularLevel,regularRank} from './dungeon-regulars';
import {dungeonVisitorStatus} from './dungeon-visitor-model';
import type {KingdomDungeon} from './kingdom-dungeon-model';
import {dungeonRoomSockets,dungeonRoomLinks,type DungeonRoomPlan} from './dungeon-room-plan';

export const dungeonResultAreas={entrance:'Entrance',nave:'Battle Hall',sanctum:'Boss Chamber',west:'Treasure Archive',east:'Battle Crypt',passage:'Entrance corridor','north-passage':'Boss corridor','west-passage':'Treasure corridor','east-passage':'Crypt corridor'} as const;
export type DungeonDefeat={area:keyof typeof dungeonResultAreas;count:number};
/** Old profiles keep an unknown location instead of acquiring guessed defeat data. */
export function readDungeonDefeats(raw:unknown):DungeonDefeat[]|undefined{
 if(!Array.isArray(raw))return;const out:DungeonDefeat[]=[];let remaining=16;
 for(const v of raw.slice(0,9)){if(!v||!Object.hasOwn(dungeonResultAreas,v.area)||!Number.isInteger(v.count)||v.count<1||v.count>16||out.some(p=>p.area===v.area))continue;const count=Math.min(remaining,v.count);if(!count)break;out.push({area:v.area,count});remaining-=count;}return out;
}
/** Called only by the server's combat defeat callback, before the hero respawns. */
export function captureDungeonDefeat(run:{build:boolean;ended:boolean;snapshot:{rooms?:DungeonRoomPlan};defeats?:DungeonDefeat[]},point:{x:number;z:number}){
 if(run.build||run.ended||!Number.isFinite(point.x)||!Number.isFinite(point.z))return;
 const p=run.snapshot.rooms,areas=[...dungeonRoomSockets.filter(s=>!p||p.rooms.includes(s.id)),...dungeonRoomLinks.filter(e=>!p||p.links.includes(e.id)&&p.rooms.includes(e.a)&&p.rooms.includes(e.b)).map(e=>e.area)];
 const area=areas.find(a=>Math.abs(point.x-a.x)<=a.w/2&&Math.abs(point.z-a.z)<=a.d/2)?.id as DungeonDefeat['area']|undefined;if(!area)return;
 const rows=run.defeats??=[];if(rows.reduce((n,v)=>n+v.count,0)>=16)return;const row=rows.find(v=>v.area===area);if(row)row.count++;else rows.push({area,count:1});
}
export function dungeonResults(g:KingdomDungeon,at=Date.now()){
 const sample=g.runs.filter(r=>r.status!=='active').sort((a,b)=>b.endedAt-a.endedAt||b.at-a.at).slice(0,5),clears=sample.filter(r=>r.status==='cleared').length,counts=new Map<DungeonDefeat['area'],number>();
 for(const r of sample)for(const v of readDungeonDefeats(r.defeats)??[])counts.set(v.area,(counts.get(v.area)??0)+v.count);
 const locations=[...counts].map(([area,count])=>({area,name:dungeonResultAreas[area],count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
 const trouble=locations[0];let suggestion='Let a few more adventurers try it.';
 if(!sample.length)suggestion=g.open?'Let your first visitors finish.':'Test your route, then open the gate.';
 else if(trouble)suggestion=trouble.area==='nave'?'Spread out the Battle Hall defenders.':trouble.area==='entrance'?'Give visitors a gentler entrance.':trouble.area==='sanctum'?'Try a gentler boss fight or smaller finale waves.':trouble.area==='west'?'Leave more room around the Archive hazards.':trouble.area==='east'?'Give visitors room to dodge the Crypt Champion.':'Keep corridor traps clear of the escape route.';
 else if(g.income<g.costs)suggestion='Check the entry fee against running costs.';
 else if(sample.some(r=>r.status==='failed'))suggestion='Walk your route and check the finale rules.';
 return {regulars:(g.regulars??[]).map(r=>({name:r.name,trait:r.trait,level:regularLevel(r),rank:regularRank(r),visits:r.visits,clears:r.clears,gear:r.gear,weapon:r.dungeonWeapon,shards:r.shards,note:r.note})),visitor:g.visitor?{name:g.visitor.name,status:dungeonVisitorStatus(g.visitor,at),note:g.visitor.note,fee:g.visitor.feePaid,gold:g.visitor.goldEarned,scrap:g.visitor.scrap,spent:g.visitor.shop?.paid??0}:undefined,stewardNote:g.management?.events.at(-1)?.text??'',sample:sample.length,clears,failed:sample.length-clears,active:g.runs.filter(r=>r.status==='active').length,locations,trouble,net:g.income-g.costs,income:g.income,costs:g.costs,suggestion,unlocatedFailures:sample.filter(r=>r.status==='failed'&&!r.defeats?.length).length,heldBounty:g.contract&&['open','reserved'].includes(g.contract.status)?g.contract.reward:0};
}
