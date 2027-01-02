import type {Input} from './world';
/** Real-time input transport: rendering frequency must not govern server input expiry. */
export function makeInputHeartbeat(send:(input:Input)=>void){
 let previous='',sentAt=-Infinity;
 return {reset(){previous='';sentAt=-Infinity;},update(input:Input,now:number){
  const signature=`${input.x.toFixed(2)}:${input.z.toFixed(2)}:${input.sprint}:${input.lift}:${input.facing?.toFixed(0)??'free'}`,active=!!(input.x||input.z||input.lift),elapsed=now-sentAt;
  if(signature!==previous&&(!active||elapsed>=50)||active&&elapsed>=65){send(input);previous=signature;sentAt=now;return true;}return false;
 }};
}
