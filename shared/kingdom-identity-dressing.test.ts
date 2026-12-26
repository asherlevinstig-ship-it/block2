import {test} from 'node:test';
import assert from 'node:assert/strict';
import {kingdomIdentityStyles} from './kingdom-identity-dressing';
import {directionFromCards} from './kingdom-direction';
import {readIslandDevelopment} from './island-development';
import {advanceDirectionProject,directionProjectView} from './direction-project';
import {prepareKingdomDefence} from './defence-readiness';
import {philosophyDevelopmentChoices} from './philosophy-development';

const at=1800000000000;
test('mixed values dress relevant buildings without turning all buildings into one theme',()=>{
 const cards=['strength-protects','trade-builds-bridges','everyone-has-a-home'] as const;
 const values=[...cards];assert(kingdomIdentityStyles(values,'guard-post').military);
 assert(kingdomIdentityStyles(values,'bakery').trade);assert(kingdomIdentityStyles(values,'home:1').welcoming);
 assert(!kingdomIdentityStyles(values,'guard-post').trade);assert(!kingdomIdentityStyles([], 'guard-post').military);
 assert.equal(directionFromCards(['strength-protects','trade-builds-bridges']),'military');
 assert.equal(directionFromCards(['trade-builds-bridges','strength-protects']),'trade');
});
function town(){
 const d=readIslandDevelopment({hall:{tier:3,wood:30,builtAt:1},economy:{startedAt:1,treasury:600},steward:{enabled:true,initializedAt:1,reserve:20,cards:['strength-protects']},meals:24,vegetables:20,stone:30,survey:{iron:12}});
 d.residents.forEach((w,i)=>{w.present=i<4;w.hunger=w.rest=100;w.job='rest';if(i<4){d.cottages[i].wood=20;d.cottages[i].builtAt=1;}});
 return d;
}
test('military project waits for player placement and records actual automatically equipped guards',()=>{
 const d=town(),h={wood:80},before=d.economy.treasury;
 advanceDirectionProject(h,d,at);assert.equal(d.steward.directionProject!.target,'guard-post');
 assert(directionProjectView(h,d,at)!.place);assert.equal(d.economy.treasury,before);
 assert(philosophyDevelopmentChoices(d,at).some(p=>p.id==='guard-post'),'The unified policy suggestion may represent the same unplaced military goal.');
 d.projects.push({id:'guard-post',x:-25,z:685,rotation:0,wood:35,stone:25,builtAt:1,placedAt:1});
 advanceDirectionProject(h,d,at+1);assert(!d.steward.directionProject!.completedAt);
 assert.match(directionProjectView(h,d,at+1)!.detail,/Blacksmith/);
 assert.equal(directionProjectView(h,d,at+1)!.actionTarget,'blacksmith');assert(directionProjectView(h,d,at+1)!.place);
 d.projects.push({id:'blacksmith',x:25,z:685,rotation:0,wood:35,stone:20,builtAt:1,placedAt:1});
 d.survey.iron=12;assert(prepareKingdomDefence(d,at+2,()=>true));
 advanceDirectionProject(h,d,at+3);const view=directionProjectView(h,d,at+3)!;
 assert(view.completed);assert.equal(view.workers.length,2);assert.match(view.detail,/2 equipped guards/);
 assert.equal(d.survey.iron,6);assert.equal(d.economy.treasury,before-50);
 const restored=readIslandDevelopment(d);assert.equal(restored.steward.directionProject!.completedAt,at+3);
 advanceDirectionProject(h,restored,at+4);assert.equal(restored.economy.treasury,before-50);
});
test('missing equipment cannot be replaced by merely assigned guard jobs',()=>{
 const d=town();advanceDirectionProject({},d,at);
 d.projects.push({id:'guard-post',x:-25,z:685,rotation:0,wood:35,stone:25,builtAt:1,placedAt:1});
 d.residents[0].job=d.residents[1].job='guard';advanceDirectionProject({},d,at+1);
 assert.equal(d.steward.directionProject!.amount,0);assert(!d.steward.directionProject!.completedAt);
});
