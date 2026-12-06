/** Public expedition island beyond Stormreach; broad landing and an outer salvage route. */
export const skywreck={name:'Skywreck Reach',x:350,z:-115,rx:34,rz:26,height:10};
export const skywreckLanding={x:327,z:-103};
export const skywreckRegion=(x:number,z:number)=>x>310&&x<390&&z>-146&&z<-84;
export const skywreckEdge=(x:number,z:number)=>Math.hypot((x-350)/34,(z+115)/26);
export const skywreckHeight=(x:number,z:number)=>10-Math.max(0,Math.min(1,(skywreckEdge(x,z)-.92)/.16))*35;
export const skywreckHull={x:358,z:-123,w:13,d:5};
export const skywreckSites=[{id:'rigging',name:'Rigging supplies',x:334,z:-98},{id:'hold',name:'Lost cargo',x:350,z:-97},{id:'bow',name:'Bow salvage',x:371,z:-109}] as const;
export const skywreckAnimal={x:338,z:-109};
export const skywreckFoes=[{id:'guard',name:'Wreck Shield Bearer',kind:'patrol',x:357,z:-114},{id:'raider',name:'Wreck Scavenger',kind:'goblin',x:365,z:-119},{id:'archer',name:'Wreck Archer',kind:'lookout',x:350,z:-126}] as const;
export const skywreckWalkable=(x:number,z:number)=>skywreckEdge(x,z)<.91&&!(Math.abs(x-skywreckHull.x)<skywreckHull.w/2+.35&&Math.abs(z-skywreckHull.z)<skywreckHull.d/2+.35);
export const skywreckSolid=(x:number,y:number,z:number)=>skywreckRegion(x,z)&&(skywreckEdge(x,z)<1&&y<skywreckHeight(x,z)-.3||Math.abs(x-358)<6.9&&Math.abs(z+123)<2.9&&y<14.8&&y>8);
export const wreckFoeAt=(p:{x:number;z:number})=>skywreckFoes.find(o=>Math.hypot(p.x-o.x,p.z-o.z)<.1);

export const wreckName=(kind:string,p:{x:number;z:number})=>skywreckRegion(p.x,p.z)?skywreckFoes.find(f=>f.kind===kind)?.name:undefined;

export const skywreckBeacon={x:329,z:-106};
export const skywreckScattered=[{id:'ridge',name:'Ridge cargo',x:338,z:-130},{id:'stern',name:'Stern cargo',x:370,z:-119}];
