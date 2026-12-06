import {homeComfort,homeDecoration} from './home-decoration';
import {nearestHomeUse} from './home-use';
import {cellPosition,readHome,type HomeOwner,type HomeItem} from './housing';
import {home,inHome,walkable,type Input} from './world';import {readFishBook} from './fish-collection';import {readKitchen,type BedRestState} from './kitchen-book';import {recentCombat} from './field-camp';
export const bedHealPerSecond=12;
export type BedSleeper=HomeOwner&{health:number;rideMode:string;castAt:number;woodcutTree:string;hitAt:number;swingAt:number;pvpAt:number;heading:number;moving:boolean;sprint:boolean;sneaking:boolean;swordDrawn:boolean;swordChangedAt:number;walkVX:number;walkVZ:number};
export const readBedRest=(h:{fish?:number;fishCollection?:string})=>readKitchen(readFishBook(h.fishCollection,h.fish).kitchen).rest;
export const bedCentre=(bed:HomeItem)=>{const p=cellPosition(bed.cell);return {x:home.x+p.x,z:home.z+p.z};};
export function nearestBed(h:HomeOwner){if(!inHome(h.x,h.z))return;return readHome(h.homeItems).filter(b=>b.kind==='bed'&&b.cell>=0&&b.cell<16).map(b=>({bed:b,gap:Math.hypot(h.x-bedCentre(b).x,h.z-bedCentre(b).z)})).filter(b=>b.gap<=2.8).sort((a,b)=>a.gap-b.gap)[0]?.bed;}
export function homeStandable(h:HomeOwner,p:{x:number;z:number}){return inHome(p.x,p.z)&&walkable(p.x,p.z)&&!readHome(h.homeItems).some(item=>item.cell>=0&&item.kind!=='rug'&&!homeDecoration(item.kind)&&Math.abs(p.x-bedCentre(item).x)<1.05&&Math.abs(p.z-bedCentre(item).z)<1.05);}
function standPoint(h:HomeOwner,bed:HomeItem,preferred?:{x:number;z:number}){
 const c=bedCentre(bed),choices=[...(preferred?[preferred]:[]),{x:h.x,z:h.z},...[[1.4,0],[-1.4,0],[0,1.4],[0,-1.4],[1.4,1.4],[-1.4,-1.4]].map(([x,z])=>({x:c.x+x,z:c.z+z}))];
 return choices.find(p=>homeStandable(h,p))??Array.from({length:81},(_,i)=>({x:home.x-5+(i%9)*1.25,z:home.z-5+Math.floor(i/9)*1.25})).find(p=>homeStandable(h,p));
}
export function stopBedRest(h:BedSleeper){const r=readBedRest(h);if(!r)return false;const bed={id:r.bed,kind:'bed',cell:r.cell,rotation:r.rotation},exit=standPoint(h,bed,{x:r.standX,z:r.standZ}),book=readFishBook(h.fishCollection,h.fish),k=readKitchen(book.kitchen);delete k.rest;book.kitchen=k;h.fishCollection=JSON.stringify(book);if(inHome(h.x,h.z)&&exit){h.x=exit.x;h.z=exit.z;}h.walkVX=0;h.walkVZ=0;h.moving=false;h.sprint=false;return true;}
export function startChairSit(h:BedSleeper,now:number):{ok:boolean;message:string}{if(readBedRest(h)){stopBedRest(h);return {ok:true,message:'You stood up.'};}const chair=nearestHomeUse(h);if(!chair||chair.kind!=='chair')return {ok:false,message:'Approach a chair placed in your house.'};if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||recentCombat(h,now))return {ok:false,message:'Finish your activity and wait until safely out of combat before sitting.'};const exit=standPoint(h,chair);if(!exit)return {ok:false,message:'Leave a clear space beside the chair first.'};const c=bedCentre(chair),book=readFishBook(h.fishCollection,h.fish),k=readKitchen(book.kitchen);k.rest={kind:'chair',bed:chair.id,cell:chair.cell,rotation:chair.rotation,at:now,x:c.x,z:c.z,standX:exit.x,standZ:exit.z,hitAt:h.hitAt,swingAt:h.swingAt};book.kitchen=k;h.fishCollection=JSON.stringify(book);Object.assign(h,{x:c.x,z:c.z,heading:chair.rotation*90,moving:false,sprint:false,sneaking:false,swordDrawn:false,swordChangedAt:0,walkVX:0,walkVZ:0});return {ok:true,message:'Sitting. Move or press E to stand up.'};}
export function startBedRest(h:BedSleeper,now:number):{ok:boolean;message:string}{
 if(readBedRest(h)){stopBedRest(h);return {ok:true,message:'You got out of bed.'};}
 const bed=nearestBed(h);if(!bed)return {ok:false,message:'Place a bed in your home, then approach it to rest.'};
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree)return {ok:false,message:'Finish your activity and approach your bed on foot.'};
 if(recentCombat(h,now))return {ok:false,message:'Wait 8 seconds after combat before resting.'};
 const exit=standPoint(h,bed);if(!exit)return {ok:false,message:'Leave a clear floor space beside the bed first.'};
 const c=bedCentre(bed),a=bed.rotation*Math.PI/2,book=readFishBook(h.fishCollection,h.fish),k=readKitchen(book.kitchen),r:BedRestState={bed:bed.id,cell:bed.cell,rotation:bed.rotation,at:now,x:c.x+Math.sin(a)*.82,z:c.z+Math.cos(a)*.82,standX:exit.x,standZ:exit.z,hitAt:h.hitAt,swingAt:h.swingAt};
 k.rest=r;book.kitchen=k;h.fishCollection=JSON.stringify(book);Object.assign(h,{x:r.x,z:r.z,heading:bed.rotation*90,moving:false,sprint:false,sneaking:false,swordDrawn:false,swordChangedAt:0,walkVX:0,walkVZ:0});
 return {ok:true,message:'Resting · +'+(bedHealPerSecond+homeComfort(h.homeItems).bonus)+' health per second. Move or press E to get up.'};
}
/** Returns true while resting, so ordinary movement is skipped. Never persists an active rest. */
export function advanceBedRest(h:BedSleeper,input:Input,now:number,dt:number){
 const r=readBedRest(h);if(!r)return false;const bed=readHome(h.homeItems).find(b=>b.id===r.bed&&b.kind===(r.kind==='chair'?'chair':'bed')&&b.cell===r.cell&&b.rotation===r.rotation);
 if(input.x||input.z||input.lift||!bed||!inHome(h.x,h.z)||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||h.swordDrawn||h.hitAt>r.hitAt||h.swingAt>r.swingAt||Math.hypot(h.x-r.x,h.z-r.z)>.6){stopBedRest(h);return false;}
 Object.assign(h,{x:r.x,z:r.z,heading:r.rotation*90,moving:false,sprint:false,walkVX:0,walkVZ:0});if(r.kind!=='chair')h.health=Math.min(100,h.health+(bedHealPerSecond+homeComfort(h.homeItems).bonus)*Math.max(0,Math.min(.1,dt)));return true;
}
