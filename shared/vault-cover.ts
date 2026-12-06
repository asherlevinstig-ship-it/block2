import {dungeonPillars} from './dungeon-layout';
type Point={x:number;z:number};
export function vaultShotBlock(a:Point,b:Point){const steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.15));for(let i=1;i<=steps;i++){const t=i/steps,p={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};if(dungeonPillars.some(q=>Math.abs(p.x-q.x)<.95&&Math.abs(p.z-q.z)<.95))return p;}return undefined;}
