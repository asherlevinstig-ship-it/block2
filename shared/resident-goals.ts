import {giftGoal} from './citizen-gift-life';
import {awakeningEvent,citizenClasses} from './citizen-awakening-model';
import {householdFurnitureProvided} from './household-purchase-plans';
import {residentShopOffers} from './resident-shopping-choice';
import {residentAmbitionGoalBonus} from './resident-ambitions-model';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {residentName} from './resident-migration-model';
import {islandCottages,type IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {residentPersonality} from './resident-personality';
import {chooseNpcAction,type NpcOpportunity} from './npc-decisions';
import {type ResidentGoal} from './resident-goals-model';
import {residentJobNames} from './resident-job-skills';
import {masteryThresholds} from './resident-profiles';
import {furnishingNeed} from './resident-furnishing';
import {residentFurniture} from './resident-furnishing-model';
import {hasIslandBuilding} from './island-planning';
import {worldDayDurationMs} from './day-night';
export const residentGoalReview=300000;
function friendship(d:IslandDevelopment,i:number,id:string){const own=d.residents[i].id;return d.friendships.bonds.find(b=>b.a===own&&b.b===id||b.b===own&&b.a===id)?.score??0;}
function placed(d:IslandDevelopment,i:number,item:string,at:number){const w=d.residents[i],f=w.furnishing;return householdFurnitureProvided(d,w.id,item,at)|| (item==='bed'?!!(f?.bedAt||((d.cottages[i].comfort??0)&1)):item==='lamp'?!!f?.lampAt:f?.personal?.item===item);}
function eligible(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];return !foreignShoppingAway(w,at)&&residentPresent(d,i)&&w.migration!=='departing'&&!(w.migration==='arriving'&&at-w.migrationAt<60000);}
function current(d:IslandDevelopment,i:number,g:ResidentGoal,at=Date.now()){const w=d.residents[i];return g.kind==='mastery'?w.jobXP[g.subject as keyof typeof w.jobXP]??0:g.kind==='friendship'?friendship(d,i,g.subject):g.kind==='home'?Number(placed(d,i,g.subject,at)):w.goods.blacksmith;}
function available(d:IslandDevelopment,i:number,g:ResidentGoal,at:number){const w=d.residents[i];return g.kind==='mastery'?w.job===g.subject:g.kind==='home'?!!d.economy.startedAt&&hasIslandBuilding(d,'lumberyard')&&furnishingNeed(d,i,at)?.id===g.subject:g.kind==='equipment'?!!d.economy.startedAt&&hasIslandBuilding(d,'blacksmith')&&(g.target>1?residentShopOffers(d,at).some(o=>o.store==='blacksmith'&&o.quality>=g.target):d.visitors.shelves.blacksmith.target>0):d.friendships.startedAt>0&&d.residents.some((v,j)=>v.id===g.subject&&eligible(d,j,at));}
function options(d:IslandDevelopment,i:number,at:number):NpcOpportunity<ResidentGoal>[]{const w=d.residents[i],result:NpcOpportunity<ResidentGoal>[]=[],add=(kind:ResidentGoal['kind'],subject:string,start:number,target:number,cost:number,base:number,reason:string,weights:NpcOpportunity['weights'],relationship=0)=>{const repeated=w.goals?.history.slice(-2).some(h=>h.kind===kind&&h.subject===subject);result.push({key:kind+':'+subject,value:{kind,subject,startedAt:at,start,target,cost,reason,observed:kind==='home'||kind==='equipment'?Math.min(cost+5,w.savings):start,progressAt:at},base:base+(w.citizen?.life?.awakening?.class&&(kind==='friendship'&&giftGoal(w.citizen.life,residentPersonality(d,i))==='service'||kind==='mastery'&&awakeningEvent(subject)===citizenClasses[w.citizen.life.awakening.class].event)?10:0)+residentAmbitionGoalBonus(w,kind,subject)-(repeated?22:0),weights,reason,relationship});};
 const xp=w.jobXP[w.job]??0,target=masteryThresholds.find(t=>t>xp);if(w.job!=='rest'&&w.job!=='guard'&&target)add('mastery',w.job,xp,target,0,40,'Useful practice can improve my '+residentJobNames[w.job].toLowerCase()+'.',{ambition:18,diligence:12,curiosity:8});
 const need=furnishingNeed(d,i,at);if(d.economy.startedAt&&hasIslandBuilding(d,'lumberyard')&&need)add('home',need.id,0,1,need.gold,40,'I want a '+need.name.toLowerCase()+' for my own home.',{caution:14,curiosity:4,ambition:-8});
 if(d.friendships.startedAt)for(let j=0;j<d.residents.length;j++){if(j===i||!eligible(d,j,at))continue;const id=d.residents[j].id,score=friendship(d,i,id);if(score<60)add('friendship',id,score,score<20?20:60,0,35,'I want to get to know '+residentName(d,j,islandCottages[j].resident)+' through shared meals and time together.',{sociability:22,generosity:14},Math.min(8,score/5));}
 if(d.economy.startedAt&&hasIslandBuilding(d,'blacksmith')){const upgrade=residentPersonality(d,i).ambition>=60?residentShopOffers(d,at).filter(o=>o.store==='blacksmith'&&o.quality>w.goods.blacksmith&&o.quality>1).sort((a,b)=>b.quality-a.quality||a.price-b.price)[0]:undefined;if(upgrade)add('equipment','blacksmith',w.goods.blacksmith,upgrade.quality,upgrade.price,42,'I want to save my own earnings for '+upgrade.name.toLowerCase()+'.',{ambition:20,diligence:10,caution:4});else if(d.visitors.shelves.blacksmith.target>0&&!w.goods.blacksmith)add('equipment','blacksmith',0,1,d.visitors.shelves.blacksmith.price,38,'I want to save my own wages for useful equipment.',{ambition:16,caution:8,diligence:6});}return result;
}
/** Authoritative coarse-clock goal lifecycle. Completion reads real XP, installed items and bonds; no rewards. */
export function advanceResidentGoals(d:IslandDevelopment,i:number,at:number){if(!eligible(d,i,at))return false;const w=d.residents[i];let state=w.goals,changed=false;
 if(state?.active){const g=state.active;if(g.kind==='equipment'){const price=g.target>1?residentShopOffers(d,at).filter(o=>o.store==='blacksmith'&&o.quality>=g.target).sort((a,b)=>a.price-b.price)[0]?.price:d.visitors.shelves.blacksmith.price;if(price!==undefined&&g.cost!==price){g.cost=price;changed=true;}}const value=current(d,i,g,at),metric=g.kind==='home'||g.kind==='equipment'?Math.min(g.cost+5,w.savings):value;if(metric>(g.observed??g.start)){g.observed=metric;g.progressAt=at;changed=true;}const done=value>=g.target,review=at>=state.nextAt;
  if(done||review&&at-g.startedAt>=residentGoalReview&&(!available(d,i,g,at)||at-(g.progressAt??g.startedAt)>=worldDayDurationMs*2)){
   state.history.push({kind:g.kind,subject:g.subject,at,outcome:done?'completed':'revised'});state.history=state.history.slice(-6);delete state.active;state.nextAt=done?at+120000:at;changed=true;
  }else{if(review){state.nextAt=at+residentGoalReview;return true;}return changed;}
 }
 if(state&&at<state.nextAt)return changed;
 const selected=chooseNpcAction(residentPersonality(d,i),options(d,i,at),at);if(!state){if(!selected)return false;state=w.goals={nextAt:at,history:[]};}
 state.nextAt=at+(selected?residentGoalReview:60000);if(selected)state.active=selected.opportunity.value;return true;
}
export function residentGoalView(d:IslandDevelopment,i:number){const w=d.residents[i],state=w.goals,g=state?.active,latest=state?.history.at(-1);if(!g)return {title:latest?.outcome==='completed'?'Personal goal completed':'Finding a personal goal',reason:latest?.outcome==='completed'?'Taking a moment before choosing what comes next.':'Goals emerge from personality and available opportunities.',progress:latest?.outcome==='completed'?1:0,detail:latest?.outcome==='completed'?'Completed':'No suitable goal yet'};
 const value=current(d,i,g),done=value>=g.target,person=residentName(d,d.residents.findIndex(w=>w.id===g.subject),islandCottages.find(c=>c.id===g.subject)?.resident??'a neighbour'),f=residentFurniture.find(f=>f.id===g.subject),title=g.kind==='mastery'?'Improve '+residentJobNames[g.subject as keyof typeof residentJobNames]:g.kind==='home'?'Furnish my home: '+(f?.name??'furniture'):g.kind==='friendship'?(g.target===20?'Befriend ':'Grow closer to ')+person:g.target>1?'Upgrade my equipment':'Buy useful equipment';
 let progress=Math.max(0,Math.min(1,(value-g.start)/(g.target-g.start))),detail=g.kind==='mastery'?value+' / '+g.target+' XP':g.kind==='friendship'?value+' / '+g.target+' bond':done?'Achieved':w.savings+' / '+((g.kind==='equipment'&&g.target===1?d.visitors.shelves.blacksmith.price:g.cost)+5)+' gold (includes 5 for essentials)';
 if(!done&&(g.kind==='home'||g.kind==='equipment')){const cost=g.kind==='equipment'&&g.target===1?d.visitors.shelves.blacksmith.price:g.cost;progress=Math.min(.8,w.savings/Math.max(1,cost+5)*.8);const purchased=g.kind==='home'&&w.furnishing?.trip?.item===g.subject&&w.furnishing.trip.outcome==='bought';if(purchased){progress=.9;detail='Purchased · Bringing it home and placing it';}else if(w.savings>=cost+5)detail=g.kind==='home'?'Savings ready · Waiting for real crafting and delivery':(g.target>1?d.market.listings.some(l=>l.quantity>0&&['masterworkKits','temperedKits'].includes(l.good)):d.visitors.shelves.blacksmith.stock)?'Savings ready · Will buy during a shopping trip':'Savings ready · Waiting for shop stock';}
 return {title,reason:g.reason,progress,detail};
}
