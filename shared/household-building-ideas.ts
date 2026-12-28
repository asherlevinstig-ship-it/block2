import type {IslandDevelopment} from './island-development';
import {citizenHomeBuilt} from './citizen-housing';
import {citizenAge} from './citizen-life-model';
import {seededNpcPersonality} from './npc-decisions';
import {hallBuildingLock} from './hall-growth-model';
import {requiredHallTier} from './island-hall-upgrades';
import {islandBuildingTypes,hasIslandBuilding} from './island-planning';
import {discoveredDeposit} from './island-deposits';
import {localSpecialistJob} from './kingdom-specialities';
import type {KingdomFocusId} from './kingdom-focus-model';
import type {SettlementAttraction} from './settlement-attraction-model';
const interests:Partial<Record<SettlementAttraction,{cards:KingdomFocusId[];buildings:string[];label:string}>>={
 craft:{cards:['earn-your-place'],buildings:['lumberyard','stoneworks','blacksmith'],label:'craftspeople'},
 trade:{cards:['trade-builds-bridges'],buildings:['airship-dock','hunting-lodge','tailor','inn','trading-house'],label:'merchant families'},
 adventure:{cards:['fortune-favours-bold'],buildings:['adventurers-guild','blacksmith'],label:'adventurous households'},
 community:{cards:['everyone-has-a-home','no-one-left-behind'],buildings:['granary','tavern','school'],label:'community-minded neighbours'},
 safety:{cards:['strength-protects'],buildings:['guard-post','blacksmith','stoneworks'],label:'safety-seeking neighbours'}
};
/** One vote per settled home; identity is evidence, personality affects enthusiasm, cards stay authoritative. */
export function householdBuildingIdeas(d:IslandDevelopment,at:number){
 const homes=new Map<string,{id:string;home:string;name:string;kind:SettlementAttraction;score:number}>();
 for(const c of (d.population.citizens??[]).slice(0,256)){
  const kind=c.arrival?.evidence,interest=kind&&interests[kind];if(!kind||!interest||!interest.cards.some(id=>d.steward.cards?.includes(id))||c.joinedAt>at||!citizenHomeBuilt(d,c.home)||c.life&&citizenAge(c.life,at)<18||c.mobility?.move||c.mobility?.colonyDuty||c.mobility?.outpostDuty)continue;
  const visit=d.population.visit;if(visit?.home===c.home&&c.joinedAt===visit.decideAt&&at<visit.endAt)continue;
  const p=c.personalityProfile??seededNpcPersonality(c.id),score=kind==='craft'?(p.diligence+p.curiosity)/200:kind==='trade'?(p.sociability+p.ambition)/200:kind==='adventure'?(p.curiosity+p.ambition+100-p.caution)/300:kind==='safety'?p.caution/100:(p.generosity+p.sociability)/200;
  const old=homes.get(c.home);if(!old||score>old.score||score===old.score&&c.name.localeCompare(old.name)<0)homes.set(c.home,{id:c.id,home:c.home,name:c.name,kind,score});
 }
 const votes=new Map<string,{id:string;support:number;score:number;people:string[];supporters:{id:string;home:string;name:string}[];label:string}>();
 for(const household of homes.values()){
  const interest=interests[household.kind]!;
  const id=interest.buildings.find(id=>!d.projects.some(p=>p.id===id)&&d.hall.tier>=requiredHallTier(id)&&!hallBuildingLock(d,id)&&islandBuildingTypes.some(t=>t.id===id)&&!(id==='tailor'&&!hasIslandBuilding(d,'hunting-lodge')&&!d.steward.contracts?.enabled)&&!(id==='blacksmith'&&d.survey.iron<2&&localSpecialistJob(d.resources,'ironOre')!=='stone'&&!d.steward.contracts?.enabled)&&!(id==='tavern'&&!d.herbs&&!hasIslandBuilding(d,'herb-garden')&&!discoveredDeposit(d,'gardener')));
  if(!id)continue;const row=votes.get(id)??{id,support:0,score:0,people:[],supporters:[],label:interest.label};row.support++;row.score+=household.score;row.people.push(household.name);row.supporters.push({id:household.id,name:household.name,home:household.home});votes.set(id,row);
 }
 return [...votes.values()].sort((a,b)=>b.support-a.support||b.score-a.score||a.id.localeCompare(b.id)).map(row=>({...row,people:row.people.sort().slice(0,2),reason:row.people.sort().slice(0,2).join(' & ')+(row.support>2?' and other neighbours':'')+' suggest '+(islandBuildingTypes.find(t=>t.id===row.id)?.name??row.id)+'. Their '+row.label+' interests match your kingdom cards.'}));
}
