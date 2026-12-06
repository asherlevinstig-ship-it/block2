import {creatureStrikes,type CreatureStrike} from './enemy-pattern';
export const perceptionSources={fishing:{name:'Reading bites',xp:2},combat:{name:'Reading attacks',xp:2},gathering:{name:'Reading grain',xp:2},exploration:{name:'Discovering danger',xp:6}} as const;
export type PerceptionSource=keyof typeof perceptionSources;
export type InsightFocus='duelist'|'battlefield';
export const insightCounterGoal=20;
export const insightFocuses={duelist:{name:'Duelist’s Eye',description:'Read one opponent in depth. After evading its attack, see the attack type and expected next attack during recovery. The forecast follows its real attack cycle; it still needs a target and opportunity to attack again.'},battlefield:{name:'Battlefield Awareness',description:'Remember up to three different attackers you genuinely evaded. Each keeps its own expiry, recovery highlight and one-counter mastery credit. No additional range, damage or automatic targeting.'}} as const;
export type InsightReading={target:number;at:number;until:number;credited?:boolean;strike?:CreatureStrike;next?:CreatureStrike};
export type PerceptionProgress={xp:number;sources:Record<PerceptionSource,number>;last:Partial<Record<PerceptionSource,{at:number;token:string}>>;insight:boolean;insightAt:number;reading?:InsightReading;readings?:InsightReading[];insightCounters:number;insightFocus?:InsightFocus;insightFocusAt:number};
const sources=Object.keys(perceptionSources) as PerceptionSource[];
const n=(v:unknown,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
function readReading(r:any,forecast:boolean):InsightReading|undefined{if(!Number.isInteger(r?.target)||r.target<0||r.target>=1000||!Number.isSafeInteger(r.at)||r.at<=0||!Number.isSafeInteger(r.until)||r.until<=r.at||r.until-r.at>6000)return;return {target:r.target,at:r.at,until:r.until,...(r.credited===true?{credited:true}:{}),...(forecast&&creatureStrikes.includes(r.strike)?{strike:r.strike}:{}),...(forecast&&creatureStrikes.includes(r.next)?{next:r.next}:{})};}
export function readPerception(raw?:any):PerceptionProgress{
 const b:PerceptionProgress={xp:n(raw?.xp,40000),sources:{fishing:0,combat:0,gathering:0,exploration:0},last:{},insight:false,insightAt:0,insightCounters:0,insightFocusAt:0};
 for(const id of sources){b.sources[id]=n(raw?.sources?.[id],1e8);const p=raw?.last?.[id];if(typeof p?.token==='string'&&p.token.length<=100&&n(p.at,Number.MAX_SAFE_INTEGER)>0)b.last[id]={at:n(p.at,Number.MAX_SAFE_INTEGER),token:p.token};}
 if(raw?.insight===true&&perceptionLevel(b.xp)>=3&&b.sources.combat>=8){
  b.insight=true;b.insightAt=n(raw.insightAt,Number.MAX_SAFE_INTEGER);b.insightCounters=n(raw.insightCounters,1e8);
  if(b.insightCounters>=insightCounterGoal&&(raw.insightFocus==='duelist'||raw.insightFocus==='battlefield')){b.insightFocus=raw.insightFocus;b.insightFocusAt=n(raw.insightFocusAt,Number.MAX_SAFE_INTEGER);}
  if(b.insightFocus==='battlefield'){
   const readings=[raw.reading,...(Array.isArray(raw.readings)?raw.readings.slice(0,3):[])].map(r=>readReading(r,false)).filter((r):r is InsightReading=>!!r).sort((a,b)=>b.at-a.at);
   b.readings=[];for(const r of readings)if(!b.readings.some(p=>p.target===r.target)&&b.readings.length<3)b.readings.push(r);b.reading=b.readings[0];
  }else b.reading=readReading(raw.reading,b.insightFocus==='duelist');
 }
 return b;
}
export const perceptionLevel=(xp:number)=>Math.min(100,Math.floor(Math.sqrt(Math.max(0,Math.min(40000,Number.isFinite(xp)?xp:0))/4)));
export const insightEvolutionReady=(b:PerceptionProgress)=>b.insight&&b.insightCounters>=insightCounterGoal&&!b.insightFocus;
export const battleInsightReady=(b:PerceptionProgress)=>!b.insight&&perceptionLevel(b.xp)>=3&&b.sources.combat>=8;
export const battleInsightDescription='After you evade a real creature attack, read that creature’s next recovery opening. The latest dodged creature is highlighted only during its actual recovery, within your awareness range and a clear path. No extra hotkey, automatic dodge, armour bypass or damage bonus.';
export function trainPerception(b:PerceptionProgress,source:PerceptionSource,token:string,now:number){const previous=b.last[source];if(!Object.hasOwn(perceptionSources,source)||!Number.isSafeInteger(now)||now<=0||!token||token.length>100||b.xp>=40000||previous&&(previous.token===token||source!=='exploration'&&now-previous.at<2000))return false;b.last[source]={at:now,token};b.xp=Math.min(40000,b.xp+perceptionSources[source].xp);b.sources[source]=Math.min(1e8,b.sources[source]+1);return true;}

export function insightDescription(p:PerceptionProgress){return p.insightFocus?insightFocuses[p.insightFocus].description:battleInsightDescription;}
