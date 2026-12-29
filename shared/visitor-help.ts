import type {IslandDevelopment} from './island-development';
import {recordAidTrust} from './kingdom-trade-trust';
import {tradeBuildStamp} from './steward-repeat-trade';
import {roadSite} from './construction-roads';
import {marketGoods} from './kingdom-market';
import type {VisitorCommission} from './visitor-commission-model';
import type {VisitorHelp,VisitorProject} from './visitor-help-model';

export function visitorProject(d:IslandDevelopment,key:string|undefined):VisitorProject|undefined{if(!key)return;const build=tradeBuildStamp(d,key),site=roadSite(d,key);return build&&site&&!build.completedAt?{key,stamp:build.stamp,name:build.name,point:{...site.entrance}}:undefined;}
/** Called only inside the same two-profile completion transaction that delivers and pays. */
export function recordVisitorHelp(d:IslandDevelopment,a:VisitorCommission,visitor:string,kingdomName:string,at:number){
 const b=d.visitorCommissions!;if(b.history?.some(r=>r.id===a.id))return false;
 const project=a.project&&tradeBuildStamp(d,a.project.key)?.stamp===a.project.stamp?a.project:undefined,q=d.adventurersGuild?.resourceQuest;
 const record:VisitorHelp={id:a.id,visitor,name:a.acceptedName,at,reward:a.reward,kind:a.kind,quantity:a.quantity,...(a.good?{good:a.good}:{}),...(a.target?{target:a.target}:{}),...(project?{project}:{}),...(a.kind==='escort'&&a.escort?{shipment:{good:a.escort.good,quantity:a.escort.quantity,at:a.escort.deliveredAt}}:{}),completedAt:a.kind!=='supply'?at:0,baseline:a.kind==='quarry'?(q?.delivered??0):0};
 b.history=[...(b.history??[]),record].slice(-16);
 return recordAidTrust(d,visitor,kingdomName,a.kind==='quarry'?'cleared':a.kind==='escort'?'escorted':'supplied',at);
}
/** Completion is a separate observed event; moving or replacing a building invalidates its link. */
export function observeVisitorHelp(d:IslandDevelopment,at:number){let changed=false;for(const r of d.visitorCommissions?.history??[]){if(!r.project||r.completedAt||at<r.at)continue;const p=tradeBuildStamp(d,r.project.key);if(p&&p.stamp===r.project.stamp&&p.completedAt>=r.at&&p.completedAt<=at){r.completedAt=p.completedAt;changed=true;}}return changed;}
export type VisitorRecognition={score:number;rank:string;helped:number;name:string;greeting:string;result?:{id:string;at:number;text:string;complete:boolean;point?:{x:number;z:number}}};
/** One visitor's host opinion and most recent confirmed help. Never a list of private relationships. */
export function visitorRecognition(d:IslandDevelopment,id:string|undefined,at:number):VisitorRecognition|undefined{
 if(!id)return;const partner=d.tradePartners?.find(p=>p.id===id&&p.lastAt<=at&&p.help&&p.help.at<=at);if(!partner)return;
 const helped=partner.help!.count,score=Math.min(partner.score,helped*8),rank=score>=60?'Honoured helper':score>=25?'Trusted helper':'Known helper';
 const r=[...(d.visitorCommissions?.history??[])].reverse().find(r=>r.visitor===id&&r.at<=at);let result:VisitorRecognition['result'];
 if(r){const p=r.project&&tradeBuildStamp(d,r.project.key),matching=p&&p.stamp===r.project!.stamp,complete=!!matching&&p.completedAt>=r.at&&p.completedAt<=at,good=marketGoods.find(g=>g.id===r.good)?.name??'supplies';
  let text=r.kind==='escort'&&r.shipment?r.shipment.quantity+' '+(marketGoods.find(g=>g.id===r.shipment!.good)?.name??'supplies')+' arrived safely · You protected the shipment.':r.kind==='quarry'?'You helped clear the quarry.':r.quantity+' '+good+' delivered'+(matching?' for '+r.project!.name:'.');
  if(r.kind==='supply'&&matching)text=complete?r.project!.name+' finished · You delivered '+r.quantity+' '+good+'.':text+' · Building in progress.';
  const q=d.adventurersGuild?.resourceQuest;if(r.kind==='quarry'&&q&&(q.id===r.target||q.attack?.id===r.target)&&q.delivered>r.baseline)text='Quarry reopened · Workers have brought home '+(q.delivered-r.baseline)+' stone since your help.';
  result={id:r.id,at:r.at,text,complete:r.kind!=='supply'||complete,...(matching?{point:{...r.project!.point}}:{})};
 }
 const name=r?.name??'Helper';return {score,rank,helped,name,greeting:'Welcome back, '+name+'!',...(result?{result}:{})};
}
