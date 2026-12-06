export const fieldCampfire={x:-55,z:-24,radius:2.5};
export const nearFieldCamp=(p:{x:number;z:number})=>Math.hypot(p.x-fieldCampfire.x,p.z-fieldCampfire.z)<=fieldCampfire.radius;
export const recentCombat=(p:{hitAt?:number;swingAt?:number;pvpAt?:number},now:number)=>[p.hitAt,p.swingAt,p.pvpAt].some(t=>typeof t==='number'&&t>0&&now-t<8000);

export const huntingRefugeRadius=5;
export const inHuntingRefuge=(p:{x:number;z:number})=>Math.hypot(p.x-fieldCampfire.x,p.z-fieldCampfire.z)<=huntingRefugeRadius;
export function fieldRestReady(h:{x:number;z:number;health:number;moving?:boolean;swordDrawn?:boolean;rideMode?:string;castAt?:number;woodcutTree?:string;hitAt?:number;swingAt?:number;pvpAt?:number},now:number){return inHuntingRefuge(h)&&h.health>0&&!h.moving&&!h.swordDrawn&&(!h.rideMode||h.rideMode==='off')&&!h.castAt&&!h.woodcutTree&&!recentCombat(h,now);}
