/** Use world displacement rather than input flags to drive visible foot motion. */
export function gaitSpeed(dx:number,dz:number,dt:number){const elapsed=Math.max(.001,dt),distance=Math.hypot(dx,dz),speed=distance/elapsed;return distance>2||speed>14?0:speed;}
export function gaitPlaybackRate(speed:number,duration:number,stride:number,modelScale=1.14){return Math.max(0,Math.min(4,speed*duration/Math.max(.1,stride*(modelScale/1.14))));}
export function turnRate(before:number|undefined,heading:number,dt:number){return before===undefined?0:((heading-before+540)%360-180)/Math.max(.001,dt);}
