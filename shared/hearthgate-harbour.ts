/** Public walking spine, kept separate from cargo footprints and all boarding lanes. */
export const harbourMarketRoute:[number,number][]=[[78,18],[73,19],[48,19],[48,7],[38,7],[29,8],[22,7],[13,7],[2,7]];
export const harbourWarehouse={x:85,z:-3,w:11,d:10};
export const harbourCustoms={x:64,z:29,w:8,d:7};
export const harbourCrane={x:91,z:5,w:3,d:3};
export const harbourSolids=[harbourWarehouse,harbourCustoms,harbourCrane];
export function harbourBlocks(x:number,z:number){return harbourSolids.some(b=>Math.abs(x-b.x)<b.w/2+.3&&Math.abs(z-b.z)<b.d/2+.3);}
export function harbourReserved(x:number,z:number){return x>59&&x<96&&z> -12&&z<34;}
export function harbourRoadDistance(x:number,z:number){let best=Infinity;for(let i=1;i<harbourMarketRoute.length;i++){const [ax,az]=harbourMarketRoute[i-1],[bx,bz]=harbourMarketRoute[i],dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));best=Math.min(best,Math.hypot(x-ax-t*dx,z-az-t*dz));}return best;}
