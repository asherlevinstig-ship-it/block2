/** Windward route and obstacle layout; no player-specific gates or invisible bridges. */
export const ridgeLaunch={x:654,z:118};
export const ridgeAscent=[{x:567,z:100},{x:575,z:88},{x:570,z:67}];
export const ridgeTraverse=[{x:570,z:67},{x:596,z:85},{x:617,z:102},{x:633,z:115},ridgeLaunch];
export const ridgeLink=[{x:613,z:139},{x:627,z:125},{x:633,z:115}];
export const ridgeRocks=[{x:582,z:65,w:11,h:5,d:8},{x:604,z:99,w:8,h:3.8,d:6},{x:640,z:103,w:10,h:4,d:7},{x:638,z:133,w:9,h:3,d:6}];
export const ridgeWalls=[{x:570,z:62,w:8,d:.8,h:3.1},{x:565,z:66,w:.8,d:8,h:3.8}];
export function ridgeSolidTop(x:number,z:number){for(const r of ridgeRocks)if(Math.hypot((x-r.x)/(r.w*.32+.3),(z-r.z)/(r.d*.32+.3))<1)return r.h;for(const w of ridgeWalls)if(Math.abs(x-w.x)<w.w/2+.3&&Math.abs(z-w.z)<w.d/2+.3)return w.h;return 0;}
export const inWindwardRidge=(x:number,z:number)=>x>555&&x<721&&z>49&&z<146;
