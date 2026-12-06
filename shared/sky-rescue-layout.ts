/** A clearing beside, rather than across, Cloudrest’s lower trail. */
export const rescueShip={x:564,z:199};
export const rescueRepair={x:559,z:199};
export const rescueDepot={x:564,z:190};
export const rescueCargoSites=[{x:552,z:199},{x:573,z:205},{x:550,z:190}];
export const rescueRaiderHomes=[{x:553,z:213,kind:'sky-raider' as const},{x:579,z:211,kind:'sky-slinger' as const},{x:568,z:216,kind:'sky-raider' as const}];
export const rescueGoal=12,rescueDepartureMs=14000,rescueCooldownMs=10*60*1000;
export const inRescueClearing=(x:number,z:number)=>Math.hypot(x-rescueShip.x,z-rescueShip.z)<23;
export const rescueShipBlocks=(x:number,z:number)=>Math.abs(x-rescueShip.x)<2.8&&Math.abs(z-rescueShip.z)<5.8;
export const isRescueRaider=(g:{kind:string})=>g.kind==='sky-raider'||g.kind==='sky-slinger';
