import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {newKingdomInn} from './kingdom-inn-model';
import {nextInnVisitor,visitorFamilyHome,visitorTrainingTarget} from './inn-visitor-opportunities';
import {advanceInnMerchant,innMerchantAction,innMerchantPose,innVisitorReason} from './inn-merchant';
import {readFocusCards,type KingdomFocusId} from './kingdom-focus-model';
import {readInnVisitors,innVisitorOffers,type InnVisitorKind} from './inn-visitor-model';
import {readInnMerchant} from './inn-merchant-model';
import {advanceHouseholds} from './kingdom-population';
import {worldDayDurationMs} from './day-night';
import {advanceRaidRecovery} from './raid-recovery';
import {marketReserve} from './kingdom-market';
const at=10000000;
function fixture(cards:KingdomFocusId[]=[]){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:3,upgradedAt:1};d.kingdom.startedAt=d.kingdom.lastAt=at;d.kingdom.reputation=90;
 d.resources={version:1,seed:1,biome:'woodland',timber:50,stone:50,fertility:50,herbs:50,water:{kind:'none',x:0,z:700,rx:0,rz:0}};
 d.projects=[{id:'inn',x:20,z:675,rotation:0,wood:60,stone:30,builtAt:1,placedAt:1},{id:'airship-dock',x:-35,z:675,rotation:0,wood:40,stone:20,builtAt:1,placedAt:1},{id:'kitchen',x:5,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'guard-post',x:20,z:724,rotation:0,wood:35,stone:25,builtAt:1,placedAt:1}];
 d.inn=newKingdomInn();d.inn.rooms[0]={work:0,ready:true,preparedAt:1,servicedAt:1};d.meals=30;d.population.startedAt=d.population.lastAt=at;d.population.happiness=80;d.economy.treasury=500;d.steward.enabled=false;d.steward.cards=readFocusCards(cards);
 for(const [i,w]of d.residents.entries()){d.cottages[i].wood=i<3?20:0;d.cottages[i].builtAt=i<3?1:0;Object.assign(w,{present:i<2,job:i===0?'innkeeper':i===1?'guard':'rest',assignedAt:1,lastAt:at,hunger:100,rest:100,foodAt:at,fedUntil:at+1000000,migration:'',happiness:80});if(i<2)w.citizen={uid:'original-'+w.id,name:i?'Bram':'Mara',talent:i?'guard':'innkeeper',settledAt:1,origin:'test'};if(i===1)w.guard={health:120,hurtAt:0,recoverAt:0};}
 return d;
}
function start(kind:InnVisitorKind){const card=innVisitorOffers[kind].cards[0] as KingdomFocusId,d=fixture([card]);assert(advanceInnMerchant(d,at),kind);assert.equal(d.inn!.merchant!.kind,kind);return d;}
function accept(d:ReturnType<typeof fixture>,payload:Record<string,unknown>={}){
 const v=d.inn!.merchant!,p=innMerchantPose(v,v.offerAt),h={x:p.x,z:p.z,health:100,rideMode:'off',castAt:0,woodcutTree:'',gold:81,wood:0,combatLoot:JSON.stringify({version:1,island:d})};
 const result=innMerchantAction(h,{action:'buy',visit:v.startedAt,...payload},v.offerAt);return {h,result,saved:islandDevelopment(h),time:v.offerAt};
}
test('each supported philosophy attracts its own real opportunity and records the reason',()=>{
 for(const kind of ['merchant','scholar','veteran','family'] as const){const d=start(kind),v=d.inn!.merchant!;assert(v.card);assert.match(innVisitorReason(v),/Attracted by/);assert.equal(d.economy.treasury,500);assert.equal(d.population.households,0);assert.equal(d.residents[0].jobXP.innkeeper??0,0);}
});
test('mixed cards select deterministically and only eligible unserved visitor kinds compete',()=>{
 const d=fixture(['everyone-has-a-home','no-one-left-behind','trade-builds-bridges','knowledge-is-wealth','strength-protects']);assert.equal(nextInnVisitor(d,at)?.kind,'family');assert.deepEqual(nextInnVisitor(d,at),nextInnVisitor(readIslandDevelopment(d),at));
 d.inn!.visitors={nextAt:0,history:[{kind:'family',at:at-1,outcome:'declined',result:'No thanks'}]};assert.notEqual(nextInnVisitor(d,at)?.kind,'family');
 d.steward.cards=readFocusCards(['strength-protects']);delete d.residents[1].guard;assert.equal(nextInnVisitor(d,at),undefined);d.steward.cards=readFocusCards(['knowledge-is-wealth']);d.residents[0].job='rest';assert.equal(nextInnVisitor(d,at),undefined);
});
test('scholar coaching improves actual saved skill once without inventing a School class or changing jobs',()=>{
 const d=start('scholar'),{h,result,saved,time}=accept(d,{kind:'merchant',price:0,target:'invented'});assert(result.ok,result.message);assert.equal(saved.residents[0].jobXP.innkeeper,4);assert.equal(saved.residents[0].education?.skills.innkeeper,4);assert.equal(saved.residents[0].education?.lessons,1);assert.equal(saved.school?.taught??0,0);assert.equal(saved.residents[0].job,'innkeeper');assert.equal(saved.economy.treasury,488);assert.equal(h.gold,81);assert.equal(saved.survey.iron,0);assert.equal(saved.inn!.merchant!.earned,12);assert.match(saved.inn!.merchant!.result!,/4 Innkeeping XP/);
 const before=h.combatLoot;assert(!innMerchantAction(h,{action:'buy',visit:d.inn!.merchant!.startedAt},time+1).ok);assert.equal(h.combatLoot,before);
});
test('veteran medicine reaches real stock, preserves guard jobs and survives restore',()=>{
 const d=start('veteran'),before=JSON.stringify(d.residents[1].guard),{result,saved}=accept(d);assert(result.ok,result.message);assert.equal(saved.residents[1].job,'guard');assert.equal(JSON.stringify(saved.residents[1].guard),before);assert.equal(saved.potions,2);assert.equal(saved.economy.treasury,488);assert.equal(saved.survey.iron,0);assert.equal(saved.inn!.merchant!.stock,0);assert.equal(saved.inn!.merchant!.earned,12);
});
test('the Steward protects delivered medicine and actually consumes it to treat a raided guard',()=>{
 const {saved,time}=accept(start('veteran'));saved.steward.enabled=true;assert(marketReserve(saved,'potions')>=1);
 saved.residents[1].guard={health:40,hurtAt:time-1000,recoverAt:time+300000};
 saved.raid={id:'visitor-medicine-test',phase:'finished',phaseAt:time,startedAt:time-2000,lostWood:0,lostStone:0,report:{cancelled:false}} as any;
 assert(advanceRaidRecovery(saved,time));assert.equal(saved.residents[1].guard!.health,80);assert.equal(saved.potions,1);assert.deepEqual(saved.raid!.recovery!.treated,[saved.residents[1].id]);
 const book=JSON.stringify(saved);assert(!advanceRaidRecovery(saved,time));assert.equal(JSON.stringify(saved),book);
});
test('veteran rechecks equipped defenders and medicine storage at acceptance',()=>{for(const condition of ['guard','post','full','poor']){const d=start('veteran');if(condition==='guard')delete d.residents[1].guard;if(condition==='post')d.projects=d.projects.filter(p=>p.id!=='guard-post');if(condition==='full')d.potions=998;if(condition==='poor')d.economy.treasury=1;assert(!accept(d).result.ok,condition);}});
test('training revalidates the named identity, availability and treasury at acceptance',()=>{
 for(const kind of ['scholar'] as const)for(const condition of ['replaced','away','poor','arrears','mastered']){const d=start(kind),index=kind==='scholar'?0:1,w=d.residents[index];if(condition==='replaced')w.citizen={...w.citizen,uid:'replacement-identity'} as any;if(condition==='away')w.present=false;if(condition==='poor')d.economy.treasury=1;if(condition==='arrears')w.arrears=500;if(condition==='mastered'){w.jobXP[kind==='scholar'?'innkeeper':'guard']=1000000;if(kind==='scholar')w.education={lastLessonAt:0,lessons:20,skills:{innkeeper:60}};}const {h,result}=accept(d);assert(!result.ok,kind+'/'+condition);assert.equal(h.combatLoot,JSON.stringify({version:1,island:d}));}
});
test('family invitation starts a real inspection and the household joins only after existing settlement checks',()=>{
 const d=start('family');assert(visitorFamilyHome(d,at));const {result,saved}=accept(d);assert(result.ok,result.message);assert.equal(saved.population.households,0);assert.equal(saved.population.citizens?.length??0,0);assert.equal(saved.economy.treasury,500);assert.deepEqual(saved.population.visit?.guests,['Iris','Moss']);const visit=saved.population.visit!;assert(visit.startAt>=saved.inn!.merchant!.endAt,'family arrives after the representative departs');assert.equal(visit.outcome,'visiting');advanceHouseholds(saved,visit.decideAt);assert.equal(saved.population.visit?.outcome,'accepted',saved.population.visit?.reason);assert.equal(saved.population.households,1);assert.equal(saved.population.citizens?.filter(c=>['Iris','Moss'].includes(c.name)).length,2);const restored=readIslandDevelopment(saved);assert(!advanceHouseholds(restored,visit.decideAt));assert.equal(restored.population.households,1);
});
test('family invitation cannot evict a household, overlap a tour or bypass a later food shortage',()=>{
 for(const condition of ['occupied','tour','food']){const d=start('family');if(condition==='occupied'){for(const c of d.cottages)c.builtAt=0;}if(condition==='tour')d.population.visit={home:'willow',startAt:at,decideAt:at+180000,endAt:at+240000,outcome:'visiting',reason:''};if(condition==='food')d.meals=0;assert(!accept(d).result.ok,condition);}
 const {saved}=accept(start('family')),visit=saved.population.visit!;saved.meals=0;saved.bread=0;advanceHouseholds(saved,visit.decideAt);assert.equal(visit.outcome,'declined');assert.equal(saved.population.households,0);
});
test('arriving visitor keeps its offer when cards change; future arrivals use new cards and never farm old rewards',()=>{
 const d=start('scholar'),first=d.inn!.merchant!;d.steward.cards=readFocusCards(['trade-builds-bridges']);assert(!advanceInnMerchant(d,at+1000));assert.equal(d.inn!.merchant!.kind,'scholar');const {saved}=accept(d);advanceInnMerchant(saved,saved.inn!.merchant!.endAt);assert.equal(saved.inn!.visitors?.history.length,1);assert(!advanceInnMerchant(saved,saved.inn!.visitors!.nextAt-1));assert(advanceInnMerchant(saved,saved.inn!.visitors!.nextAt));assert.equal(saved.inn!.merchant!.kind,'merchant');assert.notEqual(saved.inn!.merchant!.startedAt,first.startedAt);assert.equal(saved.residents[0].jobXP.innkeeper,4);
 const next=saved.inn!.merchant!;advanceInnMerchant(saved,next.leaveAt);advanceInnMerchant(saved,next.endAt);assert.equal(saved.inn!.visitors!.history.length,2);assert(!advanceInnMerchant(saved,next.endAt+worldDayDurationMs*10));
});
test('offline advancement archives results but cannot schedule the next visitor',()=>{
 const d=start('merchant'),v=d.inn!.merchant!;d.steward.cards=readFocusCards(['knowledge-is-wealth']);advanceInnMerchant(d,v.leaveAt,false);assert(advanceInnMerchant(d,v.endAt,false));assert(!advanceInnMerchant(d,v.endAt+worldDayDurationMs,false));assert.equal(d.inn!.merchant!.kind,'merchant');assert(advanceInnMerchant(d,v.endAt+worldDayDurationMs,true));assert.equal(d.inn!.merchant!.kind,'scholar');
});
test('old Sable saves remain valid; invalid kinds, mismatched card reasons and duplicate history are bounded',()=>{
 const d=start('merchant'),v=d.inn!.merchant!;const {kind,card,...old}=v;assert(readInnMerchant(old));assert.equal(readInnMerchant({...v,kind:'invented'}),undefined);assert.equal(readInnMerchant({...v,card:'knowledge-is-wealth'})?.card,undefined);const history=readInnVisitors({nextAt:Infinity,history:[{kind:'scholar',card:'knowledge-is-wealth',at,outcome:'bought',result:'Done'},{kind:'scholar',at,outcome:'bought',result:'Duplicate'},{kind:'invented',at,outcome:'bought',result:''}]})!;assert.equal(history.nextAt,0);assert.equal(history.history.length,1);assert.equal(visitorTrainingTarget(fixture(),'scholar',at)?.id,'willow');
});

test('legacy hosts get a stable identity before the scholar travels, so ordinary life setup cannot invalidate coaching',()=>{const d=fixture(['knowledge-is-wealth']);delete d.residents[0].citizen;assert(advanceInnMerchant(d,at));const v=d.inn!.merchant!;const current=readIslandDevelopment(d);assert(current.residents[0].citizen?.uid);assert.equal(v.target?.identity,current.residents[0].citizen!.uid);const {result,saved}=accept(current);assert(result.ok,result.message);assert.equal(saved.residents[0].jobXP.innkeeper,4);});
