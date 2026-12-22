import {kingdomPersonality} from './kingdom-personality';
import {projectComplete} from './island-planning';
import type {IslandDevelopment} from './island-development';
import type {NpcPersonality} from './npc-decisions';
import {visitorAttractions} from './visitor-attractions';
export const visitorPreferences=['shopping','safety','company','adventure'] as const;
export type VisitorPreference=typeof visitorPreferences[number];
export const preferenceLabels:Record<VisitorPreference,{emoji:string;name:string;reason:string}>={shopping:{emoji:'🛍️',name:'Shopping',reason:'stocked, fairly priced shops'},safety:{emoji:'🛡️',name:'Safety',reason:'a safe, well-kept island'},company:{emoji:'💬',name:'Good company',reason:'welcoming places to eat and meet'},adventure:{emoji:'⚔️',name:'Adventure',reason:'equipment and Guild opportunities'}};
export const isVisitorPreference=(v:unknown):v is VisitorPreference=>visitorPreferences.includes(v as VisitorPreference);
/** Names keep a stable preference across visits, saves and islands. */
export function namedVisitorPreference(name:string):VisitorPreference{let hash=2166136261;for(const c of name)hash=Math.imul(hash^c.charCodeAt(0),16777619);return visitorPreferences[(hash>>>0)%visitorPreferences.length];}
export function residentVisitorPreference(p:NpcPersonality):VisitorPreference{return p.caution>=70?'safety':p.curiosity+p.ambition>=145?'adventure':p.sociability>=65?'company':'shopping';}
/** Culture only tips an already-real attraction; cards never create shops, safety or stock. */
export function visitorPreferenceFit(d:IslandDevelopment,p:VisitorPreference,at:number){
 const a=visitorAttractions(d,at),built=(id:string)=>d.projects.some(v=>v.id===id&&projectComplete(v)&&v.builtAt>0&&v.builtAt<=at),shops=d.projects.filter(v=>projectComplete(v)&&v.builtAt>0&&v.builtAt<=at&&['kitchen','bakery','tavern','tailor','blacksmith','potions'].includes(v.id)&&d.visitors.shelves[v.id as keyof typeof d.visitors.shelves]?.stock>0&&d.visitors.shelves[v.id as keyof typeof d.visitors.shelves].stockedAt<=at).length,cards=d.steward.cards??[];
 const base=p==='shopping'?Math.min(80,shops*20):p==='safety'?a.safe:p==='company'?Math.min(100,a.amenities*12+(a.welcoming?40:0)):a.equipped?60+(built('adventurers-guild')?30:0):0;
 const cultural=p==='shopping'?shops>0&&cards.includes('trade-builds-bridges'):p==='safety'?a.safe>=70&&built('guard-post')&&cards.includes('strength-protects'):p==='company'?a.welcoming&&cards.includes('no-one-left-behind'):a.equipped&&built('adventurers-guild')&&cards.includes('fortune-favours-bold');
 const traits=Object.fromEntries(kingdomPersonality(d,at).map(t=>[t.id,t.score])),earned=base<=0?0:p==='shopping'?traits.mercantile*.06:p==='company'||p==='safety'?traits.kind*.08-traits.aggressive*.12:traits.aggressive*.04+traits.scholarly*.04;
 return Math.max(0,Math.min(100,base+(cultural?5:0)+earned));
}
