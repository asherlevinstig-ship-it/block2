import {buildingUpgradeNotice} from './steward-building-upgrades';
import {newcomerWorkNotice} from './newcomer-work-notice';
import {kingdomGrowthNotice} from './kingdom-growth-notice';
import {hasIslandBuilding} from './island-planning';
import type {IslandDevelopment} from './island-development';
import {householdGuestNames} from './household-settlement';
export const householdNoticeDuration=8000;
/** Result banners are brief events. Saved inspection/departure animation may continue independently. */
export function householdNotice(d:IslandDevelopment,now:number){const upgrade=buildingUpgradeNotice(d,now);if(upgrade)return upgrade;const growth=kingdomGrowthNotice(d,now);if(growth)return growth;const job=newcomerWorkNotice(d,now);if(job)return job;const p=d.population,v=[p.leaving,p.visit].find(v=>v&&now>=v.startAt&&now<v.endAt);if(v){const at=v.outcome==='leaving'||v.outcome==='visiting'?v.startAt:v.decideAt;if(now>=at&&now<at+householdNoticeDuration){if(d.steward.enabled&&v.outcome==='accepted')return;if(v.outcome==='declined'&&(v.reason==='We need a working Kitchen before we can settle.'&&hasIslandBuilding(d,'kitchen')||v.reason==='Food prices exceed our 7 gold meal budget.'&&d.visitors.shelves.kitchen.price<=7))return;return {id:v.outcome+':'+v.startAt,text:v.outcome==='accepted'?'New residents · '+v.reason:v.outcome==='declined'?'Settlers declined · '+v.reason:v.outcome==='leaving'?'A household is leaving · '+v.reason:householdGuestNames(v).join(' & ')+(v.priority?' · Touring homes, food shops and neighbours · Values '+v.priority:' · Inspecting a cottage and the Kitchen')};}}if(p.unhappyTicks&&now>=p.lastAt&&now<p.lastAt+householdNoticeDuration)return {id:'warning:'+p.lastAt,text:'Household warning · Review food and happiness in Kingdom needs.'};}
