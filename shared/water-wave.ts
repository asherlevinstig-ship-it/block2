/** Visible low lake waves, tapered to zero at the shoreline. */
export function silvermereWave(x:number,z:number,time:number,shoreFraction:number){const fade=Math.max(0,Math.min(1,(1-shoreFraction)*5));if(!fade)return 0;return (Math.sin(x*.63+z*.22-time*1.6)*.14+Math.cos(z*.82-x*.17-time*1.13)*.075)*fade;}
