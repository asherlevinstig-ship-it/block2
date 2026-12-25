import type {IslandDevelopment} from './island-development';
import type {NpcPersonality} from './npc-decisions';
import {hasIslandBuilding} from './island-planning';
import {settlementQuality} from './settlement-quality';
import {settlementWagesFunded} from './shopper-settlement';
import {defenceReadiness} from './kingdom-defence';
import {settlementAttractionLabels,settlementAttractionReasons,type SettlementAttraction} from './settlement-attraction-model';

/** Current services, not card bonuses or lifetime sales. Existing settlement gates still apply. */
export function settlementAttractionOptions(d:IslandDevelopment,at:number){
 const cards=d.steward.cards??[],q=settlementQuality(d,at);
 if(!d.steward.enabled||d.population.workforce?.enabled===false||q.food<60||q.work<55||!settlementWagesFunded(d,'build')||!hasIslandBuilding(d,'kitchen')&&!hasIslandBuilding(d,'bakery'))return [];
 const kinds:SettlementAttraction[]=[];
 const sale=d.visitors.receipts.some(r=>r.outcome==='bought'&&r.gold>0&&r.at<=at&&at-r.at<=1200000&&hasIslandBuilding(d,r.store));
 const stock=d.projects.some(p=>hasIslandBuilding(d,p.id)&&p.builtAt<=at&&['kitchen','bakery','tailor','blacksmith','potions','tavern'].includes(p.id)&&d.visitors.shelves[p.id as keyof typeof d.visitors.shelves]?.stock>0);
 if(cards.includes('trade-builds-bridges')&&hasIslandBuilding(d,'airship-dock')&&sale&&stock)kinds.push('trade');
 if(cards.includes('strength-protects')&&q.safety>=85&&defenceReadiness(d,at).ready>0)kinds.push('safety');
 const sharedLife=d.friendships.bonds.some(b=>b.score>=20)||d.visitors.receipts.some(r=>r.store==='tavern'&&r.outcome==='bought'&&r.gold>0&&r.at<=at&&at-r.at<=1200000);
 const neighbours=d.residents.filter((w,i)=>w.present&&d.cottages[i]?.builtAt>0&&w.migration!=='departing'&&w.happiness>=75&&w.hunger>=60);
 if(cards.some(c=>c==='everyone-has-a-home'||c==='no-one-left-behind'||c==='our-island-our-future')&&q.comfort>=60&&q.company>=55&&sharedLife&&neighbours.length>=2&&(hasIslandBuilding(d,'tavern')||hasIslandBuilding(d,'school')))kinds.push('community');
 return kinds;
}
/** Stable personalities get a soft preference; no applicant is rewritten into a role. */
export function settlementAttractionFit(kind:SettlementAttraction,p:NpcPersonality){return kind==='trade'?(p.ambition+p.sociability)/200:kind==='safety'?p.caution/100:(p.generosity+p.sociability)/200;}
export function chooseSettlementAttraction(d:IslandDevelopment,at:number,p:NpcPersonality){
 return settlementAttractionOptions(d,at).sort((a,b)=>settlementAttractionFit(b,p)-settlementAttractionFit(a,p)||a.localeCompare(b))[0];
}
export function settlementAttractionView(d:IslandDevelopment,at:number){
 const v=d.population.visit;if(!v?.attraction||v.outcome==='declined'||v.outcome==='leaving'||at<v.startAt||at>v.endAt+600000)return;
 const arrived=v.outcome==='accepted'&&at>=v.endAt,people=(d.population.citizens??[]).filter(c=>c.home===v.home&&c.joinedAt===v.decideAt);
 const jobs=arrived?people.flatMap(c=>c.work?.job&&c.work.job!=='rest'?[{name:c.name,job:c.work.job}]:[]):[];
 return {label:settlementAttractionLabels[v.attraction],reason:v.outcome==='accepted'?settlementAttractionReasons[v.attraction]:'They are visiting for '+settlementAttractionLabels[v.attraction].toLowerCase()+'.',names:(v.guests??[]).join(' & '),home:v.home,arrived,jobs,ready:settlementAttractionOptions(d,at).includes(v.attraction)};
}
