import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment,cottageBuilt} from './island-development';
import {constructionSites} from './construction';
import {constructionStory,ConstructionChoiceTracker} from './construction-story';
import {noteStewardSite} from './steward-siting';
import {readStewardSiting} from './steward-siting-model';
import {housingFixture} from './steward-housing.test';
import {advanceResidents} from './resident-jobs';
const at=10000000;
function site(){return {id:'cottage:sunrise',name:'Sunrise Cottage',x:32,z:726,w:8,d:7,rotation:0,entrance:{x:32,z:731},wood:0,stone:0,needWood:20,needStone:0,builtAt:0,ready:'A new home'};}

test('site decisions survive newer projects, round-trip bounded history and never spend stock',()=>{
 const d=housingFixture(),cash=d.economy.treasury;for(let n=0;n<22;n++)noteStewardSite(d,'site:'+n,{x:0,z:700,rotation:0},at+n,'housing');
 assert.equal(d.steward.siting?.sites?.length,16);assert.deepEqual(readStewardSiting(d.steward.siting),d.steward.siting);assert.equal(d.economy.treasury,cash);
 noteStewardSite(d,'cottage:sunrise',{x:32,z:726,rotation:0},at+23,'housing');noteStewardSite(d,'kitchen',{x:-24,z:684,rotation:0},at+24,'essentials');assert.match(constructionStory(d,site(),0,at+25).reason,/More room/);
 assert.equal(readStewardSiting({automatic:true,sequence:0,protected:[],sites:[{id:'bad',x:0,z:700,rotation:0,at:Infinity}]})?.sites,undefined);
});

test('site detail reports actual missing stock, assigned names, breaks and wages without writes',()=>{
 const d=housingFixture(),s=site();d.cottages[2].layout={x:32,z:726,rotation:0};d.residents[0].job='build';d.residents[0].buildSite=s.id;const before=JSON.stringify(d);
 const story=constructionStory(d,s,0,at);assert.equal(story.status,'Waiting for timber');assert(story.crew.some(w=>w.name==='Mara'));assert.equal(JSON.stringify(d),before);
 assert.equal(constructionStory(d,s,20,at).status,'Builders bringing supplies');d.residents[0].arrears=4;assert.equal(constructionStory(d,s,20,at).status,'Waiting for wages');
 d.residents[0].arrears=0;d.residents[0].restBreak={startedAt:at,until:at+60000};assert.match(constructionStory(d,s,20,at).status,/break/);
});

test('site highlights only fresh witnessed choices, never replay on login, realm switch or catch-up',()=>{
 const d=readIslandDevelopment(),tracker=new ConstructionChoiceTracker();noteStewardSite(d,'school',{x:0,z:700,rotation:0},at);
 assert.equal(tracker.update('one',d,at,true),undefined);noteStewardSite(d,'inn',{x:12,z:700,rotation:0},at+1000);assert.equal(tracker.update('one',d,at+1000,true)?.id,'inn');assert.equal(tracker.update('one',d,at+1001,true),undefined);
 assert.equal(tracker.update('two',d,at+1002,true),undefined);noteStewardSite(d,'mill',{x:24,z:700,rotation:0},at+2000);assert.equal(tracker.update('two',d,at+20000,true),undefined);
 tracker.update('two',d,at+20001,false);noteStewardSite(d,'bakery',{x:36,z:700,rotation:0},at+21000);assert.equal(tracker.update('two',d,at+21000,true),undefined);
});

test('a ready cottage describes only confirmed movers, not a promised population increase',()=>{
 const d=housingFixture(),s={...site(),builtAt:at,wood:20};assert.equal(constructionStory(d,s,0,at).status,'Ready for new neighbours');assert.deepEqual(constructionStory(d,s,0,at).names,[]);
 d.cottages[2].wood=20;d.cottages[2].builtAt=at;const w=d.residents[2];w.present=true;w.migration='arriving';w.migrationAt=at+1000;assert.equal(constructionStory(d,s,0,at+2000).status,'Arriving from the mooring');assert.equal(constructionStory(d,s,0,at+61000).status,'Moved in');
});

test('autonomous cottage story follows a real safe choice, harvest, builder completion and arrival',()=>{
 const d=housingFixture(),h={x:8,z:704,wood:0,gold:77,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};
 let chosen=0,harvest=0,built=0,arrival=0,settled=0,crew=false,last=at;const tracker=new ConstructionChoiceTracker();tracker.update('loop',d,at,true);
 for(let n=1;n<=90;n++){const now=at+n*30000;last=now;advanceResidents(h,now);const state=islandDevelopment(h),s=constructionSites(h).find(s=>s.id==='cottage:sunrise');if(!s)continue;
  chosen||=state.steward.siting?.sites?.find(s=>s.id==='cottage:sunrise')?.at??0;if(state.residents.some(w=>w.timberDelivery?.amount))harvest||=now;
  const story=constructionStory(state,s,h.wood,now);crew||=story.crew.length>0;if(cottageBuilt(state.cottages[2]))built||=s.builtAt;
  if(story.status==='Arriving from the mooring')arrival||=state.residents[2].migrationAt;if(story.status==='Moved in'){settled=now;break;}
 }
 const end=islandDevelopment(h);assert(chosen&&harvest&&crew&&built&&arrival&&settled);assert(built>=chosen&&arrival>=built&&settled>=arrival+60000);assert.equal(h.gold,77);assert(end.economy.wagesPaid>0);assert.equal(end.residents.reduce((n,w)=>n+w.arrears,0),0);
 const saved=h.combatLoot;advanceResidents(h,last);assert.equal(h.combatLoot,saved);
});
