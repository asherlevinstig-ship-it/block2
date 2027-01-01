import type {IslandDevelopment} from './island-development';
import type {CitizenLife} from './citizen-life-model';
import {citizenAge} from './citizen-life-model';
import {citizenAnimalAffinity,localFamiliarName} from './citizen-familiar-model';
import {familiarSpecies,type FamiliarKind} from './familiar-model';
import {chooseNpcAction,type NpcPersonality,type NpcOpportunity} from './npc-decisions';
import {islandTrees} from './personal-island';
import {islandDeposits} from './island-deposits';
import {islandProjectEntrance,projectComplete} from './island-planning';

type Point={x:number;z:number};
export type FamiliarVisit={kind:FamiliarKind;point:Point;site:string;place:string;reason:string;base:number;weights:NpcOpportunity['weights']};
const weights:Record<FamiliarKind,NpcOpportunity['weights']>={boar:{diligence:22,generosity:12,caution:6},stag:{generosity:26,caution:16,diligence:8},fox:{curiosity:32,caution:-12,generosity:6},wolf:{caution:-28,ambition:16,diligence:10}};
function roleBonus(kind:FamiliarKind,role:string){return kind==='boar'&&role==='wood'||kind==='stag'&&['farmer','gardener'].includes(role)||kind==='wolf'&&['guard','warrior'].includes(role)?30:0;}
/** A leisure opportunity, never an assignment. Existing friends retain their species and meeting place. */
export function familiarVisit(d:IslandDevelopment,life:CitizenLife|undefined,traits:NpcPersonality,role:string,at:number,safe:(p:Point)=>boolean):FamiliarVisit|undefined{
 if(!life||citizenAge(life,at)<18||life.familiar?.bondedAt||!d.resources||!life.familiar&&!citizenAnimalAffinity(life.id,d.resources.seed,traits,role))return;
 const sites:{kind:FamiliarKind;site:string;place:string;point:Point}[]=[];
 const add=(kind:FamiliarKind,site:string,place:string,base:Point)=>{const point=[{x:base.x+2.2,z:base.z},{x:base.x-2.2,z:base.z},{x:base.x,z:base.z+2.2},{x:base.x,z:base.z-2.2}].find(safe);if(point)sites.push({kind,site,place,point});};
 if(d.resources.timber>0)islandTrees.forEach((p,i)=>{if((d.trees[i]?.regrowAt??0)<=at)add('boar','tree:'+i,'the trees',p);});
 for(const p of d.projects.filter(projectComplete)){
  if(p.id==='vegetable-patch'&&(d.cropGrowth>0||d.cropHarvestAt>0)||p.id==='farmhouse'&&((d.farmhouse?.work??0)>0||(d.farmhouse?.harvests??0)>0))add('stag','crops:'+p.id,'the growing beds',islandProjectEntrance(p));
  if(p.id==='guard-post')add('wolf','guard:'+p.id,'the Guard Post',islandProjectEntrance(p));
 }
 for(const p of islandDeposits(d.resources).filter(p=>p.strength>0)){
  add('fox','resource:'+p.id,p.id==='herbs'?'the woodland herbs':'a resource trail',p);
  if(p.id==='soil'&&d.resources.fertility>=60)add('stag','meadow:'+p.id,'the fertile meadow',p);
  if(p.id==='quarry'&&d.resources.biome==='highland')add('wolf','ridge:'+p.id,'the rocky ridge',p);
 }
 const kinds=familiarSpecies.map(s=>s.id).filter(k=>!life.familiar||life.familiar.kind===k),options:NpcOpportunity<FamiliarVisit>[]=[];
 for(const kind of kinds){const available=sites.filter(s=>s.kind===kind&&(!life.familiar?.meeting||s.site===life.familiar.meeting.site));if(!available.length)continue;let hash=0;for(const c of life.id)hash=(hash*31+c.charCodeAt(0))>>>0;const site=available[hash%available.length],name=life.familiar?.name??localFamiliarName(kind,life.id),value:FamiliarVisit={...site,reason:'Getting to know '+name+' near '+site.place,base:64+roleBonus(kind,role)+(life.familiar?16:0),weights:weights[kind]};options.push({key:'familiar-visit:'+kind,value,base:value.base,weights:value.weights,reason:value.reason});}
 return chooseNpcAction(traits,options,at)?.opportunity.value;
}
