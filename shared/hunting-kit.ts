import {readCombatLoot} from './combat-loot';
import {readFishBook} from './fish-collection';
import {smithCounter} from './smith-layout';
import {boarGlade,huntingTrail} from './hunting-layout';
import {upgradeRoad} from './upgrade-route';
export type HuntingKitOwner={x:number;z:number;wood?:number;fishCollection?:string;combatLoot?:string};
const boarRoad=[...upgradeRoad.slice(0,-1),...huntingTrail.slice(1)];
export function huntingKit(h:HuntingKitOwner){
 const b=readCombatLoot(h.combatLoot),quest=b.armour.hunt,hide=readFishBook(h.fishCollection).kitchen?.hide??0,wood=h.wood??0;
 const complete=b.armour.owned.includes('boarhide'),ready=hide>=6&&wood>=2;
 const stage=complete?'complete':hide<6?'hunt':wood<2?'wood':'return';
 return {quest,hide,wood,complete,ready,stage,active:!!quest?.tracking&&!complete,target:stage==='hunt'?boarGlade:stage==='wood'?{x:15,z:29}:smithCounter,
 title:stage==='hunt'?'Hunt for your first armour':stage==='wood'?'Gather 2 timber':stage==='return'?'Return to Bran’s Forge':'Boarhide Harness crafted',
 text:stage==='hunt'?'Boar Glade · X draw · T select · F strike. Dodge the charge with Space, then punish its green recovery opening.':stage==='wood'?'Your hides are ready. Press E beside a tree at Timber Grove and chop until it falls.':stage==='return'?'You have the materials. Follow the road to Bran, press E and craft your harness. No gold needed.':'15% incoming-hit protection · 4% slower on foot.'};
}
export function huntingKitWaypoint(h:HuntingKitOwner){
 const s=huntingKit(h),road=s.stage==='hunt'?boarRoad:s.stage==='wood'?[...boarRoad].reverse().concat([{x:22,z:19},{x:15,z:29}]):[...boarRoad].reverse();let best=Infinity,index=1;
 for(let i=0;i<road.length-1;i++){const a=road[i],b=road[i+1],dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((h.x-a.x)*dx+(h.z-a.z)*dz)/(dx*dx+dz*dz))),d=Math.hypot(h.x-a.x-t*dx,h.z-a.z-t*dz);if(d<best){best=d;index=i+1;}}
 while(index<road.length-1&&Math.hypot(h.x-road[index].x,h.z-road[index].z)<3)index++;
 return Math.hypot(h.x-s.target.x,h.z-s.target.z)<5?s.target:road[index];
}
