/** Perspective framing for the private 12m home. No renderer or gameplay state required. */
export type HomeCameraFrame={eye:{x:number;y:number;z:number};target:{x:number;y:number;z:number};distance:number;safe:{left:number;right:number;top:number;bottom:number}};
export function homeCameraFrame(room:{x:number;z:number},player:{x:number;y:number;z:number},yaw:number,pitch:number,zoom:number,width:number,height:number):HomeCameraFrame{
 const w=Math.max(1,width),h=Math.max(1,height),phone=w<=650,z=Math.max(0,Math.min(1,zoom));
 const safe={left:phone?18:w>=1100?315:35,right:w-(phone?18:w>=1100?185:35),top:phone?230:145,bottom:h-(phone?225:160)};
 if(safe.bottom-safe.top<180){safe.top=Math.min(110,h*.2);safe.bottom=Math.max(safe.top+80,h-115);}
 const elevation=Math.max(.52,Math.min(1.1,pitch+.22)),sy=Math.sin(yaw),cy=Math.cos(yaw),se=Math.sin(elevation),ce=Math.cos(elevation);
 const direction={x:sy*ce,y:se,z:cy*ce},right={x:cy,y:0,z:-sy},up={x:-sy*se,y:ce,z:-cy*se};
 const tanV=Math.tan(56*Math.PI/360),tanH=tanV*w/h,biasX=(safe.left+safe.right)/w-1,biasY=1-(safe.top+safe.bottom)/h;
 const halfX=(safe.right-safe.left)/w,halfY=(safe.bottom-safe.top)/h;
 let fit=12;
 for(const x of [-6.45,6.45])for(const y of [-1.8,2.7])for(const qz of [-6.45,6.45]){
  const depth=x*direction.x+y*direction.y+qz*direction.z,horizontal=x*right.x+qz*right.z,vertical=x*up.x+y*up.y+qz*up.z;
  fit=Math.max(fit,depth+Math.abs(horizontal+biasX*depth*tanH)/(tanH*halfX),depth+Math.abs(vertical+biasY*depth*tanV)/(tanV*halfY));
 }
 fit+=.6;const distance=fit+(5.8-fit)*z,follow=z*z*(3-2*z);
 const centre={x:room.x+(player.x-room.x)*follow,y:1.7+(player.y+1.25-1.7)*follow,z:room.z+(player.z-room.z)*follow};
 const shiftX=biasX*distance*tanH*(1-follow),shiftY=biasY*distance*tanV*(1-follow);
 const target={x:centre.x-right.x*shiftX-up.x*shiftY,y:centre.y-up.y*shiftY,z:centre.z-right.z*shiftX-up.z*shiftY};
 return {eye:{x:target.x+direction.x*distance,y:target.y+direction.y*distance,z:target.z+direction.z*distance},target,distance,safe};
}
