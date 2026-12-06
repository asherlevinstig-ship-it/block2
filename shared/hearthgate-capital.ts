/** Royal quarter extends Hearthgate eastward towards its public sky harbour. */
export const capitalKeep={x:56,z:-30,w:24,d:20,height:19};
export const capitalTowers=[{x:44,z:-38},{x:68,z:-38},{x:44,z:-21},{x:68,z:-21}];
export const capitalCurtain=[{x:41.5,z:10,w:4,d:1.8},{x:62,z:10,w:19,d:1.8}];
export const capitalApproach:[number,number][]=[[38,7],[56,7],[56,-15]];
export const capitalHarbourRoad:[number,number][]=[[56,7],[73,7],[73,15]];
export function capitalReserved(x:number,z:number){return x>34&&x<78&&z> -45&&z<13;}
export function capitalBlocks(x:number,z:number){return capitalCurtain.some(w=>Math.abs(x-w.x)<w.w/2+.22&&Math.abs(z-w.z)<w.d/2+.22)||Math.abs(x-capitalKeep.x)<capitalKeep.w/2+.4&&Math.abs(z-capitalKeep.z)<capitalKeep.d/2+.4||capitalTowers.some(t=>Math.abs(x-t.x)<3.5&&Math.abs(z-t.z)<3.5);}
export function capitalTerrain(x:number,z:number,natural:number){const distance=Math.max(38-x,x-74,-45-z,z-13),t=Math.max(0,Math.min(1,(distance+6)/6)),blend=t*t*(3-2*t);if(t===1)return natural;return 2.6+(natural-2.6)*blend;}
