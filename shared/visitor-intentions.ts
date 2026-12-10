import {craftShopInterest} from './kingdom-craft-specialities';
import {publicKingdomIdentity} from './kingdom-identity';
import type {IslandDevelopment} from './island-development';
export const visitReasons=['trade','returning','stocked','landmark','reputation','capital','trading','crafting','haven','fortress','speciality'] as const;
export type VisitReason=typeof visitReasons[number];
export const visitLeisure=['none','sit','eat','explore'] as const;
export type VisitLeisure=typeof visitLeisure[number];
export const capitalGuestNames=['Ada','Fen','Tobin','Esme','Joss','Nia','Oren','Lark'];
export const visitReasonText:Record<VisitReason,string>={trade:'Came after reliable deliveries of related goods',speciality:'Came for your earned craft speciality',returning:'Returned after a good visit',stocked:'Came for stocked, fairly priced shops',landmark:'Came to see your public landmarks',reputation:'Attracted by your kingdom’s reputation',capital:'Came to explore and shop',trading:'Came for your Trading Hub',crafting:'Came for your Crafting Kingdom',haven:'Came for your Welcoming Haven',fortress:'Came for your Fortress Kingdom'};
/** Bounded recent memories, never names copied from player purchases. */
export function visitorMemories(d:IslandDevelopment,at:number){const latest=new Map<string,(typeof d.visitors.receipts)[number]>();for(const r of d.visitors.receipts)if(r.at<=at&&at-r.at<=1800000&&r.source==='capital'&&capitalGuestNames.includes(r.name))latest.set(r.name,r);return [...latest.values()];}
export function visitorIntent(d:IslandDevelopment,id:number,store:string,at:number){const memories=visitorMemories(d,at),happy=memories.filter(r=>r.outcome==='bought'),returning=id%3===0&&happy.length>0,cooling=new Set(memories.filter(r=>r.outcome!=='bought'&&at-r.at<300000).map(r=>r.name)),fresh=capitalGuestNames.filter(n=>!cooling.has(n)),names=fresh.length?fresh:capitalGuestNames,name=returning?happy[Math.floor(id/3)%happy.length].name:names[id%names.length],s=d.visitors.shelves[store as keyof typeof d.visitors.shelves],usual={tavern:3,bakery:6,blacksmith:14,tailor:18,potions:12,kitchen:5}[store],decor=d.decor.filter(p=>p.placedAt<=at),bench=decor.some(p=>p.kind==='bench'||p.kind==='heartwood-bench'||p.kind==='oak-bench'||p.kind==='royal-bench'||p.kind==='residents-square'),landmark=decor.some(p=>p.kind==='fountain'||p.kind==='statue');
 const identity=publicKingdomIdentity(d,at);const reason:VisitReason=returning?'returning':craftShopInterest(d,store,at)>0?'speciality':identity?identity.id:s?.stock&&s.stockedAt<=at&&usual&&s.price<=usual?'stocked':landmark?'landmark':d.kingdom.reputation>=70?'reputation':'capital';
 const leisure:VisitLeisure=(store==='kitchen'||store==='bakery'||store==='tavern')&&bench?'eat':bench&&(id%3!==1||!landmark)?'sit':landmark?'explore':'none';
 return {name,reason,leisure,...(returning?{returning:true as const}:{})};}
