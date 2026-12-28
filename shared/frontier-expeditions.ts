import {ironreach,ironreachDeposit} from './ironreach-layout';
import {newIronreachProgress,ironreachOre} from './ironreach-model';
import type {CitizenLife} from './citizen-life-model';
import {adventurerExpeditionBonus} from './adventurer-profile';
import {elderwild,frontierSites,type FrontierBook} from './frontier-model';
import {adventurerRank,type AdventurersGuild,type GuildMission} from './adventurers-guild-model';
export type FrontierPurpose='explore'|'hunt'|'loot';
export const frontierWorkMs=(kind:string)=>kind==='explore'?180000:kind==='hunt'?240000:300000;
export const frontierReturnWalkMs=180000;
export function frontierTerms(g:AdventurersGuild,purpose:unknown,siteId:unknown,xp:number,at:number,risk='adventurous'){
 const site=[...frontierSites,ironreachDeposit].find(s=>s.id===siteId),kind=purpose as FrontierPurpose;
 if(!['explore','hunt','loot'].includes(kind)||!site)return {reason:'Choose a frontier survey, hunt or loot search.'};
 if(kind==='explore')return {reason:'',site:site.id==='ironreach'?{...site,level:1,risk:'controlled' as const}:site.id==='stonevein'?site:frontierSites[0],gold:0,scrap:0,leather:0,chance:1,sabre:0};
 if(!g.frontier?.chartedAt&&site.id!=='ironreach')return {reason:'Survey Elderwild first to chart its landing site.'};
 if(!g.frontier?.sites.includes(site.id))return {reason:'Discover this location first through surveys, earlier expeditions or exploring in person.'};
 if(site.id==='ironreach'){if(kind!=='loot')return {reason:'Choose Survey or Recover iron for Ironreach.'};if(adventurerRank(xp).level<site.level)return {reason:'Train to Level 3 before facing the Ironreach sentinels.'};if(risk==='controlled')return {reason:'Ironreach needs an Adventurous risk ceiling.'};return {reason:'',site,gold:0,scrap:0,leather:0,chance:Math.min(.92,.68+xp*.002),sabre:0};}
 if(kind==='hunt'&&!['fangwood','stonevein'].includes(site.id)||kind==='loot'&&!['old-watch','crownroot'].includes(site.id))return {reason:'Hunt in Fangwood or search the guarded ruins for loot.'};
 if(adventurerRank(xp).level<site.level)return {reason:'This location needs a more experienced adventurer.'};
 if(risk==='controlled'&&site.risk!=='controlled')return {reason:'This location exceeds your Controlled risk ceiling.'};
 const last=g.frontier?.trips.find(t=>t.key===kind+':'+site.id),cooldown=kind==='hunt'?600000:3600000;
 if(last&&at<last.at+cooldown)return {reason:'This expedition site needs time to recover. Choose another activity.'};
 if(kind==='hunt'&&site.id==='stonevein')return {reason:'',site,gold:0,scrap:0,leather:0,chance:Math.min(.98,.8+xp*.002),sabre:0};
 const chance=Math.min(.95,Math.max(.3,(kind==='hunt'?.76:site.id==='old-watch'?.62:.48)+xp*.002));
 return {reason:'',site,gold:kind==='hunt'?18:site.id==='old-watch'?32:50,scrap:kind==='hunt'?1:site.id==='old-watch'?4:6,leather:kind==='hunt'?1:2,chance,sabre:kind==='loot'?.12:0};
}
export function resolveFrontierMission(g:AdventurersGuild,m:GuildMission,xp:number,life?:CitizenLife,bonus=adventurerExpeditionBonus(life)){
 const site=[...frontierSites,ironreachDeposit].find(s=>s.id===m.site)??frontierSites[0],terms=frontierTerms({...g,frontier:g.frontier?{...g.frontier,trips:[]}:undefined},m.kind,site.id,xp,m.resolveAt);
 if(terms.reason||!terms.site){m.success=false;m.result=terms.reason;return;}
 let h=2166136261;for(const c of m.id)h=Math.imul(h^c.charCodeAt(0),16777619);const roll=(h>>>0)/4294967296;
 m.fieldAttempt=m.kind!=='explore';m.success=roll<Math.min(m.kind==='explore'?1:.95,terms.chance+Math.max(0,Math.min(.17,bonus)));m.gold=m.success?terms.gold:0;m.scrap=m.success?terms.scrap:0;m.leather=m.success?terms.leather:0;m.sabre=m.success&&terms.sabre>0&&((h>>>8)%1000)/1000<terms.sabre?1:0;
 m.ore=m.success&&m.site==='ironreach'&&m.kind==='loot'?ironreachOre:0;
 m.result=m.success?m.site==='ironreach'?m.kind==='explore'?'Ironreach landing charted. A guarded iron seam is marked inland.':'Recovered 12 iron ore. Returning to the kingdom for resident equipment.':m.site==='stonevein'&&m.kind==='hunt'?'Camp raiders defeated. Brightstone mining can resume.':m.site==='stonevein'?'Recovered 18 Brightstone for the kingdom Quarry Yard. Returning by airship.':m.kind==='explore'?'Charted Elderwild Landing and the Fangwood hunting trail.':site.name+' expedition succeeded: '+m.gold+' gold, '+m.scrap+' Iron Scrap, '+m.leather+' Cured Leather'+(m.sabre?' and a Salvaged Sabre.':'.'):'The expedition retreated from '+site.name+' after a dangerous encounter. Recovery is needed.';
}
export function recordFrontierReturn(g:AdventurersGuild,m:GuildMission){
 const f:FrontierBook=g.frontier??={chartedAt:0,sites:[],opened:[],trips:[]};
 if(m.target===ironreach.id){if(m.success){if(!f.sites.includes('ironreach'))f.sites.push('ironreach');g.ironreach??=newIronreachProgress(m.returnAt);g.ironreach.discoveredAt||=m.returnAt;if(!g.discoveries.some(d=>d.id===ironreach.id))g.discoveries=[...g.discoveries,{id:ironreach.id,name:ironreach.name,at:m.returnAt,report:m.result??'Guarded iron seam discovered.'}].slice(-24);}const key=m.kind+':ironreach';f.trips=[...f.trips.filter(t=>t.key!==key),{key,at:m.returnAt}].slice(-8);return;}
 if(m.success){f.chartedAt||=m.returnAt;for(const id of m.site==='stonevein'?['landing','stonevein']:m.kind==='explore'?['landing','fangwood']:m.kind==='hunt'?['old-watch']:m.site==='old-watch'?['crownroot']:[]){const site=frontierSites.find(s=>s.id===id);if(site&&!f.sites.includes(site.id))f.sites.push(site.id);}}
 const key=m.kind+':'+m.site;f.trips=[...f.trips.filter(t=>t.key!==key),{key,at:m.returnAt}].slice(-8);
 if(m.kind==='explore'&&m.success&&!g.discoveries.some(d=>d.id===elderwild.id))g.discoveries=[...g.discoveries,{id:elderwild.id,name:elderwild.name,at:m.returnAt,report:m.result??'Frontier landing charted.'}].slice(-24);
}
