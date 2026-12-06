export const cloudrest={x:535,z:135,rx:135,rz:105,height:4.5};
export function cloudrestEdge(x:number,z:number){const dx=(x-cloudrest.x)/cloudrest.rx,dz=(z-cloudrest.z)/cloudrest.rz,a=Math.atan2(dz,dx);return Math.hypot(dx,dz)/(1+.055*Math.sin(a*5)+.035*Math.cos(a*3)-.11*Math.exp(-(((a-2.76)/.25)**2)));}
