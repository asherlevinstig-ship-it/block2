import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from '../shared/island-development';
import {prepareLocalSupportSites} from './test-local-support-setup';
test('local-support test setup spends real building materials and grants no residents, jobs, iron or gold',()=>{
 const d=readIslandDevelopment();d.hall={tier:2,wood:30,builtAt:1,upgradedAt:1};d.kingdom.startedAt=1;d.stone=76;d.survey.iron=50;d.economy.treasury=1000;for(let i=0;i<3;i++){d.cottages[i].wood=20;d.cottages[i].builtAt=1;d.residents[i].present=true;d.residents[i].job='teacher';}d.cottages[3].cancelled=true;
 const p:any={version:1,powers:'',outfitSet:'adventurer',ironSword:false,windglassSword:false,wood:132,health:91,gold:55,x:991,z:500,combatLoot:JSON.stringify({version:1,island:d})},before=JSON.stringify(p),r=prepareLocalSupportSites(p,1000000),next=islandDevelopment(r.profile as any);
 assert.equal(JSON.stringify(p),before);assert.equal(r.profile.wood,22);assert.equal(next.stone,31);assert.equal(next.survey.iron,50);assert.equal(next.economy.treasury,1000);assert(next.projects.find(p=>p.id==='guard-post')?.builtAt);assert(next.projects.find(p=>p.id==='blacksmith')?.builtAt);assert(next.cottages[3].builtAt);assert(!next.residents[3].present);assert(next.residents.slice(0,3).every(w=>w.job==='teacher'));assert.equal((r.profile as any).health,91);assert.equal((r.profile as any).gold,55);assert.equal((r.profile as any).x,991);assert.equal((r.profile as any).z,500);assert.deepEqual(prepareLocalSupportSites(r.profile,1000001).profile,r.profile);
 assert.throws(()=>prepareLocalSupportSites({...p,wood:10},1000000),/materials|timber/);assert.equal(JSON.stringify(p),before);
});
