type Position={x:number;z:number;walkVX:number;walkVZ:number;moving:boolean};
/** Client-only reconciliation. Server movement/collision and gameplay authority stay unchanged. */
export function makeWalkingReconciliation(){
 let anchor:Position|undefined,receivedAt=0,relocate=false;
 return {
  reset(){anchor=undefined;receivedAt=0;relocate=false;},
  observe(server:Position,at:number){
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
   const age=Math.max(0,Math.min(.1,(at-receivedAt)/1000)),x=anchor.x+(anchor.moving?anchor.walkVX*age:0),z=anchor.z+(anchor.moving?anchor.walkVZ*age:0),dx=x-local.x,dz=z-local.z,error=Math.hypot(dx,dz);
   const deadzone=(local.moving||anchor.moving) ? .25 : .015;
   if(error<=deadzone)return false;
   const seconds=Math.max(0,Math.min(.05,dt)),speed=Math.max(6,Math.hypot(anchor.walkVX,anchor.walkVZ)+4),amount=Math.min((error-deadzone)*(1-Math.exp(-seconds*10)),speed*seconds),ratio=amount/error;
   local.x+=dx*ratio;local.z+=dz*ratio;return false;
  }
 };
}
