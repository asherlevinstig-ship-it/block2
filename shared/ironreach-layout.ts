export const ironreach={id:'frontier:ironreach',name:'Ironreach',x:1860,z:-160,rx:190,rz:140};
export const ironreachLanding={id:ironreach.id,name:'Ironreach Landing',x:1702,z:-150,y:12.2};
export const ironreachDeposit={id:'ironreach',name:'Ironbound Seam',x:1880,z:-190,level:3,risk:'adventurous' as const,description:'Armoured sentinels guard rich iron. Carry 12 ore home for two resident iron tool kits.'} as const;
export const ironreachTrail=[ironreachLanding,{x:1755,z:-160},{x:1810,z:-208},{x:1845,z:-205},ironreachDeposit];
export const ironreachFoes=[{x:1872,z:-188,kind:'patrol' as const,health:190,name:'Ironbound Sentinel',role:'warden'},{x:1890,z:-193,kind:'goblin' as const,health:150,name:'Ridge Blade',role:'revenant'}] as const;
export const ironreachFoeAt=(p:{x:number;z:number})=>ironreachFoes.find(f=>Math.hypot(f.x-p.x,f.z-p.z)<.1);
export const ironreachRegion=(x:number,z:number)=>Math.abs(x-ironreach.x)<ironreach.rx+14&&Math.abs(z-ironreach.z)<ironreach.rz+14;
export const ironreachAirspace=(x:number,z:number)=>x>=1530&&x<=2080&&z>=-330&&z<=85;
export function ironreachEdge(x:number,z:number){const a=Math.atan2((z-ironreach.z)/ironreach.rz,(x-ironreach.x)/ironreach.rx);return Math.hypot((x-ironreach.x)/ironreach.rx,(z-ironreach.z)/ironreach.rz)/(1+.025*Math.sin(a*7)+.02*Math.cos(a*11));}
export function ironreachHeight(x:number,z:number){const camp=Math.hypot(x-ironreachLanding.x,z-ironreachLanding.z),ramp=Math.max(0,Math.min(1,(camp-26)/65)),ridge=26*Math.exp(-(((x-1950)/65)**2+((z+135)/70)**2))+14*Math.exp(-(((x-1840)/90)**2+((z+238)/45)**2));return 12+ramp*(ridge+3+Math.sin(x*.037)*1.6+Math.cos(z*.044)*1.2);}
export const ironreachWalkable=(x:number,z:number)=>ironreachRegion(x,z)&&ironreachEdge(x,z)<.93;
export function ironreachJourney(fraction:number){const lengths=ironreachTrail.slice(1).map((p,i)=>Math.hypot(p.x-ironreachTrail[i].x,p.z-ironreachTrail[i].z));let left=Math.max(0,Math.min(1,fraction))*lengths.reduce((a,b)=>a+b,0);for(let i=0;i<lengths.length;i++){if(left<=lengths[i]){const t=left/lengths[i],a=ironreachTrail[i],b=ironreachTrail[i+1];return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,heading:Math.atan2(b.x-a.x,b.z-a.z)*180/Math.PI};}left-=lengths[i];}return {...ironreachDeposit,heading:0};}

export const ironreachGuardTrail=(i:number)=>'ironreach-guard:'+i;
