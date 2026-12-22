import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {advanceDirectionProject,directionProjectView,recordDirectionProduction} from './direction-project';
import {readDirectionProject} from './direction-project-model';
import {stewardTasks} from './kingdom-steward';
import {planKingdomExpansion} from './kingdom-expansion';
import {planStewardEssentials} from './steward-essentials';

const at=1800000000000;
function town(direction:'industry'|'trade'|'village'){
 const d=readIslandDevelopment({hall:{tier:2,wood:30,builtAt:1},kingdom:{homeArrivalAt:1},economy:{startedAt:1,treasury:400},steward:{cards:[direction==='trade'?'trade-builds-bridges':direction==='industry'?'earn-your-place':'everyone-has-a-home'],enabled:true,initializedAt:1,reserve:20},meals:24,vegetables:20,stone:30});
 d.residents.forEach((w,i)=>{w.present=i===0;w.hunger=w.rest=100;});d.cottages[0].wood=20;d.cottages[0].builtAt=1;
 d.projects=[{id:'kitchen',x:15,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'vegetable-patch',x:-34,z:710,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1}];
 return d;
}
test('choosing a direction prepares one project without placing buildings or spending materials',()=>{
 for(const direction of ['trade','industry','village'] as const){const d=town(direction),h={wood:40},projects=structuredClone(d.projects),cottages=structuredClone(d.cottages);assert(advanceDirectionProject(h,d,at));assert(d.steward.directionProject);assert.deepEqual(d.projects,projects);assert.deepEqual(d.cottages,cottages);assert.equal(h.wood,40);assert.equal(d.stone,30);assert.equal(d.economy.treasury,400);assert(directionProjectView(h,d,at)?.place);assert.equal(advanceDirectionProject(h,d,at+1),false);}
});
test('industry records actual post-construction deliveries, names and completion across reloads',()=>{
 const d=town('industry'),h={wood:40};advanceDirectionProject(h,d,at);
 recordDirectionProduction(d,'wood',99,'Too early',at+1);assert.equal(d.steward.directionProject!.amount,0);
 d.projects.push({id:'lumberyard',x:-30,z:690,rotation:0,wood:20,stone:8,builtAt:at+2,placedAt:at+1});advanceDirectionProject(h,d,at+3);
 recordDirectionProduction(d,'stone',20,'Wrong job',at+4);recordDirectionProduction(d,'wood',8,'Real worker',at+4);
 const back=readIslandDevelopment(d);assert.equal(back.steward.directionProject!.amount,8);assert(!back.steward.directionProject!.completedAt);
 recordDirectionProduction(back,'wood',8,'Another worker',at+5);const view=directionProjectView(h,back,at+6)!;
 assert(view.completed);assert.match(view.detail,/16 timber gathered/);assert.deepEqual(view.workers,['Real worker','Another worker']);
 recordDirectionProduction(back,'wood',20,'Late',at+7);assert.equal(back.steward.directionProject!.amount,16);
});
test('visitor project ignores old sales and only completes after new successful sales',()=>{
 const d=town('trade'),h={wood:40};d.visitors.sales=30;advanceDirectionProject(h,d,at);
 d.projects.push({id:'airship-dock',x:-30,z:690,rotation:0,wood:30,stone:12,builtAt:at+1,placedAt:at});
 advanceDirectionProject(h,d,at+2);assert.equal(d.steward.directionProject!.amount,0);
 d.visitors.sales+=2;advanceDirectionProject(h,d,at+3);assert(!d.steward.directionProject!.completedAt);
 d.visitors.sales++;advanceDirectionProject(h,d,at+4);assert.match(directionProjectView(h,d,at+5)!.detail,/3 customers served/);
});
test('village needs a real occupant and a cancelled blueprint can be placed again',()=>{
 const d=town('village'),h={wood:40};advanceDirectionProject(h,d,at);const p=d.steward.directionProject!;assert.equal(p.target,'cottage:meadow');
 d.cottages[1].wood=20;d.cottages[1].builtAt=at+1;advanceDirectionProject(h,d,at+2);assert(!p.completedAt);
 d.residents[1].present=true;advanceDirectionProject(h,d,at+3);assert(p.completedAt);assert.match(directionProjectView(h,d,at+4)!.detail,/1 neighbours living/);
 const other=town('industry');advanceDirectionProject(h,other,at);assert(directionProjectView(h,other,at)!.place);
 other.steward.cards=[null,'trade-builds-bridges'];advanceDirectionProject(h,other,at+1);assert.equal(other.steward.directionProject!.target,'airship-dock');assert.equal(other.steward.directionProject!.amount,0);
 assert.equal(readDirectionProject({direction:'bogus',target:'lumberyard',startedAt:at}),undefined);
});
test('project staffing adds real work while emergency meals and paused help remain visible',()=>{
 const d=town('industry'),h={wood:100};d.projects.push({id:'lumberyard',x:-30,z:690,rotation:0,wood:20,stone:8,builtAt:1,placedAt:1});advanceDirectionProject(h,d,at);
 assert(stewardTasks(h,d,at).some(t=>t.job==='wood'));d.meals=0;d.bread=0;
 assert.equal(stewardTasks(h,d,at)[0].job,'cook');assert.match(directionProjectView(h,d,at)!.detail,/Restoring meals/);
 d.steward.enabled=false;assert.match(directionProjectView(h,d,at)!.detail,/paused/);
});
test('trade requests storage when residents need the entire pantry, and reserves the project location for the player',()=>{
 const d=town('trade'),h={wood:100};d.projects.push({id:'airship-dock',x:-30,z:690,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1});
 d.population.households=8;d.residents.forEach((w,i)=>{w.present=true;d.cottages[i].wood=20;d.cottages[i].builtAt=1;});
 advanceDirectionProject(h,d,at);assert.equal(d.steward.directionProject!.target,'granary');assert(directionProjectView(h,d,at)!.place);
 const before=JSON.stringify(d.projects);planKingdomExpansion(h,d,at+1);assert.equal(JSON.stringify(d.projects),before);
 const dock=town('trade');advanceDirectionProject(h,dock,at);planStewardEssentials(dock,at+1);assert(!dock.projects.some(p=>p.id==='airship-dock'),'The Steward must wait for the player to choose the dock location');
});
