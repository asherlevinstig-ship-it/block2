export const firstFlightStages=['name','summon','mount','takeoff','rings','land','dismiss','return','done'] as const;
export type FirstFlightStage=typeof firstFlightStages[number];
export type FirstFlightLesson={stage:FirstFlightStage;rings:number;named:boolean;completedAt?:number;celebrateAt?:number};
export function readFirstFlight(raw:unknown):FirstFlightLesson|undefined{const r=raw as any;if(!r||!firstFlightStages.includes(r.stage))return;const rings=typeof r.rings==='number'&&Number.isFinite(r.rings)?Math.max(0,Math.min(3,Math.floor(r.rings))):0;const b:FirstFlightLesson={stage:r.stage,rings,named:r.named===true};for(const key of ['completedAt','celebrateAt'] as const)if(typeof r[key]==='number'&&Number.isFinite(r[key])&&r[key]>0)b[key]=Math.floor(r[key]);return b;}
