import test from 'node:test';
import assert from 'node:assert/strict';
import {policyFixture,policyStart} from './philosophy-development.test';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {planPhilosophyDevelopment} from './philosophy-development';
import {automaticStewardPlacement,readStewardSiting,stewardLandReserved} from './steward-siting-model';
import {stewardSitingAction,findStewardSite} from './steward-siting';
import {placementReason,planIslandBuilding,projectComplete} from './island-planning';
import {constructionRoadRoute} from './construction-roads';
import {advanceResidents} from './resident-jobs';
import {planStewardEssentials} from './steward-essentials';
import {planStewardHousing} from './steward-housing';
import {planDemandDevelopment} from './demand-development';
import {civicPlacementReason} from './steward-public-works';

function town(){const d=policyFixture('knowledge-is-wealth');delete d.steward.siting;return d;}
function hero(){const d=town();return {x:8,z:704,health:100,rideMode:'off',castAt:0,woodcutTree:'',wood:0,gold:77,combatLoot:JSON.stringify({version:1,island:d})};}
test('existing saves default to automatic placement and protected areas remain bounded and durable',()=>{
 const d=town();assert(automaticStewardPlacement(d));assert.equal(d.steward.siting,undefined);
 const state=readStewardSiting({automatic:false,sequence:0,protected:[{id:1,x:0,z:700,w:12,d:12},{id:1,x:5,z:700,w:10,d:10},{id:2,x:Infinity,z:700,w:10,d:10}]})!;
 assert.equal(state.protected.length,1);assert.equal(state.sequence,1);d.steward.siting=state;assert.deepEqual(readIslandDevelopment(d).steward.siting,state);assert(!automaticStewardPlacement(d));
});
test('the default card project gets one real connected blueprint without free materials, completion or wages',()=>{
 for(const [card,id]of [['knowledge-is-wealth','school'],['strength-protects','guard-post'],['trade-builds-bridges','inn'],['everyone-has-a-home','lumberyard']] as const){
  const d=policyFixture(card);delete d.steward.siting;const before=structuredClone(d);planPhilosophyDevelopment(d,policyStart);
  const site=d.projects.find(p=>p.id===id);assert(site,'A funded card project should find a safe site: '+id);
  assert.equal(placementReason(before,id,site.x,site.z,site.rotation),'');assert.notEqual(constructionRoadRoute(d,id),undefined);
  assert.equal(site.wood,0);assert.equal(site.stone,0);assert.equal(site.builtAt,0);assert.equal(d.economy.treasury,before.economy.treasury);assert.equal(d.stone,before.stone);
  assert.deepEqual(d.residents,before.residents);assert.equal(d.steward.philosophyDevelopment?.proposal,undefined);assert.equal(d.steward.philosophyDevelopment?.plans.length,1);
  assert.equal(readStewardSiting(d.steward.siting)?.last?.id,id);assert(d.constructionRoads?.tasks.some(t=>t.id===id));
  const saved=JSON.stringify(d);planPhilosophyDevelopment(d,policyStart);assert.equal(JSON.stringify(d),saved);
 }
});
test('protected land persists, automation respects it, and the owner may deliberately place there',()=>{
 const h=hero(),d=islandDevelopment(h),site=findStewardSite(d,'school')!;assert(site);
 const from={x:site.x-6,z:site.z-6},to={x:site.x+6,z:site.z+6};
 const result=stewardSitingAction(h,{action:'protect-land',from,to},policyStart);assert(result.ok,result.message);
 const protectedSave=islandDevelopment(h);assert.equal(protectedSave.steward.siting?.protected.length,1);assert(stewardLandReserved(protectedSave,{...site,w:10,d:8}));
 planPhilosophyDevelopment(protectedSave,policyStart);const placed=protectedSave.projects.find(p=>p.id==='school');if(placed)assert(!stewardLandReserved(protectedSave,{...placed,w:placed.rotation%2?8:10,d:placed.rotation%2?10:8},1));
 // Use the untouched saved kingdom for an intentional manual override.
 assert(planIslandBuilding(h,{id:'school',...site},policyStart+1).ok);assert.equal(islandDevelopment(h).steward.siting?.protected.length,1);
 assert.equal(h.wood,0);assert.equal(h.gold,77);
});
test('fully protected ground produces a bounded waiting state and no unsafe fallback or spending',()=>{
 const d=town();d.steward.siting={automatic:true,sequence:9,protected:[]};let id=0;for(const x of [-36,0,36])for(const z of [662,700,738])d.steward.siting.protected.push({id:++id,x,z,w:40,d:40});
 const projects=JSON.stringify(d.projects),cash=d.economy.treasury;planPhilosophyDevelopment(d,policyStart);
 assert.equal(JSON.stringify(d.projects),projects);assert.equal(d.economy.treasury,cash);assert.equal(d.steward.siting.blocked?.id,'school');assert.equal(d.steward.philosophyDevelopment?.proposal?.id,'school');
 const state=JSON.stringify(d);planPhilosophyDevelopment(d,policyStart+1);assert.equal(JSON.stringify(d),state);
});
test('manual mode pauses automatic building placement while preserving manual control and saved protections',()=>{
 const h=hero();assert(stewardSitingAction(h,{action:'siting-settings',automatic:false},policyStart).ok);const d=islandDevelopment(h),before=JSON.stringify(d.projects);
 planPhilosophyDevelopment(d,policyStart);assert.equal(JSON.stringify(d.projects),before);assert.equal(d.steward.philosophyDevelopment?.proposal?.id,'school');
 assert.equal(planStewardEssentials(d,policyStart),undefined);assert.equal(planStewardHousing(d,policyStart),undefined);assert.equal(planDemandDevelopment(h,d,policyStart),undefined);
 h.combatLoot=JSON.stringify({version:1,island:d});assert(stewardSitingAction(h,{action:'siting-settings',automatic:true},policyStart+1).ok);
 const enabled=islandDevelopment(h);planPhilosophyDevelopment(enabled,policyStart+1);assert(enabled.projects.some(p=>p.id==='school'));
});
test('invalid, duplicate, foreign-position and mounted land actions preserve money and the complete save',()=>{
 const h=hero(),before=JSON.stringify(h);
 for(const p of [{action:'protect-land',from:{x:0,z:700},to:{x:NaN,z:700}},{action:'protect-land',from:{x:-50,z:680},to:{x:50,z:720}},{action:'siting-settings',automatic:'yes'},{action:'unprotect-land',id:1}]){assert(!stewardSitingAction(h,p,policyStart).ok);assert.equal(JSON.stringify(h),before);}
 h.rideMode='dragon';const mounted=JSON.stringify(h);assert(!stewardSitingAction(h,{action:'siting-settings',automatic:false}).ok);assert.equal(JSON.stringify(h),mounted);
 h.rideMode='off';h.x=0;h.z=0;const foreign=JSON.stringify(h);assert(!stewardSitingAction(h,{action:'siting-settings',automatic:false}).ok);assert.equal(JSON.stringify(h),foreign);
});
test('protected land also excludes automatic decorations and saved construction roads',()=>{
 const d=town();d.steward.siting={automatic:true,sequence:1,protected:[{id:1,x:0,z:700,w:40,d:40}]};
 assert.match(civicPlacementReason(d,'bench',0,700),/Keep-clear/);
 planPhilosophyDevelopment(d,policyStart);for(const p of d.projects.filter(p=>p.placedAt===policyStart))for(const tile of constructionRoadRoute(d,p.id)??[])assert(!stewardLandReserved(d,{...tile,w:2,d:2}));
});
test('ordinary residents fund and finish an automatically sited School with no owner placement or job assignment',()=>{
 const h=hero();for(let n=1;n<=120;n++)advanceResidents(h,policyStart+n*30000);const d=islandDevelopment(h),site=d.projects.find(p=>p.id==='school');
 assert(site&&projectComplete(site),'Automatic placement must lead to an actual completed School');assert.equal(h.gold,77);assert(h.wood>=0&&d.stone>=0);assert(d.economy.wagesPaid>0);
 const saved=h.combatLoot;advanceResidents(h,policyStart+120*30000);assert.equal(h.combatLoot,saved);
});
