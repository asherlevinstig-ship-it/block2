import type {IslandDevelopment} from './island-development';
export type TradePartner={id:string;name:string;deliveries:number;score:number;lastWindow:number;lastAt:number;help?:{count:number;at:number;window:number;kind:'supplied'|'defended'|'cleared'|'escorted'|'delved'}};
const validId=(id:unknown):id is string=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id);
const n=(v:unknown,max=Number.MAX_SAFE_INTEGER)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?Math.min(max,v):0;
export function readTradePartners(raw:unknown):TradePartner[]|undefined{
 if(!Array.isArray(raw))return;const seen=new Set<string>();
 return raw.slice(-12).flatMap((r:any)=>{if(!validId(r?.id)||seen.has(r.id)||!n(r.lastAt))return [];const help=r.help&&['supplied','defended','cleared','escorted','delved'].includes(r.help.kind)&&n(r.help.count)&&n(r.help.at)&&r.help.at<=r.lastAt&&r.help.window===Math.floor(r.help.at/300000)?{count:n(r.help.count,1000000),at:r.help.at,window:r.help.window,kind:r.help.kind as 'supplied'|'defended'|'cleared'|'escorted'|'delved'}:undefined,deliveries=n(r.deliveries,1000000);if(!deliveries&&!help)return [];seen.add(r.id);return [{id:r.id,name:typeof r.name==='string'?r.name.slice(0,80):'Kingdom',deliveries,score:n(r.score,100),lastWindow:deliveries?n(r.lastWindow):-1,lastAt:n(r.lastAt),...(help?{help}:{})}];});
}
/** Only called with a committed arrival draft, never at dispatch or when viewing a request. */
export function recordTradeTrust(d:IslandDevelopment,id:string,name:string,at:number){
 if(!validId(id)||!Number.isSafeInteger(at)||at<=0)return false;
 const window=Math.floor(at/300000),partners=d.tradePartners??[],old=partners.find(v=>v.id===id);if(old&&(at<old.lastAt||window<=old.lastWindow))return false;
 const next:TradePartner={...old,id,name:name.slice(0,80),deliveries:Math.min(1000000,(old?.deliveries??0)+1),score:Math.min(100,(old?.score??0)+5),lastWindow:window,lastAt:at};
 d.tradePartners=[...partners.filter(v=>v.id!==id),next].slice(-12);return true;
}
/** Recipient remembers completed help. Same-window repeats cannot farm trust. */
export function recordAidTrust(d:IslandDevelopment,id:string,name:string,kind:'supplied'|'defended'|'cleared'|'escorted'|'delved',at:number){
 if(!validId(id)||!['supplied','defended','cleared','escorted','delved'].includes(kind)||!Number.isSafeInteger(at)||at<=0)return false;
 const window=Math.floor(at/300000),partners=d.tradePartners??[],old=partners.find(v=>v.id===id);if(old&&(at<old.lastAt||window<=(old.help?.window??-1)))return false;
 const next:TradePartner={...old,id,name:name.slice(0,80),deliveries:old?.deliveries??0,score:Math.min(100,(old?.score??0)+8),lastWindow:old?.lastWindow??-1,lastAt:at,help:{count:Math.min(1000000,(old?.help?.count??0)+1),at,window,kind}};
 d.tradePartners=[...partners.filter(v=>v.id!==id),next].slice(-12);return true;
}
export function tradePartnerRank(score:number){return score>=60?'Trusted partner':score>=25?'Trading partner':'New trade link';}
export function tradePartnerTrust(d:IslandDevelopment,id:string){return d.tradePartners?.find(v=>v.id===id)?.score??0;}
/** Our opinion, never a claim about a human ruler's feelings or consent. */
export function kingdomRelationship(d:IslandDevelopment,id:string,at=Date.now()){
 const p=d.tradePartners?.find(v=>v.id===id&&v.lastAt<=at),score=p?.score??0;
 return {id,name:p?.name??'Kingdom',score,emoji:score>=25?'🤝':score>0?'🌱':'◇',title:score>=60?'We trust them':score>=25?'Trust is growing':score>0?'Getting acquainted':'No shared history',reason:p?.help&&p.help.at<=at&&p.help.at===p.lastAt?(p.help.kind==='defended'?'They helped defend our outpost.':p.help.kind==='cleared'?'They helped clear our quarry.':p.help.kind==='escorted'?'They protected a supply shipment.':p.help.kind==='delved'?'We completed a dungeon together.':'They delivered supplies when we needed them.'):p?.deliveries?'We completed reliable trade deliveries together.':'Complete trade or help each other to build trust.'};
}
export function kingdomAllianceSuggestion(d:IslandDevelopment,at=Date.now()){
 if(!d.steward.enabled||!d.hall.builtAt)return;
 const p=(d.tradePartners??[]).filter(p=>/^[a-f0-9]{24}$/.test(p.id)&&p.id!==d.kingdom.publicId&&p.lastAt<=at&&p.score>=25&&p.deliveries+(p.help?.count??0)>=3&&!d.alliances.allies.some(a=>a.id===p.id)&&!d.alliances.invitations.some(i=>i.id===p.id&&i.expiresAt>at)).sort((a,b)=>b.score-a.score||b.lastAt-a.lastAt||a.id.localeCompare(b.id))[0];
 return p?kingdomRelationship(d,p.id,at):undefined;
}
