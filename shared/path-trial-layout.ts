export const pathTrialGround={x:-34,z:-98,radius:10.5};
export const pathTrialEntrance={x:-34,z:-85,radius:3};
export const pathTrialHomes=[{x:-39,z:-102,kind:'trial-beast' as const},{x:-29,z:-102,kind:'trial-hunter' as const}];
export const pathTrialCover=[{x:-38,z:-96,radius:1.15},{x:-30,z:-98,radius:1.15}];
export const trialBeastHealth=190,trialHunterHealth=120;
export const inPathTrial=(p:{x:number;z:number},padding=0)=>Math.hypot(p.x-pathTrialGround.x,p.z-pathTrialGround.z)<=pathTrialGround.radius+padding;
export const inTrialCover=(x:number,z:number)=>pathTrialCover.some(p=>Math.hypot(x-p.x,z-p.z)<p.radius+.35);
export function trialShotBlock(a:{x:number;z:number},b:{x:number;z:number}){const dx=b.x-a.x,dz=b.z-a.z,d=dx*dx+dz*dz;let first:typeof pathTrialCover[number]&{t:number}|undefined;for(const p of pathTrialCover){const t=d?((p.x-a.x)*dx+(p.z-a.z)*dz)/d:0;if(t>0&&t<1&&Math.hypot(a.x+dx*t-p.x,a.z+dz*t-p.z)<p.radius+.12&&(!first||t<first.t))first={...p,t};}return first;}

export const isPathTrialEnemy=(e:{kind:string})=>e.kind==='trial-beast'||e.kind==='trial-hunter';
