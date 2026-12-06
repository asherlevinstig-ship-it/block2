export const wildheart={x:137,z:-91,rx:37,rz:29,height:6.5};
export const wildheartMeadow={x:118,z:-85};
export const wildheartOverlook={id:'whisperleaf',name:'Whisperleaf Overlook',x:98,z:-100,radius:3.4,height:9.2};
export const wildheartCache={x:96.2,z:-101.4};
export const wildheartTrail=[{x:115,z:-72},{x:118,z:-77},{x:120,z:-82},{x:125,z:-85},{x:132,z:-87},{x:141,z:-95},{x:145,z:-102}];
export const wildheartArrivalClear=(x:number,z:number)=>Math.hypot(x-wildheartMeadow.x,z-wildheartMeadow.z)<5||wildheartTrail.some(p=>Math.hypot(p.x-x,p.z-z)<3);
export const wildheartCacheBlocks=(x:number,z:number)=>Math.abs(x-wildheartCache.x)<.75&&Math.abs(z-wildheartCache.z)<.55;
export const wildheartPad={x:110,z:-78},sanctuaryGuide={x:114,z:-80};
export const wildheartRegion=(x:number,z:number)=>x>94&&x<180&&z< -49&&z> -129;
export function wildheartEdge(x:number,z:number){const dx=(x-wildheart.x)/wildheart.rx,dz=(z-wildheart.z)/wildheart.rz,a=Math.atan2(dz,dx);return Math.hypot(dx,dz)/(1+.035*Math.sin(a*5));}
export function wildheartHeight(x:number,z:number){return Math.hypot(x-wildheartOverlook.x,z-wildheartOverlook.z)<3.6?wildheartOverlook.height:wildheartMainHeight(x,z);}
export function wildheartMainHeight(x:number,z:number){return wildheart.height+.7*Math.sin((x-110)*.065)*Math.cos((z+80)*.08)+2*Math.exp(-((x-151)**2+(z+107)**2)/110)-Math.max(0,Math.min(1,(wildheartEdge(x,z)-.94)/.16))*30;}
export const wildheartWalkable=(x:number,z:number)=>(wildheartEdge(x,z)<.93||Math.hypot(x-wildheartOverlook.x,z-wildheartOverlook.z)<2.95)&&!wildheartCacheBlocks(x,z);
export const sanctuaryAnimals=[{id:'stag-a',kind:'stag',x:126,z:-77},{id:'stag-b',kind:'stag',x:135,z:-75},{id:'fox-a',kind:'fox',x:121,z:-94},{id:'fox-b',kind:'fox',x:130,z:-101},{id:'wolf-a',kind:'wolf',x:150,z:-106},{id:'wolf-b',kind:'wolf',x:157,z:-99},{id:'boar-a',kind:'boar',x:149,z:-80},{id:'boar-b',kind:'boar',x:158,z:-87},{id:'wolf-c',kind:'wolf',x:130,z:-112}] as const;
export function sanctuaryPosition(a:typeof sanctuaryAnimals[number],now:number){const i=sanctuaryAnimals.indexOf(a),clock=now/1000+i*3,cycle=Math.floor(clock/10),part=clock%10,t=cycle*.65+Math.min(part/6,1)*.65+i*1.73,walking=part<6,r=2.5;return {x:a.x+Math.sin(t)*r,z:a.z+Math.cos(t*.8)*r,heading:Math.atan2(Math.cos(t),-Math.sin(t*.8)*.8)*180/Math.PI,moving:walking};}
