type Position={x:number;z:number;walkVX:number;walkVZ:number;moving:boolean};
/** Client-only reconciliation. Server movement/collision and gameplay authority stay unchanged. */
export function makeWalkingReconciliation(){
 let anchor:Position|undefined,receivedAt=0,delay=0,relocate=false,intentX=0,intentZ=0,intentUntil=0;
 return {
  reset(){anchor=undefined;receivedAt=0;delay=0;relocate=false;intentX=intentZ=intentUntil=0;},
  intent(input:{x:number;z:number},at:number){
   const magnitude=Math.hypot(input.x,input.z);
   if(!magnitude){intentX=intentZ=0;intentUntil=0;return;}
   const x=input.x/magnitude,z=input.z/magnitude;
   // Let a new direction reach the server and return before treating its old
   // stationary/turning snapshot as a rejected move. Local collisions still apply.
   if(!intentX&&!intentZ||x*intentX+z*intentZ<.9659){intentX=x;intentZ=z;intentUntil=at+Math.min(600,Math.max(150,delay*2000+100));}
  },
  observe(server:Position,at:number,networkDelayMs=0){
   delay=Number.isFinite(networkDelayMs)?Math.max(0,Math.min(.25,networkDelayMs/1000)):0;
   if(!Number.isFinite(server.x)||!Number.isFinite(server.z))return;
   const changed=!anchor||server.x!==anchor.x||server.z!==anchor.z||server.walkVX!==anchor.walkVX||server.walkVZ!==anchor.walkVZ||server.moving!==anchor.moving;
   if(!changed)return; // Unrelated NPC/economy patches must not make old movement look fresh.
   if(!anchor||Math.hypot(server.x-anchor.x,server.z-anchor.z)>12)relocate=true;
   anchor={x:server.x,z:server.z,walkVX:server.walkVX,walkVZ:server.walkVZ,moving:server.moving};receivedAt=at;
  },
  apply(local:Position,dt:number,at:number,dodging=false){
   if(!anchor)return false;
   if(relocate||Math.hypot(local.x-anchor.x,local.z-anchor.z)>24){
    local.x=anchor.x;local.z=anchor.z;local.walkVX=anchor.walkVX;local.walkVZ=anchor.walkVZ;local.moving=anchor.moving;relocate=false;return true;
   }
   if(dodging)return false;
   // A missing patch is not a command to walk back to an old point. Keep same-direction
   // prediction during a brief delivery gap; a fresh collision/stop still corrects it.
   if(at-receivedAt>250&&anchor.moving&&local.moving&&local.walkVX*anchor.walkVX+local.walkVZ*anchor.walkVZ>0&&(local.x-anchor.x)*anchor.walkVX+(local.z-anchor.z)*anchor.walkVZ>Math.min(.35,delay+.1)*(anchor.walkVX**2+anchor.walkVZ**2))return false;
   const age=Math.max(0,Math.min(.35,delay+Math.min(.1,(at-receivedAt)/1000))),x=anchor.x+(anchor.moving?anchor.walkVX*age:0),z=anchor.z+(anchor.moving?anchor.walkVZ*age:0),dx=x-local.x,dz=z-local.z,error=Math.hypot(dx,dz);
   const deadzone=(local.moving||anchor.moving) ? .25 : .015;
   if(error<=deadzone)return false;
   // While both sides agree on the walking direction, ordinary network drift must
   // not noticeably accelerate or brake the character. Stops, turns and blocked
   // movement keep the faster correction budget so collision authority wins.
   const localSpeed=Math.hypot(local.walkVX,local.walkVZ),serverSpeed=Math.hypot(anchor.walkVX,anchor.walkVZ);
   const aligned=local.moving&&anchor.moving&&localSpeed>.1&&serverSpeed>.1&&(local.walkVX*anchor.walkVX+local.walkVZ*anchor.walkVZ)>localSpeed*serverSpeed*.95;
   const awaitingIntent=at<intentUntil&&local.moving&&localSpeed>.1;
   const seconds=Math.max(0,Math.min(.05,dt)),speed=awaitingIntent?localSpeed*.15:aligned?Math.min(localSpeed,serverSpeed)*.15:Math.max(6,serverSpeed+4),amount=Math.min((error-deadzone)*(1-Math.exp(-seconds*10)),speed*seconds),ratio=amount/error;
   local.x+=dx*ratio;local.z+=dz*ratio;return false;
  }
 };
}
