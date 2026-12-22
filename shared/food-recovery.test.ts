import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {observeFoodRecovery,foodRecoveryLine,foodRecoveryNotice} from './food-recovery';
import {readFoodRecovery} from './food-recovery-model';

const at=1800000000000;
function village(){
 const d=readIslandDevelopment({hall:{wood:30,builtAt:1},cottages:[{id:'willow',wood:20,builtAt:1}],
  steward:{enabled:true,initializedAt:1},projects:[{id:'lumberyard',x:-34,z:688,rotation:0,wood:3,stone:0,builtAt:0,placedAt:at-60000}]});
 d.residents.forEach((w,i)=>w.present=i===0);
 d.projects.push({id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1});
 return d;
}

test('recovery reports require real meals and subsequent building progress, including after reload',()=>{
 const d=village();observeFoodRecovery(d,at);
 assert.equal(d.steward.foodRecovery?.site,'lumberyard');
 assert.match(foodRecoveryLine(d,at),/prioritising meals/);
 d.residents[0].job='build';
 observeFoodRecovery(d,at+60000);
 assert.equal(foodRecoveryNotice(d,at+60000),undefined);
 d.meals=6;observeFoodRecovery(d,at+120000);
 assert(d.steward.foodRecovery?.restoredAt);
 assert.equal(foodRecoveryNotice(d,at+120000),undefined,'assigning a builder is insufficient');
 const saved=readIslandDevelopment(JSON.parse(JSON.stringify(d)));
 saved.projects[0].wood+=3;observeFoodRecovery(saved,at+180000);
 assert.match(foodRecoveryNotice(saved,at+180001)!.text,/Builders are back at work/);
 assert.equal(foodRecoveryNotice(saved,at+188000),undefined);
 assert.equal(foodRecoveryNotice(readIslandDevelopment(saved),at+900000),undefined);
 const resumed=saved.steward.foodRecovery!.resumedAt;
 observeFoodRecovery(saved,at+190000);
 assert.equal(saved.steward.foodRecovery!.resumedAt,resumed);
});

test('a renewed shortage prevents a false success, and cancelled projects clear the episode',()=>{
 const d=village();observeFoodRecovery(d,at);
 d.meals=6;observeFoodRecovery(d,at+60000);
 d.meals=0;d.projects[0].wood+=3;observeFoodRecovery(d,at+120000);
 assert.equal(d.steward.foodRecovery?.restoredAt,undefined);
 assert.equal(foodRecoveryNotice(d,at+120000),undefined);
 d.projects=d.projects.filter(p=>p.id!=='lumberyard');observeFoodRecovery(d,at+180000);
 assert.equal(d.steward.foodRecovery,undefined);
});

test('empty kingdoms, disabled help and malformed saved episodes do not produce recovery claims',()=>{
 const d=village();d.steward.enabled=false;observeFoodRecovery(d,at);assert.equal(d.steward.foodRecovery,undefined);
 d.steward.enabled=true;d.residents[0].present=false;observeFoodRecovery(d,at);assert.equal(d.steward.foodRecovery,undefined);
 assert.equal(readFoodRecovery({site:'one',name:'one',startedAt:-1,progress:0}),undefined);
 assert.equal(readFoodRecovery({site:'one',name:'one',startedAt:at,progress:0,resumedAt:at-1})?.resumedAt,undefined);
});
