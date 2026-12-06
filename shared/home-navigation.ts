import {homeDecoration} from './home-decoration';
type Room={x:number;z:number;w:number;d:number};type Point={x:number;z:number};
export const homeCellPosition=(cell:number)=>({x:-3.75+(cell%4)*2.5,z:-3.75+Math.floor(cell/4)*2.25});
function obstacles(room:Room,raw?:string){try{const items=JSON.parse(raw??'[]');return Array.isArray(items)?items.filter(i=>i&&Number.isInteger(i.cell)&&i.cell>=0&&i.cell<16&&i.kind!=='rug'&&!homeDecoration(i.kind)).map(i=>{const p=homeCellPosition(i.cell);return {x:room.x+p.x,z:room.z+p.z};}):[];}catch{return [];}}
export function homeFurnitureBlocks(room:Room,p:Point,raw?:string){return obstacles(room,raw).some(c=>Math.abs(p.x-c.x)<1.05&&Math.abs(p.z-c.z)<1.05);}
export function homeDoorwayReserved(cell:number,kind:string){if(kind==='rug'||homeDecoration(kind)||!Number.isInteger(cell)||cell<0||cell>=16)return false;const p=homeCellPosition(cell);return Math.abs(p.x)<2.55&&p.z+1.05>2.5;}
/** Also handles legacy layouts; it never removes or moves an owned furnishing. */
export function safeHomeFloor(room:Room,raw:string|undefined,preferred:Point,walkable:(x:number,z:number)=>boolean):Point|undefined{
 const boxes=obstacles(room,raw),entry={x:room.x,z:room.z+room.d/2-1.35},candidates=[preferred,entry];
 for(const c of boxes)candidates.push({x:c.x-1.12,z:preferred.z},{x:c.x+1.12,z:preferred.z},{x:preferred.x,z:c.z-1.12},{x:preferred.x,z:c.z+1.12});
 for(let z=room.z-room.d/2+.6;z<room.z+room.d/2-.5;z+=.5)for(let x=room.x-room.w/2+.6;x<room.x+room.w/2-.5;x+=.5)candidates.push({x,z});
 return candidates.filter(p=>Math.abs(p.x-room.x)<room.w/2&&Math.abs(p.z-room.z)<room.d/2&&walkable(p.x,p.z)&&!boxes.some(c=>Math.abs(p.x-c.x)<1.05&&Math.abs(p.z-c.z)<1.05)).sort((a,b)=>Math.hypot(a.x-preferred.x,a.z-preferred.z)-Math.hypot(b.x-preferred.x,b.z-preferred.z))[0];
}
