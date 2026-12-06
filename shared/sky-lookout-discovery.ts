import {readFishBook} from './fish-collection';
import {readKitchen} from './kitchen-book';
import {skyLookoutChart,skyLookoutRegion,skyLookoutWalkable} from './sky-lookout-layout';
import {transforming} from './transformation-model';
import {wolfForm} from './familiar-model';
export const skyLookoutClue={title:'The lantern keeper’s route',text:'“Wildheart is the green refuge beyond this lantern. From its woodland dock, take the ferry’s next stop: Vaultreach. Look for the violet portal among the broken stone. That doorway leads into the dungeon.”'};
export const knowsSkyLookout=(h:{fishCollection?:string})=>readFishBook(h.fishCollection).kitchen?.skyLookout===true;
export type SkyLookoutVisitor={x:number;z:number;health:number;rideMode:string;fishCollection?:string;powers?:string;castAt?:number;woodcutTree?:string};
export function readSkyLookout(h:SkyLookoutVisitor,action:unknown,now=Date.now()){
 if(action!=='read')return {ok:false,message:'Choose the lookout’s route chart.'};
 if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||transforming(h,now)||wolfForm(h,now))return {ok:false,message:'Land, dismount and finish your activity to read the chart.'};
 if(!skyLookoutRegion(h.x,h.z)||!skyLookoutWalkable(h.x,h.z)||Math.hypot(h.x-skyLookoutChart.x,h.z-skyLookoutChart.z)>2.8)return {ok:false,message:'Approach the old route chart on Wayfarer’s Lantern.'};
 if(knowsSkyLookout(h))return {ok:true,message:'This route is already saved in your Exploration Journal · J.'};
 const book=readFishBook(h.fishCollection);book.kitchen??=readKitchen();book.kitchen.skyLookout=true;h.fishCollection=JSON.stringify(book);
 return {ok:true,message:'Wayfarer’s Lantern discovered · The route to Vaultreach is saved in your Exploration Journal · J.'};
}
