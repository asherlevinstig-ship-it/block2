/** Normalize keyboard diagonals before camera rotation so component clipping cannot skew them. */
export function keyboardWalkingDirection(forward:number,side:number,yaw:number){
 const scale=1/Math.max(1,Math.hypot(forward,side));
 return {x:(-Math.sin(yaw)*forward+Math.cos(yaw)*side)*scale,z:(-Math.cos(yaw)*forward-Math.sin(yaw)*side)*scale};
}
