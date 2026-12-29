import type {IslandDevelopment} from './island-development';
import {visitorRecognition} from './visitor-help';
import {ownedLandEdge} from './kingdom-territory-model';
import {kingdomOrigin} from './kingdom-atlas';
import {hasIslandBuilding} from './island-planning';
import {waterContains} from './island-resources';
import {marketGoods} from './kingdom-market';
import {escortMatches,type VisitorEscort} from './visitor-escort-model';
import type {CommissionOffer} from './visitor-commission';
export const visitorEscortReward=32;
export function visitorEscortOffer(d:IslandDevelopment,visitor:string|undefined,at:number,budget:number):CommissionOffer|undefined{
 const ship=d.steward.contracts?.cargo;if(!visitor||!ship||ship.exportOrder||ship.gold<=0||ship.quantity<=0||ship.quantity>8||ship.state!=='flying'||!/^[a-f0-9]{24}$/i.test(ship.supplier)||budget<visitorEscortReward||d.hall.tier<2||!hasIslandBuilding(d,'airship-dock')||(visitorRecognition(d,visitor,at)?.score??0)<25||ship.arriveAt-at<30000||ship.arriveAt-at>600000)return;
 const origin=kingdomOrigin(d.worldSlot??0),landing={x:ship.to.x-origin.x,z:ship.to.z-origin.z+700};if(ownedLandEdge(d,landing.x,landing.z)>.85||waterContains(d.resources,landing.x,landing.z,2))return;
 const id='escort:'+ship.id+':'+ship.departAt;if(d.visitorCommissions?.last?.id===id)return;
 const inward=Math.atan2(-landing.x,700-landing.z),enemies:{x:number;z:number;health:number;attackAt:number}[]=[];for(const side of [-.6,.6,-1.2,1.2,0]){const a=inward+side,p={x:landing.x+Math.sin(a)*8,z:landing.z+Math.cos(a)*8};if(ownedLandEdge(d,p.x,p.z)>.84||waterContains(d.resources,p.x,p.z,1)||enemies.some(e=>Math.hypot(e.x-p.x,e.z-p.z)<3))continue;enemies.push({...p,health:56,attackAt:0});if(enemies.length===2)break;}if(enemies.length!==2)return;
 const escort:VisitorEscort={cargo:ship.id,supplier:ship.supplier,good:ship.good,quantity:ship.quantity,departAt:ship.departAt,arriveAt:ship.arriveAt,landing,phase:'approach',startedAt:0,lastAt:at,deliveredAt:0,integrity:100,enemies};
 return {id,kind:'escort',title:'Escort the supply airship',reason:ship.quantity+' '+(marketGoods.find(g=>g.id===ship.good)?.name??'supplies')+' from '+ship.supplierName+' · Protect unloading',point:landing,reward:visitorEscortReward,quantity:ship.quantity,target:id,escort};
}
export function escortDelivered(d:IslandDevelopment,e:VisitorEscort,acceptedAt:number){return d.steward.contracts?.history.some(r=>r.id===e.cargo&&r.good===e.good&&r.quantity===e.quantity&&r.at>=Math.max(e.arriveAt,acceptedAt))??false;}
/** Saved world evidence, not a client success flag. No reward is paid by this observer. */
export function observeEscort(d:IslandDevelopment,at:number,actual:{x:number;z:number;health:number}[],participants:{kingdom:string;at:number}[]){
 const a=d.visitorCommissions?.active,e=a?.escort;if(a?.kind!=='escort'||!e||at<a.acceptedAt)return {changed:false,failed:false};
 const cargo=d.steward.contracts?.cargo;let changed=false;
 if(!escortMatches(e,cargo)){
  if(e.phase==='cleared'&&escortDelivered(d,e,a.acceptedAt)){e.phase='delivered';e.deliveredAt=at;return {changed:true,failed:false,delivered:true};}
  return {changed:false,failed:e.phase!=='delivered'};
 }
 if(e.phase==='approach'&&at>=e.arriveAt-20000){e.phase='defending';e.startedAt=e.lastAt=at;changed=true;}
 if(e.phase!=='defending')return {changed,failed:false};
 for(const [i,h]of actual.entries()){if(i>=2||!Number.isFinite(h.health)||h.health<0)continue;const health=Math.min(e.enemies[i].health,Math.floor(h.health));if(health!==e.enemies[i].health){e.enemies[i].health=health;changed=true;}}
 const hit=participants.filter(p=>p.kingdom===a.acceptedBy&&p.at>=a.acceptedAt&&p.at<=at).sort((a,b)=>b.at-a.at)[0];if(hit&&hit.at>a.contributedAt){a.contributedAt=hit.at;changed=true;}
 if(e.enemies.every(x=>x.health===0)){e.phase='cleared';if(a.contributedAt)a.clearedAt=at;return {changed:true,failed:false};}
 if(at>=e.arriveAt){for(let i=0;i<e.enemies.length;i++){const enemy=e.enemies[i],p=actual[i];if(!enemy.health||!p||Math.hypot(p.x-e.landing.x,p.z-e.landing.z)>2.5||at-enemy.attackAt<2000)continue;enemy.attackAt=at;e.integrity=Math.max(0,e.integrity-15);changed=true;}}
 return {changed,failed:e.integrity<=0||at-e.startedAt>=90000};
}
