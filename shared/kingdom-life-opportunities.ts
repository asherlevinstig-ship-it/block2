import type {IslandDevelopment} from './island-development';
import type {NpcOpportunity,NpcPersonality} from './npc-decisions';
import {philosophyDecisionBias} from './kingdom-focus-model';
import {islandProjectEntrance,projectComplete} from './island-planning';
import {merchantVisit} from './island-trade';

export type KingdomLifeActivity='guard-practice'|'equipment-care'|'dock-visit'|'public-study';
export type KingdomLifeStop={activity:KingdomLifeActivity;target:{x:number;z:number};reason:string;heading:number};
/** Finite exterior places. Practice is a hobby, not a guard assignment, paid
 * lesson, item grant or simulated journey. Only real commerce boards ships. */
export function kingdomLifeOpportunities(d:IslandDevelopment,person:{index:number;studyIndex?:number;traits:NpcPersonality;adult:boolean;home:{x:number;z:number}},at:number,safe:(p:{x:number;z:number})=>boolean):NpcOpportunity<KingdomLifeStop>[] {
 const out:NpcOpportunity<KingdomLifeStop>[]=[],{index,traits,home}=person;
 const offer=(activity:KingdomLifeActivity,p:IslandDevelopment['projects'][number],slot:number,reason:string,base:number,weights:NpcOpportunity['weights'],action:string)=>{
  const q=islandProjectEntrance(p),r=p.rotation*Math.PI/2,side=slot%2===0?-2.3:2.3,outward=2.2+(slot>=2?1.6:0),target={x:q.x+Math.cos(r)*side-Math.sin(r)*outward,z:q.z+Math.sin(r)*side+Math.cos(r)*outward};if(!safe(target))return;
  out.push({key:activity+':'+p.id+':'+slot,value:{activity,target,reason,heading:-p.rotation*90+180},base:base+philosophyDecisionBias(d.steward.cards,traits,action),weights,reason,distance:Math.hypot(target.x-home.x,target.z-home.z),duration:120000});
 };
 const guard=d.projects.find(p=>p.id==='guard-post'&&projectComplete(p)&&p.builtAt<=at);
 // Only two adult hobbyists at the post, with separate practice/maintenance places.
 if(guard&&person.adult&&index>=0&&index<2){offer(index===0?'guard-practice':'equipment-care',guard,index,index===0?'Practising footwork at the Guard Post':'Checking practice gear at the Guard Post',40,index===0?{caution:20,diligence:18,curiosity:-4}:{caution:12,diligence:24,ambition:6},'train');}
 const dock=d.projects.find(p=>p.id==='airship-dock'&&projectComplete(p)&&p.builtAt<=at);
 if(dock&&index>=0&&index<4){const visit=merchantVisit(d,at),here=visit?.status==='docked'||visit?.status==='arriving';offer('dock-visit',dock,index,here?'Watching the merchant airship at the Dock':'Watching the sky routes from the Dock',here?43:28,{curiosity:16,sociability:14,ambition:12,caution:-8},'enterprise');}
 const school=d.projects.find(p=>p.id==='school'&&projectComplete(p)&&p.builtAt<=at),studyIndex=person.studyIndex??index;
 if(school&&traits.curiosity>=60&&studyIndex>=0&&studyIndex<4)offer('public-study',school,studyIndex,'Reading outside the School',42,{curiosity:24,diligence:8,sociability:-5},'reading');
 return out;
}
export function kingdomLifeAction(activity:string,reason=''){
 if(activity==='guard-practice'||activity==='equipment-care')return 'train';
 if(activity==='dock-visit'||activity==='shopping-street')return 'enterprise';
 if(activity==='workshop'||activity==='home-workbench')return 'workbench';
 if(activity==='public-study'||activity==='home-reading'||activity==='school'||activity==='bench'&&/reading/i.test(reason))return 'reading';
 if(['socialise','tavern','home-hosting','home-visit','bench'].includes(activity))return 'community';
 if(activity==='home-garden'||activity==='garden')return 'garden';
 return activity==='stroll'?'explore':activity;
}
export function kingdomLifeMotion(activity:string,now:number,index=0){const phase=(Math.floor(now/1000)+index)%9;return activity==='public-study'?'Use_Item' as const:activity==='guard-practice'?(phase<2?'Guard_Attack' as const:'Idle_LookAround' as const):activity==='equipment-care'?(phase<4?'Use_Item' as const:'Unarmed_Idle' as const):activity==='dock-visit'?'Idle_LookAround' as const:undefined;}
