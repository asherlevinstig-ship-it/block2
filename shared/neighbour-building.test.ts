import test from 'node:test';import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {advanceCitizenWorkforce} from './citizen-workforce';
import {neighbourBuildingView,neighbourBuildingNotice,neighbourBuildSnapshot,recordNeighbourBuild,advanceNeighbourBuilding,readNeighbourBuilding} from './neighbour-building';
import {citizenConstructionWork} from './citizen-building';
import {worldDayEpoch,worldDayDurationMs} from './day-night';
const at=worldDayEpoch+worldDayDurationMs*10+240000;
function village(){
 const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};d.steward.enabled=true;d.steward.initializedAt=at;d.economy.startedAt=at;d.economy.treasury=1000;d.steward.reserve=20;
 d.cottages[0].wood=20;d.cottages[0].builtAt=1;d.residents.forEach(w=>w.present=false);
 d.population.startedAt=d.population.lastAt=at;d.population.workforce={enabled:true,startedAt:at,lastAt:at,paid:0,completed:0};
 d.population.citizens=['Mira','Ellis'].map((name,i)=>({id:'neighbour-'+i,name,home:'willow',appearance:i,personality:'industrious',joinedAt:at-120000}));
 d.projects=[{id:'vegetable-patch',x:-9,z:675,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1},{id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'lumberyard',x:-27,z:682,rotation:0,wood:11,stone:8,builtAt:0,placedAt:at}];d.meals=0;d.vegetables=0;d.stone=0;
 return {d,h:{wood:0,x:8,z:704}};
}
test('new neighbours farm, cook, gather and finish the next building automatically with actual paid deliveries',()=>{
 const {d,h}=village(),roles=new Set<string>();let ended=0;
 for(let i=1;i<=160;i++){const time=at+i*30000;advanceCitizenWorkforce(h,d,time);for(const c of d.population.citizens!)if(c.work?.task)roles.add(c.work.task.job);if(neighbourBuildingView(d)?.completedAt){ended=time;break;}}
 const v=neighbourBuildingView(d);assert(v?.completedAt,JSON.stringify({roles:[...roles],view:v,people:d.population.citizens?.map(c=>c.work),wood:h.wood,meals:d.meals,projects:d.projects}));
 assert(roles.has('farmer')&&roles.has('cook')&&roles.has('wood')&&roles.has('build'),JSON.stringify([...roles]));assert.equal(v.wood,9);assert.equal(v.stone,0);assert.match(v.result!,/helped finish the Lumberyard/);assert(v.workers.length>0);assert(d.population.citizens!.every(c=>!c.work?.manual));assert(d.population.workforce!.paid>0);assert.equal(neighbourBuildingNotice(d,ended)?.text,v.result);
 const saved=readIslandDevelopment(d);assert.deepEqual(saved.population.neighbourBuilding,d.population.neighbourBuilding);assert.equal(neighbourBuildingNotice(saved,ended+8001),undefined);
});
test('failed work, manual jobs and anonymous builder actions earn no newcomer credit',()=>{
 for(const kind of ['no-materials','manual','anonymous']){const {d,h}=village();const c=d.population.citizens![0];c.work={job:'build',lastAt:at,savings:0,xp:0,completed:0,status:'Working',firstAssignment:{at,job:'build'},...(kind==='manual'?{manual:'build' as const}:{})};const before=neighbourBuildSnapshot(d,'lumberyard');if(kind!=='no-materials')h.wood=3;citizenConstructionWork(h,d,'lumberyard',at+30000);recordNeighbourBuild(d,kind==='anonymous'?'household-builders':c.id,before,at+30000);assert.equal(d.population.neighbourBuilding,undefined,kind);}
});
test('another builder may finish a contributed project; moving it clears pending credit without a false result',()=>{
 const {d}=village(),c=d.population.citizens![0];c.work={job:'build',lastAt:at,savings:0,xp:0,completed:0,status:'Working',firstAssignment:{at,job:'build'}};const p=d.projects.find(p=>p.id==='lumberyard')!;const before=neighbourBuildSnapshot(d,p.id);p.wood+=3;assert(recordNeighbourBuild(d,c.id,before,at+30000));assert(!recordNeighbourBuild(d,c.id,neighbourBuildSnapshot(d,p.id),at+30001));
 const moved=readIslandDevelopment(d);moved.projects.find(p=>p.id==='lumberyard')!.x+=2;assert(advanceNeighbourBuilding(moved));assert.equal(neighbourBuildingView(moved),undefined);
 p.wood=20;p.builtAt=at+60000;assert(advanceNeighbourBuilding(d));assert.equal(neighbourBuildingView(d)?.wood,3);assert(neighbourBuildingView(d)?.result);assert(!advanceNeighbourBuilding(d));
 const r=d.population.neighbourBuilding!;assert.equal(readNeighbourBuilding({...r,wood:999}),undefined);assert.equal(readNeighbourBuilding({...r,workers:[...r.workers,...r.workers]}),undefined);
});

test('a newcomer who arrives outside work hours still records their first automatic job next shift',()=>{
 const {d,h}=village();for(const c of d.population.citizens!)c.joinedAt=at-1200000;
 advanceCitizenWorkforce(h,d,at+30000);
 assert(d.population.citizens!.every(c=>c.work?.firstAssignment));
 const old=village();for(const c of old.d.population.citizens!)c.work={job:'rest',lastAt:at,savings:5,xp:5,completed:5,status:'Resting'};
 advanceCitizenWorkforce(old.h,old.d,at+30000);assert(old.d.population.citizens!.every(c=>!c.work?.firstAssignment));
});
