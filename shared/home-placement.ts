import {tabletopDecoration,wallDecoration,homeDecoration,wallMount} from './home-decoration';
import {home} from './world';
import {homeCellPosition,homeDoorwayReserved} from './home-navigation';
import type {HomeItem} from './housing';
/** Shared preview/server placement rules. Previewing never edits the owned item. */
export function homePlacementReason(owner:{x:number;z:number;homeItems:string},item:HomeItem,cell:number){
 if(!Number.isInteger(cell)||cell<0||cell>=16)return 'Choose a floor space inside your room.';
 let items:HomeItem[]=[];try{const raw=JSON.parse(owner.homeItems);if(Array.isArray(raw))items=raw;}catch{}
 if(item.kind==='table'&&item.cell>=0&&items.some(other=>other.cell===item.cell&&tabletopDecoration(other.kind)))return 'Store the tabletop decoration before moving this table.';
 if(tabletopDecoration(item.kind)){if(!items.some(other=>other.kind==='table'&&other.cell===cell))return 'Choose an oak table to support this decoration.';if(items.some(other=>other.id!==item.id&&other.cell===cell&&tabletopDecoration(other.kind)))return 'This table already has a decoration. Store it first.';return '';}
 if(wallDecoration(item.kind)){if(!wallMount(cell))return 'Choose a back-wall or side-wall position.';if(items.some(other=>other.id!==item.id&&other.cell===cell&&wallDecoration(other.kind)))return 'There is already a lantern at this wall position.';return '';}
 if(items.some(other=>other.id!==item.id&&other.cell===cell&&!homeDecoration(other.kind)))return 'That floor space already has furniture.';
 if(homeDoorwayReserved(cell,item.kind))return 'Keep the doorway clear. Choose another floor space.';
 const p=homeCellPosition(cell);if(item.kind!=='rug'&&Math.abs(owner.x-home.x-p.x)<1.35&&Math.abs(owner.z-home.z-p.z)<1.35)return 'Stand clear of that floor space before placing furniture.';
 return '';
}
export function homePlacementCell(x:number,z:number){if(!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>5.9||Math.abs(z)>5.9)return -1;let best=-1,distance=Infinity;for(let cell=0;cell<16;cell++){const p=homeCellPosition(cell),d=Math.hypot(x-p.x,z-p.z);if(d<distance){distance=d;best=cell;}}return best;}
