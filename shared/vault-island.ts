export const vaultIsland={x:145,z:-30,rx:20,rz:14.5,height:9.5,name:'Vaultreach Isle'};
export const vaultLanding={x:145,z:-22.5},vaultPortalSite={x:145,z:-33};
export const vaultIslandRegion=(x:number,z:number)=>x>120&&x<172&&z>-49&&z<-11;
export const vaultIslandEdge=(x:number,z:number)=>Math.hypot((x-vaultIsland.x)/vaultIsland.rx,(z-vaultIsland.z)/vaultIsland.rz);
export function vaultIslandHeight(x:number,z:number){const e=vaultIslandEdge(x,z),t=Math.max(0,Math.min(1,(e-.90)/.16)),drop=t*t*(3-2*t)*24;return vaultIsland.height+Math.sin((x-145)*.18)*Math.cos((z+30)*.17)*.22-drop;}
export function vaultIslandWalkable(x:number,z:number){return vaultIslandEdge(x,z)<.90&&!(Math.abs(z-vaultPortalSite.z)<1.15&&Math.abs(x-vaultPortalSite.x)>2.4&&Math.abs(x-vaultPortalSite.x)<4.9);}
