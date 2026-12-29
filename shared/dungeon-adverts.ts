import {dungeonRoomReason} from './dungeon-room-plan';
import {dungeonPreview,type DungeonPreview} from './dungeon-preview';
import {readDungeonFinale,type DungeonFinale} from './dungeon-finale';
import {assessQuestRank,kingdomQuestLicence,rankAllows,isQuestRank,type QuestRank} from './quest-ranks';
import type {IslandDevelopment} from './island-development';
import {dungeonGateProject} from './kingdom-dungeon';
import {dungeonRisks,dungeonSnapshot,type DungeonRisk} from './kingdom-dungeon-model';
import {islandProjectEntrance} from './island-planning';

export type DungeonAdvert={preview?:DungeonPreview;finale?:DungeonFinale;bounty?:{id:number;reward:number};questRank?:QuestRank;licenceRank?:QuestRank;id:string;name:string;owner:string;revision:number;level:number;risk:DungeonRisk;fee:number;share:number;gold:number;netGold:number;scrap:number;rare:number;slots:number;condition:number;instability:number;custom:boolean;point:{x:number;z:number}};
/** Only real public terms. No treasury, keys, inventory, layout or private resident data. */
export function dungeonAdvert(id:string,name:string,owner:string,d:IslandDevelopment):DungeonAdvert|undefined{
 const g=d.dungeon,gate=dungeonGateProject(d),slots=4-g.runs.filter(r=>r.status==='active').length,s=dungeonSnapshot(g);
 if(dungeonRoomReason(g.rooms)||!g.advertise||!gate||!g.open||g.condition<=0||g.instability>=100||slots<=0||d.economy.treasury+g.fee<s.cost||d.economy.treasury+g.fee>4294967295)return;
 const questRank=assessQuestRank({kind:'dungeon',level:s.level,risk:s.risk}),licence=kingdomQuestLicence(d);if(!rankAllows(licence.rank,questRank))return;const gold=s.gold-Math.floor(s.gold*s.share/100);return {preview:dungeonPreview(s),finale:readDungeonFinale(s.finale),...(g.contract?.status==='open'?{bounty:{id:g.contract.id,reward:g.contract.reward}}:{}),questRank,licenceRank:licence.rank,id,name:name.slice(0,60),owner:owner.slice(0,40),revision:g.revision,level:g.level,risk:g.risk,fee:g.fee,share:g.share,gold,netGold:gold+(g.contract?.status==='open'?g.contract.reward:0)-g.fee,scrap:s.scrap,rare:s.rare,slots,condition:g.condition,instability:g.instability,custom:g.layout.some(p=>!p.stored),point:islandProjectEntrance(gate)};
}
export type DungeonAdvertSnapshot={at:number;rows:DungeonAdvert[]};
export type DungeonAdvertPage={ok:true;at:number;total:number;matches:number;page:number;pages:number;rows:DungeonAdvert[]};
export function dungeonAdvertPage(snapshot:DungeonAdvertSnapshot,payload:unknown):DungeonAdvertPage{
 const p=payload as any,q=typeof p?.search==='string'?p.search.trim().toLocaleLowerCase().slice(0,60):'',risk=dungeonRisks.some(r=>r.id===p?.risk)?p.risk:undefined,rows=snapshot.rows.filter(r=>(!q||(r.name+' '+r.owner).toLocaleLowerCase().includes(q))&&(!risk||r.risk===risk)&&(!p?.freeOnly||r.fee===0)).slice();
 rows.sort(p?.sort==='fee'?(a,b)=>a.fee-b.fee||a.id.localeCompare(b.id):p?.sort==='level'?(a,b)=>a.level-b.level||a.id.localeCompare(b.id):(a,b)=>b.netGold-a.netGold||a.fee-b.fee||a.id.localeCompare(b.id));
 const ranked=isQuestRank(p?.rank)?rows.filter(r=>(r.questRank??assessQuestRank({kind:'dungeon',level:r.level,risk:r.risk}))===p.rank):rows;rows.splice(0,rows.length,...ranked);const pages=Math.max(1,Math.ceil(rows.length/20)),page=Math.min(pages-1,Math.max(0,Number.isSafeInteger(p?.page)?p.page:0));return {ok:true,at:snapshot.at,total:snapshot.rows.length,matches:rows.length,page,pages,rows:rows.slice(page*20,page*20+20)};
}
