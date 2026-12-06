export const stormreach={name:'Stormreach',x:240,z:-96,rx:33,rz:27};
export const stormreachRegion=(x:number,z:number)=>x>205&&x<275&&z>-125&&z<-67;
export const stormreachShelves=[{x:226,z:-82,rx:13,rz:10,height:7},{x:251,z:-85,rx:10,rz:8,height:11.5},{x:242,z:-108,rx:10,rz:8,height:18}] as const;
export const stormreachCamp={x:224,z:-79},stormreachLanding={x:226,z:-83},stormreachSummit={x:242,z:-108},stormreachVein={x:244,z:-110};
export const stormreachUpdrafts=[{x:231,z:-96,radius:5.2},{x:246,z:-97,radius:3.8}] as const;
export const galePassage={x:259,halfWidth:5,startZ:-87,endZ:-103};
export const stormreachPillars=[{x:251,z:-95,w:4,d:9,top:22.8},{x:267,z:-95,w:4,d:9,top:22.8}] as const;
export const shelfEdge=(s:typeof stormreachShelves[number],x:number,z:number)=>Math.hypot((x-s.x)/s.rx,(z-s.z)/s.rz);
export function stormreachHeight(x:number,z:number){let height=-34;for(const s of stormreachShelves){const e=shelfEdge(s,x,z);if(e>1.15)continue;const t=Math.max(0,Math.min(1,(e-.9)/.23));height=Math.max(height,s.height+Math.sin(x*.3)*Math.cos(z*.23)*.12-t*t*(3-2*t)*25);}return height;}
export const stormreachWalkable=(x:number,z:number)=>stormreachShelves.some(s=>shelfEdge(s,x,z)<.85);
export function stormreachSolid(x:number,y:number,z:number){if(!stormreachRegion(x,z))return false;if(stormreachWalkable(x,z)&&y<stormreachHeight(x,z)-.25)return true;return stormreachPillars.some(p=>Math.abs(x-p.x)<p.w/2+.45&&Math.abs(z-p.z)<p.d/2+.45&&y<p.top);}
/** Applied only in flight. Landings stay calm and dry on the sheltered shelves. */
export function stormreachWind(x:number,y:number,z:number){if(!stormreachRegion(x,z)||y<0||y>22)return {up:0,z:0};let up=0;for(const c of stormreachUpdrafts){const d=Math.hypot(x-c.x,z-c.z);if(d<c.radius)up=Math.max(up,20*Math.min(1,(c.radius-d)/1.3)*Math.min(1,(22-y)/3));}const headwind=Math.abs(x-galePassage.x)<galePassage.halfWidth+1&&z<galePassage.startZ+2&&z>galePassage.endZ-2&&y>8?12:0;return {up,z:headwind};}
