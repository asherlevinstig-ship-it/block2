export const weaverTrialGround={x:35,z:64,radius:10.5,height:.6};
export const weaverTrialEntrance={x:35,z:51,radius:3};
export const weaverTrialHomes=[{x:31,z:65,kind:'weaver-scout' as const},{x:39,z:65,kind:'weaver-guard' as const}];
export const inWeaverTrial=(p:{x:number;z:number},padding=0)=>Math.hypot(p.x-35,p.z-64)<=10.5+padding;
export const isWeaverEnemy=(g:{kind:string})=>g.kind==='weaver-scout'||g.kind==='weaver-guard';
export type WeaverTrialProgress={phase:'active'|'cleared'|'retreated';step:'prism'|'blade'|'ward'|'done';startedAt:number;changedAt:number;finishedAt:number;message:string};

export const weaverTrialPillars=[0,.8,1.6,2.4,3.9,4.7,5.5].map(a=>({x:35+Math.sin(a)*11.6,z:64+Math.cos(a)*11.6}));
export const weaverTrialBlocks=(x:number,z:number)=>Math.abs(x-37)<.65&&Math.abs(z-51)<.6||weaverTrialPillars.some(p=>Math.hypot(x-p.x,z-p.z)<.65);
