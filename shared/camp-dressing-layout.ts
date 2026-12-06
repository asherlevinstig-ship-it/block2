import {segmentDistance} from './camp-layout';
export const campDressings=[
 {id:'archer-cover',model:'camp-cover',x:-43,z:-59,w:3.2,d:.7,h:1.7,yaw:-30},
 {id:'western-tent',model:'camp-tent',x:-63,z:-70,w:4.4,d:3.3,h:2.2,yaw:25},
 {id:'ridge-tent',model:'camp-tent',x:-35,z:-72,w:3.6,d:3,h:2.1,yaw:-30},
 {id:'camp-weapon-rack',model:'weapon-rack',x:-59,z:-70.5,w:1.6,d:.65,h:1.5,yaw:15},
 {id:'camp-supply-stack',model:'market-crate',x:-36,z:-68,w:2.2,d:1.5,h:1.15,yaw:-20}
] as const;
export function inCampProp(x:number,z:number,padding=.25){return campDressings.some(p=>{const a=p.yaw*Math.PI/180,dx=x-p.x,dz=z-p.z,localX=dx*Math.cos(a)-dz*Math.sin(a),localZ=dx*Math.sin(a)+dz*Math.cos(a);return Math.abs(localX)<p.w/2+padding&&Math.abs(localZ)<p.d/2+padding;});}
export const campFootpaths:[{x:number;z:number},{x:number;z:number}][]=[
 [{x:-48,z:-48},{x:-49,z:-61}],[{x:-49,z:-61},{x:-54,z:-66}],
 [{x:-54,z:-66},{x:-62,z:-68}],[{x:-49,z:-61},{x:-41,z:-65}],
 [{x:-58,z:-62},{x:-55,z:-58}]
];
export function campPathDistance(x:number,z:number){return Math.min(...campFootpaths.map(([a,b])=>segmentDistance(x,z,a,b)));}
