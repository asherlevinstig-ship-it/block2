import type {IslandDevelopment} from './island-development';
import {preferenceLabels} from './visitor-preferences';
import {visitorHomeInterest} from './visitor-growth';
import {settlerHome,settlerDecision} from './household-settlement';
import {settlementQuality} from './settlement-quality';
/** Read-only view of actual visits and saved admissions; a purchase is never a move-in. */
export function visitorNeighbourView(d:IslandDevelopment,at:number){
 const tour=d.population.visit,memories=(d.visitors.growth??[]).filter(m=>m.preference&&m.lastAt<=at&&at-m.lastAt<1800000),memory=memories.find(m=>m.name===tour?.visitorName)??[...memories].reverse().find(m=>m.settlement==='settled'&&at-(m.settlementAt??0)<600000)??[...memories].reverse().find(m=>m.happy),active=d.visitors.active.find(v=>v.preference&&at>=v.arrivalAt&&at<v.endAt);
 if(!memory&&!active)return;const preference=memory?.preference??active!.preference!,name=memory?.name??active!.name,stage=memory?.settlement==='settled'&&d.population.citizens?.some(c=>c.name===name)?3:tour?.visitorName===name&&tour.outcome==='visiting'?2:memory?.happy||active?.outcome==='bought'?1:0;
 let line=stage===3?'Their household has moved in.':stage===2?'Their household is checking a home and everyday life.':stage===0?'Visiting for '+preferenceLabels[preference].reason+'.':'They enjoyed shopping here.';
 if(stage===1){const home=settlerHome(d,d.population.households);line=!home?'A ready home could bring them back.':!settlerDecision(d,home.id,at).ok?'Meals and living conditions need to be ready.':settlementQuality(d,at).work<55?'A real job with funded wages is needed.':memory?.purpose==='shopper'&&(memory.successes??0)<2?'One more good visit could bring them back.':visitorHomeInterest(d,memory?.purpose??'shopper',at,preference)?'A home and paid work are ready for a return visit.':'They may return when their needs are met.';}
 return {name,preference,emoji:preferenceLabels[preference].emoji,interest:preferenceLabels[preference].name,reason:preferenceLabels[preference].reason,stage,line,...(tour?.visitorName===name?{home:tour.home}:{})};
}
