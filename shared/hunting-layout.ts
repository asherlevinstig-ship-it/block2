export const boarGlade={x:-69,z:-28};export const boarHealth=110;
export const boarHomes=[{...boarGlade},{x:-82,z:-24},{x:-84,z:-37},{x:-64,z:-41}] as const;
export const huntingTrail=[{x:-33,z:-42},{x:-48,z:-34},{x:-61,z:-28},{...boarGlade}] as const;
export const inHuntingGlade=(p:{x:number;z:number},padding=0)=>boarHomes.some(home=>Math.hypot(p.x-home.x,p.z-home.z)<10+padding);

export const deerMeadow={x:-77,z:-46};
export const deerHealth=60;
export const deerTrail=[{x:-69,z:-28},{x:-74,z:-35},{...deerMeadow}] as const;
export const inDeerMeadow=(p:{x:number;z:number},padding=0)=>Math.hypot(p.x-deerMeadow.x,p.z-deerMeadow.z)<14+padding;
export const wolfWood={x:-77,z:-64};
export const wolfHealth=90;
export const wolfTrail=[{...deerMeadow},{x:-75,z:-53},{...wolfWood}] as const;
export const inWolfWood=(p:{x:number;z:number},padding=0)=>Math.hypot(p.x-wolfWood.x,p.z-wolfWood.z)<9+padding;
export const isWildlife=(e:{kind:string})=>e.kind==='boar'||e.kind==='deer'||e.kind==='wolf';
export const wildlifeName=(e:{kind:string})=>e.kind==='wolf'?'Woodland Wolf':e.kind==='deer'?'Meadow Stag':'Wild Boar';
