import {playerFamiliarHelp} from './familiar-help';
import {heartwoodYield} from './kingdom-specialities';
import {readCombatLoot} from './combat-loot';
import {resourceHarvest,resourceRegrowth} from './island-resources';
import {islandDevelopment} from './island-development';
import {ironwoodGearOf,ironwoodTiming} from './ironwood-gear-model';
import {noteIronwoodPrecision,interruptIronwood} from './ironwood-gear';
import {transforming} from './transformation-model';
import {familiarPerk,wolfForm} from './familiar-model';
import {trainPerception} from './perception-model';
import {heavyBonus} from './ironwood';
import {recordPower,consumePower,readPowers,powerActive} from './powers';
import {indoors} from './world';
import {timberTrees} from './timber-layout';
export {timberTrees} from './timber-layout';
export const chopsToFell=4,chopInterval=1350,chopImpact=480,treeRegrowth=90000;
export type TimberTree={id:string;hits:number;hitAt:number;regrowAt:number};
export type Woodcutter={combatLoot?:string;powers?:string;x:number;z:number;heading:number;moving:boolean;rideMode:string;castAt:number;health:number;hitAt:number;wood:number;woodcutting:number;woodcutTree:string;chopAt:number;swordDrawn:boolean};
export const newTimberTrees=():TimberTree[]=>timberTrees.map(tree=>({id:tree.id,hits:0,hitAt:0,regrowAt:0}));
export function nearbyTimber(player:{x:number;z:number},trees:TimberTree[]){return timberTrees.filter(tree=>Math.hypot(player.x-tree.x,player.z-tree.z)<=3.2&&trees.some(state=>state.id===tree.id&&!state.regrowAt)).sort((a,b)=>Math.hypot(player.x-a.x,player.z-a.z)-Math.hypot(player.x-b.x,player.z-b.z))[0];}
export class Woodcutting{
 private ready=new Map<string,number>();
 remove(id:string){this.workers.delete(id);this.ready.delete(id);}
 private workers=new Map<string,{tree:string;applied:boolean;lastHit:number;attempted?:boolean;timed?:boolean}>();
 constructor(public trees:TimberTree[]=newTimberTrees(),private locations:readonly {id:string;x:number;z:number;kind:string}[]=timberTrees){}
 stop(id:string,hero:Woodcutter){const w=this.workers.get(id);if(w?.attempted&&!w.applied)interruptIronwood(hero);this.workers.delete(id);hero.woodcutTree='';hero.chopAt=0;}
 start(id:string,hero:Woodcutter,treeId:unknown,now:number){
  if(this.workers.has(id)||now<(this.ready.get(id)??0))return false;
  const tree=this.locations.find(t=>t.id===treeId),state=this.trees.find(t=>t.id===treeId);
  if(transforming(hero,now)||wolfForm(hero,now)||!tree||!state||state.regrowAt||hero.rideMode!=='off'||hero.castAt||hero.health<=0||indoors(hero.x,hero.z)||Math.hypot(hero.x-tree.x,hero.z-tree.z)>3.2)return false;
  hero.heading=Math.atan2(tree.x-hero.x,tree.z-hero.z)*180/Math.PI;hero.swordDrawn=false;hero.woodcutTree=tree.id;hero.chopAt=now;
  this.workers.set(id,{tree:tree.id,applied:false,lastHit:hero.hitAt});this.ready.set(id,now+chopInterval);return true;
 }
 focus(id:string,hero:Woodcutter,now:number){
  const worker=this.workers.get(id),state=worker&&this.trees.find(t=>t.id===worker.tree),tree=worker&&this.locations.find(t=>t.id===worker.tree);
  if(!worker||worker.applied||worker.attempted||!state||state.regrowAt||!tree||!powerActive(hero,'ironwood',now)||readPowers(hero.powers!).ironwood.active!=='grain')return 'Use Grain Sense before chopping, then time your next swing.';
  if(hero.moving||hero.castAt||hero.rideMode!=='off'||hero.health<=0||hero.hitAt>worker.lastHit||Math.hypot(hero.x-tree.x,hero.z-tree.z)>3.2)return 'Your chopping was interrupted.';
  worker.attempted=true;const elapsed=now-hero.chopAt;const window=ironwoodTiming(hero);worker.timed=elapsed>=window.start&&elapsed<=window.end;
  return worker.timed?'Weak point lined up!':'Timing missed. Let the axe land, then try again after the cooldown.';
 }
 update(players:Map<string,Woodcutter>,now:number){
  for(const tree of this.trees)if(tree.regrowAt&&now>=tree.regrowAt){tree.hits=0;tree.regrowAt=0;tree.hitAt=0;}
  for(const [id,worker] of this.workers){
   const hero=players.get(id),tree=this.locations.find(t=>t.id===worker.tree)!,state=this.trees.find(t=>t.id===worker.tree)!;
   if(!hero){this.remove(id);continue;}
   if(hero.moving||hero.castAt||hero.rideMode!=='off'||hero.health<=0||hero.hitAt>worker.lastHit||state.regrowAt||Math.hypot(hero.x-tree.x,hero.z-tree.z)>3.2){this.stop(id,hero);continue;}
   hero.heading=Math.atan2(tree.x-hero.x,tree.z-hero.z)*180/Math.PI;
   if(!worker.applied&&now-hero.chopAt>=chopImpact){
    worker.applied=true;state.hits=Math.min(chopsToFell,state.hits+(ironwoodGearOf(hero).axe?2:1));state.hitAt=now;hero.wood+=tree.id.startsWith('island-tree-')?resourceHarvest(islandDevelopment(hero).resources,'timber',1):1;hero.woodcutting++;
    if(consumePower(hero,'ironwood',now)&&hero.powers){const b=readPowers(hero.powers),s=b.ironwood,kind=s.active,success=kind!=='grain'||worker.timed===true,bonus=kind==='heavy'?heavyBonus(s):kind==='heart'?8:success?2:0;hero.wood+=bonus;if(kind==='grain')hero.wood+=noteIronwoodPrecision(hero,success,tree.id+':'+hero.chopAt,now);
     if(success){if(kind==='heavy')s.heavyHits++;else if(kind==='grain')s.weakHits++;else s.heartHits++;if(kind==='grain')trainPerception(b.perception,'gathering',tree.id+':'+hero.chopAt,now);if(!s.kinds.includes(tree.kind))s.kinds.push(tree.kind);}
     if(kind==='heart')state.hits=Math.min(chopsToFell,state.hits+2);
     s.feedback={at:now,stage:kind,bonus,tree:tree.id,success};hero.powers=JSON.stringify(b);
    }
    if(state.hits>=chopsToFell){const nature=tree.id.startsWith('island-tree-')?islandDevelopment(hero).resources:undefined;state.regrowAt=now+Math.round(treeRegrowth*resourceRegrowth(nature));if(tree.id.startsWith('island-tree-')){const rare=heartwoodYield(nature,6);if(rare){const b=readCombatLoot(hero.combatLoot),d=islandDevelopment(hero);d.industry.heartwood=Math.min(4294967295,d.industry.heartwood+rare);b.island=d;hero.combatLoot=JSON.stringify(b);}}hero.wood+=resourceHarvest(nature,'timber',2);const room=4294967295-hero.wood;hero.wood+=playerFamiliarHelp(hero,'boar','timber','tree:'+tree.id+':'+state.hitAt,now,room,tree);for(const [participant,work] of this.workers){const helper=players.get(participant);if(work.tree===tree.id&&helper?.powers&&Math.hypot(helper.x-tree.x,helper.z-tree.z)<=3.2)recordPower(helper as {powers:string},'ironwood');}const finalSwing=hero.chopAt;this.stop(id,hero);hero.chopAt=finalSwing;continue;}
   }
   if(now-hero.chopAt>=chopInterval){hero.chopAt=now;this.ready.set(id,now+chopInterval);worker.applied=false;worker.attempted=false;worker.timed=false;}
  }
 }
}
