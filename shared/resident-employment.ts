import {businessWorkDemand} from './demand-employment';
import {settlementLivingView} from './settlement-living-model';
import {opportunityBuildings} from './shopper-settlement';
import type {IslandDevelopment,ResidentJob} from './island-development';
import {hasWorkOpportunity,settlementWagesFunded,residentOpportunityJob} from './shopper-settlement';
import {businessOwnerIndex} from './resident-business-model';
import {hasIslandBuilding} from './island-planning';
import {residentPresent,kingdomQuality} from './kingdom';
import {industryRecipes} from './island-industry';
import {marketGoods} from './kingdom-market';
import {settlementVacancy} from './shopper-settlement';
export type ResidentEmployment={job:ResidentJob;business?:string};
export function residentEmploymentOpportunity(home:IslandDevelopment,i:number,target:IslandDevelopment,at:number,exclude=-1,uid?:string,promised?:ResidentJob){
 const job=promised??residentOpportunityJob(home,i),w=home.residents[i],quality=kingdomQuality(target,at),food=settlementLivingView(target,at,quality.food).food,held=uid?target.residents.find(r=>r.incoming?.uid===uid&&r.incoming.job===job)?.incoming:undefined;if(quality.safety<85)return;if(held&&!held.business&&(held.funding??0)>0&&target.economy.startedAt&&opportunityBuildings[job]&&hasIslandBuilding(target,opportunityBuildings[job]!))return {job,pay:'Starting wages reserved',reason:'A reserved '+job+' job with starting wages set aside.',bonus:0};if(food<60)return;
 const demand=businessWorkDemand(target,at,exclude);if(demand?.job===job&&settlementWagesFunded(target,job,exclude))return {job,pay:'Funded public wages',reason:demand.reason,bonus:8};
 const reserved=target.residents.some((r,j)=>j!==exclude&&r.incoming?.job===job&&r.incoming.uid!==uid),occupied=target.residents.some((r,j)=>j!==exclude&&residentPresent(target,j)&&r.job===job);
 if(!reserved&&!occupied&&target.steward.enabled&&(job==='tailor'||job==='alchemist')){const store=job==='tailor'?'tailor':'potions',b=target.businesses?.find(b=>b.store===store&&b.state==='active'&&b.expansion?.state==='complete'&&b.sales>=10&&businessOwnerIndex(target,b)>=0&&(!b.expansion.assistant||b.expansion.assistant===uid||!target.residents.some((r,j)=>j!==exclude&&residentPresent(target,j)&&r.citizen?.uid===b.expansion!.assistant)));if(b&&hasIslandBuilding(target,store)){
  const xp=w.jobXP[job]??0,id=job==='tailor'?(xp>=140?'regalCloaks':xp>=60?'heartweaveCloaks':'travelCloaks'):(xp>=140?'rejuvenationElixirs':xp>=60?'restorativeTonics':'potions'),r=industryRecipes.find(r=>r.id===id)!,batch=Object.entries(r.cost).reduce((n,[good,q])=>n+q*marketGoods.find(g=>g.id===good)!.npcBudget,0)+5;
  if(b.capital>=batch*2)return {job,business:b.owner,pay:'5 business gold per finished batch',reason:b.ownerName+"'s "+(store==='tailor'?'boutique':'apothecary')+' has a funded '+job+' vacancy. Pay: 5 gold per finished batch.',bonus:10};
 }}
 if((job==='tailor'||job==='alchemist')&&target.businesses?.some(b=>b.store===(job==='tailor'?'tailor':'potions')&&['active','paused'].includes(b.state)))return;
 if(hasWorkOpportunity(target,job,at,exclude)&&settlementWagesFunded(target,job,exclude))return {job,pay:'Funded public wages',reason:'A funded '+job+' job matches my skills and goals.',bonus:0};
}
export function employmentMatches(home:IslandDevelopment,i:number,target:IslandDevelopment,offer:ResidentEmployment,at:number,exclude=-1,uid?:string){const current=residentEmploymentOpportunity(home,i,target,at,exclude,uid,offer.job);return current?.job===offer.job&&current.business===offer.business;}
export function residentEmploymentSummary(d:IslandDevelopment,i:number,at:number){const w=d.residents[i],job=residentOpportunityJob(d,i),offer=residentEmploymentOpportunity(d,i,d,at,i,w.citizen?.uid),employed=w.job!=='rest'&&w.job===job;return {job,title:employed?'Working as '+job:offer?'Local '+job+' work is available':'No funded '+job+' vacancy here',detail:employed?'My current job, home and relationships matter when comparing other kingdoms.':offer?offer.reason:'A matching workplace needs an open job and dependable funding. Residents may consider a better offer after settling in.'};}
export function publicAssistantVacancies(d:IslandDevelopment,at:number){return (d.businesses??[]).flatMap(b=>{const job=b.store==='tailor'?'tailor':b.store==='potions'?'alchemist':undefined,e=b.expansion;if(!job||e?.state!=='complete'||b.state!=='active'||!d.steward.enabled||businessOwnerIndex(d,b)<0||b.sales<10||!hasIslandBuilding(d,b.store)||d.residents.some((r,i)=>residentPresent(d,i)&&r.job===job||r.incoming?.job===job))return [];const q=kingdomQuality(d,at);if(q.food<60||q.safety<85||b.capital<(job==='tailor'?30:26))return [];return [{owner:b.ownerName,business:b.owner,job,pay:'5 gold per finished batch',home:settlementVacancy(d)>=0,reason:settlementVacancy(d)>=0?'Paid vacancy with a ready cottage':'Paid vacancy - needs a ready cottage'}];});}
