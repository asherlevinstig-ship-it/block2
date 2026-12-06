import {skywreckHull} from './skywreck-layout';
import {campDressings} from './camp-dressing-layout';
const arrowCover=[...campDressings,{...skywreckHull,id:'skywreck-hull',model:'hull',yaw:0}];
type Point={x:number;z:number};
// Intersect the same rotated footprints used by walking and the visible props.
export function arrowBlock(from:Point,to:Point){
 let first:{x:number;z:number;t:number;id:string}|undefined;
 for(const p of arrowCover){if(p.model==='weapon-rack')continue;const a=p.yaw*Math.PI/180,c=Math.cos(a),s=Math.sin(a),ax=(from.x-p.x)*c-(from.z-p.z)*s,az=(from.x-p.x)*s+(from.z-p.z)*c,dx=(to.x-from.x)*c-(to.z-from.z)*s,dz=(to.x-from.x)*s+(to.z-from.z)*c;let lo=0,hi=1;
  for(const [origin,delta,half] of [[ax,dx,p.w/2],[az,dz,p.d/2]]){if(Math.abs(delta)<1e-8){if(Math.abs(origin)>half){lo=2;break;}}else{let near=(-half-origin)/delta,far=(half-origin)/delta;if(near>far)[near,far]=[far,near];lo=Math.max(lo,near);hi=Math.min(hi,far);}}
  if(lo<=hi&&lo>=0&&lo<.999&&(!first||lo<first.t))first={x:from.x+(to.x-from.x)*lo,z:from.z+(to.z-from.z)*lo,t:lo,id:p.id};
 }return first;
}
export const duelistWindup=1100,duelistSpeed=8.2,duelistRecovery=1900,duelistWidth=.85,duelistMaxTravel=4.2;
