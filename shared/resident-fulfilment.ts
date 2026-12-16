import {foreignShoppingAway} from './resident-travel-shopping-model';
import type {IslandDevelopment} from './island-development';
import {residentPresent,migrationDuration} from './kingdom';
import {residentPersonality} from './resident-personality';
import {worldDayDurationMs} from './day-night';
import type {ResidentFulfilment} from './resident-fulfilment-model';
export const fulfilmentInterval=60000;
const clamp=(n:number)=>Math.max(0,Math.min(100,Math.round(n)));
function settlement(d:IslandDevelopment,i:number){const w=d.residents[i];return [d.worldSlot??'solo',w.id,w.citizen?.settledAt??w.migrationAt??d.cottages[i].builtAt].join(':');}
function experience(d:IslandDevelopment,i:number){return Object.values(d.residents[i].jobXP).reduce((n,v)=>n+(v??0),0);}
function homeItems(d:IslandDevelopment,i:number,at:number){const f=d.residents[i].furnishing;return Number(!!((d.cottages[i].comfort??0)&1)||!!f?.bedAt&&f.bedAt<=at)+Number(!!f?.lampAt&&f.lampAt<=at)+Number(!!f?.personal&&f.personal.placedAt<=at);}
function localState(d:IslandDevelopment,i:number){const s=d.residents[i].fulfilment;return s?.settlement===settlement(d,i)?s:undefined;}
/** A preference, never an emergency. New arrivals get time to settle before seeking company. */
export function residentCompanyNeed(d:IslandDevelopment,i:number,at:number){const s=localState(d,i);if(!s||at<s.startedAt)return 0;const p=residentPersonality(d,i),last=Math.max(s.startedAt,s.companyAt),wait=(20-p.sociability*.12)*60000;return Math.max(0,Math.min(30,(at-last-wait)/60000*3));}
/** Actual shared social encounters call this; presence alone never manufactures belonging. */
export function noteResidentCompany(d:IslandDevelopment,i:number,at:number){const s=localState(d,i);if(s&&at>=s.startedAt)s.companyAt=Math.max(s.companyAt,at);}
/** Minute-clock sampling, no resource changes or retrospective reward for an old save. */
export function advanceResidentFulfilment(d:IslandDevelopment,i:number,at:number){const w=d.residents[i];if(foreignShoppingAway(w,at)||!residentPresent(d,i)||w.migration==='departing'||w.migration==='arriving'&&at-w.migrationAt<migrationDuration)return false;
 let s=localState(d,i);if(!s){s=w.fulfilment={startedAt:at,nextAt:at+fulfilmentInterval,settlement:settlement(d,i),purpose:w.fulfilment?.purpose??0,belonging:0,attachment:0,frustration:w.fulfilment?.frustration??0,xp:experience(d,i),home:homeItems(d,i,at),companyAt:0,workAt:0,homeAt:0,achievementAt:0};return true;}if(at<s.nextAt)return false;s.nextAt=at+fulfilmentInterval;
 const xp=experience(d,i),items=homeItems(d,i,at),p=residentPersonality(d,i),recent=(when:number,window:number)=>when>=s!.startedAt&&when>0&&at>=when&&at-when<=window;
 if(xp>s.xp)s.workAt=at;s.xp=xp;if(items>s.home)s.homeAt=at;s.home=items;
 for(const event of w.goals?.history??[])if(event.outcome==='completed'&&event.at>=s.startedAt&&event.at<=at)s.achievementAt=Math.max(s.achievementAt,event.at);
 const achievement=recent(s.achievementAt,worldDayDurationMs),working=recent(s.workAt,worldDayDurationMs/4),company=recent(s.companyAt,worldDayDurationMs/2),friend=d.friendships.bonds.some(b=>(b.a===w.id||b.b===w.id)&&b.score>=20&&d.residents.some((v,j)=>v.id===(b.a===w.id?b.b:b.a)&&residentPresent(d,j)));
 const revisions=(w.goals?.history??[]).filter(e=>e.outcome==='revised'&&e.at>=s.startedAt&&e.at<=at&&at-e.at<worldDayDurationMs).length,blocked=(w.mind?.failures??[]).filter(f=>f.until>at&&f.until<=at+300000).length,g=w.goals?.active,stalled=!!g&&at-Math.max(g.progressAt??g.startedAt,s.startedAt)>=worldDayDurationMs;
 const purpose=clamp((working?35+p.ambition*.25+p.diligence*.2:0)+(achievement?20:0)),belonging=company?clamp(25+p.sociability*.3+p.generosity*.15+(friend?15:0)):0,attachment=items?clamp(items*20+p.caution*.2+(recent(s.homeAt,worldDayDurationMs)?10:0)):0,frustration=clamp((revisions>=2?Math.min(45,revisions*12):0)+(blocked>=2?20:0)+(stalled?20:0)-(achievement?15:0));
 const approach=(value:number,target:number)=>clamp(value+Math.max(-2,Math.min(2,target-value)));s.purpose=approach(s.purpose,purpose);s.belonging=approach(s.belonging,belonging);s.attachment=approach(s.attachment,attachment);s.frustration=approach(s.frustration,frustration);return true;
}
export function residentFulfilmentView(d:IslandDevelopment,i:number){const s=localState(d,i),purpose=s?.purpose??0,belonging=s?.belonging??0,attachment=s?.attachment??0,frustration=s?.frustration??0,bonus=Math.max(-8,Math.min(10,Math.round(purpose*.04+belonging*.035+attachment*.025-frustration*.08))),reasons:string[]=[];
 if(frustration>=10)reasons.push('Repeated setbacks are becoming frustrating.');if(purpose>=10)reasons.push('Useful practice and achievements give life a sense of purpose.');if(belonging>=10)reasons.push('Time spent with neighbours is building belonging.');if(attachment>=10)reasons.push('A furnished home gives a reason to put down roots.');if(!reasons.length)reasons.push('Still finding a place here; feelings develop through lived experience.');
 return {purpose,belonging,attachment,frustration,bonus,title:frustration>=40?(bonus<0?'Feeling frustrated':'Mixed feelings'):purpose+belonging+attachment>=90?'Feeling fulfilled':'Finding their place',reasons,retention:Math.max(-4,Math.min(8,Math.round((belonging+attachment)*.04-frustration*.04)))};
}
