// Shared encounter positions keep rendering, AI and rewards on the same layout.
export const crownwoodCamp={x:-49,z:-57};
export const campChest={x:-54,z:-66,radius:2.8};
export const campRoles=[
 {kind:'patrol',name:'Shield Bearer',home:{x:-48,z:-54},route:[{x:-48,z:-54},{x:-44,z:-51},{x:-41,z:-46},{x:-51,z:-50}]},
 {kind:'goblin',name:'Crownwood Duelist',home:{x:-58,z:-62},route:[{x:-58,z:-62},{x:-57,z:-56},{x:-61,z:-59}]},
 {kind:'lookout',name:'Crownwood Archer',home:{x:-41,z:-65},route:[{x:-41,z:-65},{x:-39,z:-61},{x:-43,z:-63}]}
] as const;
export function segmentDistance(x:number,z:number,a:{x:number;z:number},b:{x:number;z:number}){const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);}
// Reserve canopy width as well as trunk space. The southern fan is the normal camera's approach view.
export function campCanopyClearance(x:number,z:number,padding=0){return Math.hypot((x+49)/(17+padding),(z+59)/(16+padding))<1||
 z>-58-padding&&z<-29+padding&&Math.abs(x+48)<17+padding||
 segmentDistance(x,z,{x:-22,z:-32},{x:-44,z:-53})<7+padding||
 campRoles.some(role=>role.route.some(p=>Math.hypot(x-p.x,z-p.z)<6+padding))||Math.hypot(x-campChest.x,z-campChest.z)<6+padding;}

export const campBell={x:-48,z:-74,radius:2.0};
export const reinforcementHomes=[{x:-53,z:-78},{x:-48,z:-81}] as const;
export function inRetreatLane(p:{x:number;z:number}){return p.z>=-49.5&&segmentDistance(p.x,p.z,{x:-47,z:-49},{x:-33,z:-40})<3;}
