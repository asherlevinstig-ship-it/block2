/** Prefer a nearby, HUD-safe panel that leaves every visible villager's head control clickable. */
export function villagerThoughtPlacement(head:{x:number;y:number},size:{width:number;height:number},viewport:{width:number;height:number},heads:{x:number;y:number}[]){
 const clamp=(p:{x:number;y:number})=>({x:Math.max(12,Math.min(viewport.width-size.width-12,p.x)),y:Math.max(125,Math.min(viewport.height-size.height-155,p.y))}),candidates=[{x:head.x+32,y:head.y-40},{x:head.x-size.width-32,y:head.y-40},{x:head.x-size.width/2,y:head.y-size.height-65},{x:head.x-size.width/2,y:head.y+20}].map(clamp);
 const area=(p:{x:number;y:number})=>heads.reduce((n,h)=>n+Math.max(0,Math.min(p.x+size.width,h.x+28)-Math.max(p.x,h.x-28))*Math.max(0,Math.min(p.y+size.height,h.y+15)-Math.max(p.y,h.y-55)),0);
 return candidates.map((p,index)=>({...p,score:area(p)*1000+Math.hypot(p.x-head.x,p.y-head.y)*.1+index})).sort((a,b)=>a.score-b.score)[0];
}
