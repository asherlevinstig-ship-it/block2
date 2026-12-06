/** New silhouettes occupy explicit footprints outside existing travel and combat lanes. */
export const cloudrestRuinTowers=[{key:'ruin-tower',x:527,z:89,w:7,h:10,d:7,yaw:25},{key:'ruin-tower-round',x:564,z:58,w:7,h:7,d:7,yaw:170}];
export function ruinTowerTop(x:number,z:number){for(const t of cloudrestRuinTowers)if(Math.hypot(x-t.x,z-t.z)<3.5)return t.h;return 0;}
