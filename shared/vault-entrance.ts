/** One small encounter before the larger hall, with a safe portal behind it. */
export const vaultGatekeeper={x:0,z:258,health:110};
export const entranceSeal={x:0,z:254,w:9};
export const entranceCache={x:5,z:260,name:'Gatekeeper Supply Chest'};
export const inEntranceArena=(p:{x:number;z:number})=>Math.abs(p.x)<8.4&&p.z>254.8&&p.z<265.4;
export const atEntranceThreshold=(p:{x:number;z:number})=>inEntranceArena(p)&&p.z<260.5;
export const entranceSealSolid=(x:number,z:number)=>Math.abs(x)<4.9&&Math.abs(z-entranceSeal.z)<.85;
export const gatekeeperRadius=(strike:string)=>strike==='sweep'?3.5:2.1;
