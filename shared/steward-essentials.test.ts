import {test} from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {planStewardEssentials,inspectEssentialQuarry,essentialStoneSurveyNeeded} from './steward-essentials';
import {placementReason,projectComplete} from './island-planning';
import {generateIslandResources} from './island-resources';
import {readKingdomSteward} from './kingdom-steward-model';
import {buildingLayoutAction,layoutToken} from './building-layout';
import {planStewardHousing} from './steward-housing';
import {residentTarget} from './resident-jobs';
import {islandStoneNodes} from './personal-island';
import {advanceSteward} from './kingdom-steward';
const at=1800000000000;
test('a placed workshop can request a real quarry inspection before its builders need stone',()=>{
 const d=town();
 d.projects=[{id:'lumberyard',x:-34,z:688,rotation:0,wood:0,stone:0,builtAt:0,placedAt:at}];
 assert(essentialStoneSurveyNeeded(d));
 advanceSteward({wood:40},d,at);
 assert.equal(d.residents[0].job,'stone');
 assert(inspectEssentialQuarry(d,0,at));
 assert.deepEqual(d.survey.found,['quarry']);
 assert.equal(d.stone,0);
 assert.equal(essentialStoneSurveyNeeded(d),false);
 const supplied=town();supplied.stone=8;supplied.projects=structuredClone(d.projects);
 assert.equal(essentialStoneSurveyNeeded(supplied),false);
});
function town(){const d=readIslandDevelopment();d.resources=generateIslandResources(1);d.hall={wood:30,builtAt:1,tier:1,upgradedAt:0};d.kingdom.startedAt=d.kingdom.homeArrivalAt=1;d.kingdom.founding={version:1,bits:7,ack:false,paused:false,opening:{ack:true,deliveryAt:at-30000}};d.economy.startedAt=at;d.economy.treasury=90;d.steward.enterprise={startedAt:at,enabled:true,kind:'natural',nextAt:at,work:0,status:'',crafted:0,listed:0};d.steward.enabled=true;d.steward.initializedAt=at;d.residents.forEach((w,i)=>{w.present=i===0;});d.cottages[0].wood=20;d.cottages[0].builtAt=1;return d;}
test('one essential blueprint uses safe ordinary placement and creates no materials or spending',()=>{const d=town(),before=structuredClone(d),p=planStewardEssentials(d,at)!;assert.equal(p.id,'vegetable-patch');assert.equal(placementReason(before,p.id,p.x,p.z,p.rotation),'');assert.equal(d.projects[0].wood,0);assert.equal(d.projects[0].stone,0);assert.equal(d.economy.treasury,90);assert.equal(d.stone,0);assert.deepEqual(d.survey.found,[]);assert.equal(planStewardEssentials(d,at+60000),undefined);});
test('paused help, first delivery, insufficient wages, debts, locks and existing sites prevent planning',()=>{for(const gate of ['paused','opening','cash','debt','locked','site','unstarted']){const d=town();if(gate==='paused')d.steward.enabled=false;if(gate==='opening')d.kingdom.founding!.opening!.ack=false;if(gate==='cash')d.economy.treasury=40;if(gate==='debt')d.residents[0].arrears=1;if(gate==='locked')d.steward.locks=['willow'];if(gate==='site')d.cottages[1].layout={x:3,z:720,rotation:0};if(gate==='unstarted')d.kingdom.startedAt=0;const before=JSON.stringify(d);assert.equal(planStewardEssentials(d,at),undefined,gate);assert.equal(JSON.stringify(d),before,gate);}});
test('stone inspection costs one real quarry effort and never grants resources or replays',()=>{const d=town();planStewardEssentials(d,at);assert(essentialStoneSurveyNeeded(d));const w=d.residents[0];w.job='stone';const target=residentTarget(d,0,'stone');assert.equal(target.x,islandStoneNodes[0].x);assert.equal(target.z,islandStoneNodes[0].z);assert(inspectEssentialQuarry(d,0,at+30000));assert.deepEqual(d.survey.found,['quarry']);assert.equal(d.stone,0);assert.equal(w.quarryCycles,0);assert.equal(inspectEssentialQuarry(d,0,at+60000),false);const locked=town();planStewardEssentials(locked,at);locked.residents[0].job='stone';locked.steward.locks=['willow'];assert.equal(inspectEssentialQuarry(locked,0,at+30000),false);});
test('Kitchen waits for a second resident and first-neighbour housing follows the acknowledged opening',()=>{const d=town();for(let n=0;n<2;n++){const p=planStewardEssentials(d,at)!;const site=d.projects.find(v=>v.id===p.id)!;Object.assign(site,{wood:p.id==='vegetable-patch'?12:30,stone:p.id==='vegetable-patch'?4:12,builtAt:at});assert(projectComplete(site));}assert.equal(planStewardEssentials(d,at),undefined);const p=planStewardHousing(d,at);assert.equal(p?.id,'cottage:meadow');assert.equal(d.cottages[1].wood,0);});
test('cancelling an untouched essential is remembered across saves, including manually placed blueprints',()=>{const d=town(),p=planStewardEssentials(d,at)!;delete d.steward.essentialPlans;const h={x:8,z:704,combatLoot:JSON.stringify({version:1,island:d})};assert(buildingLayoutAction(h,{action:'cancel-blueprint',id:p.id,expected:layoutToken(d,p.id)},at).ok);const back=islandDevelopment(h);assert.deepEqual(back.steward.essentialPlans,['vegetable-patch']);assert.equal(planStewardEssentials(back,at+60000),undefined);assert.deepEqual(readKingdomSteward({essentialPlans:['kitchen','kitchen','hacked',12]}).essentialPlans,['kitchen']);});
test('unsafe water never forces a site or marks a failed attempt completed',()=>{const d=town();d.resources!.water={kind:'pond',x:0,z:700,rx:100,rz:100};assert.equal(planStewardEssentials(d,at),undefined);assert.equal(d.steward.essentialPlans,undefined);assert.equal(d.projects.length,0);});

test('automatic Kitchen placement settles an existing sponsor escrow exactly once',()=>{const d=town();for(let n=0;n<2;n++){const p=planStewardEssentials(d,at)!;Object.assign(d.projects.find(v=>v.id===p.id)!,{wood:p.id==='vegetable-patch'?12:30,stone:p.id==='vegetable-patch'?4:12,builtAt:at});}d.cottages[1].wood=20;d.cottages[1].builtAt=1;d.residents[1].present=true;d.initiatives={sequence:1,nextAt:at,history:[],active:{id:1,kind:'workshop',building:'kitchen',resident:'willow',owner:'founder',name:'Mara',at:at-1,reviewAt:at-1,reason:'Food',state:'approved',gold:10,escrow:10,paidAt:0}};assert.equal(planStewardEssentials(d,at)?.id,'kitchen');assert.equal(d.economy.treasury,100);assert.equal(d.initiatives.active!.escrow,0);assert.equal(d.initiatives.active!.state,'building');assert.equal(planStewardEssentials(d,at+60000),undefined);assert.equal(d.economy.treasury,100);});
