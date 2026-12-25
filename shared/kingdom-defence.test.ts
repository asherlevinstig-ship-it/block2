import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {prepareKingdomDefence,defenceSupplyTasks} from './defence-readiness';
import {defencePost,defenceStores,defenceReadiness} from './kingdom-defence';
import {guardMedicineReserve,inGuardPatrol} from './kingdom-guards-model';
import {KingdomGuardPatrols} from './kingdom-guards';
import {kingdomOrigin} from './kingdom-atlas';
import {advanceAlchemy} from './island-production';
import {marketReserve} from './kingdom-market';
import {shopkeeperShortage} from './shopkeepers';
import {advanceSteward} from './kingdom-steward';
const at=1800000000000;
function village(){
 const d=readIslandDevelopment({hall:{wood:30,builtAt:1,tier:3},cottages:['willow','meadow','sunrise','brook'].map(id=>({id,wood:20,builtAt:1})),projects:['guard-post','blacksmith','potions','herb-garden','lumberyard'].map((id,i)=>({id,x:20+i*12,z:700,rotation:0,wood:100,stone:100,builtAt:1,placedAt:1})),steward:{enabled:true,initializedAt:at-60000,nextAt:at,reserve:20},economy:{treasury:1000},survey:{iron:50},meals:200,herbs:4,potionTarget:1});
 d.residents.forEach((w,i)=>{w.present=i<4;w.job='rest';w.assignedAt=w.lastAt=w.foodAt=at;w.hunger=w.rest=100;w.fedUntil=at+1200000;});return d;
}
test('Steward buys two real kits, leaves civilians, covers both watches and never buys them twice',()=>{
 const d=village();assert(prepareKingdomDefence(d,at,()=>true));const guards=d.residents.filter(w=>w.job==='guard');assert.equal(guards.length,2);assert.deepEqual(guards.map(w=>w.shift).sort(),['day','night']);assert.equal(d.economy.treasury,950);assert.equal(d.survey.iron,44);assert.equal(d.economy.ledger.filter(e=>e.kind==='guard-kit').length,2);
 assert(!prepareKingdomDefence(d,at+1,()=>true));assert.equal(d.economy.treasury,950);assert.equal(d.residents.filter(w=>w.present&&w.job==='rest').length,2);
});
test('recruitment respects food, payroll, missing equipment, job locks and real availability',()=>{
 for(const block of ['food','money','iron','smith','locked','busy','disabled'] as const){const d=village();if(block==='food')d.meals=d.bread=0;if(block==='money')d.economy.treasury=45;if(block==='iron')d.survey.iron=0;if(block==='smith')d.projects=d.projects.filter(p=>p.id!=='blacksmith');if(block==='locked')d.steward.locks=d.residents.map(w=>w.id);if(block==='disabled')d.steward.enabled=false;
 const before=[d.economy.treasury,d.survey.iron];prepareKingdomDefence(d,at,()=>block!=='busy');assert(!d.residents.some(w=>w.job==='guard'),block);assert.deepEqual([d.economy.treasury,d.survey.iron],before,block);}
 const d=village();d.residents[0].job='cook';d.residents[1].job='wood';prepareKingdomDefence(d,at,i=>i<2);assert.equal(d.residents[0].job,'cook');assert.equal(d.residents[1].job,'wood');assert(!d.residents.some(w=>w.job==='guard'));
});
test('manual shifts are preserved without charging for an unusable second guard',()=>{
 const d=village();d.residents.forEach(w=>{w.shift='day';w.shiftLocked=true;});prepareKingdomDefence(d,at,()=>true);assert.equal(d.residents.filter(w=>w.job==='guard').length,1);assert.equal(d.economy.treasury,975);assert.equal(d.survey.iron,47);
 d.residents[1].shift='night';prepareKingdomDefence(d,at+1,()=>true);assert.equal(d.residents[1].job,'guard');assert.equal(d.residents[1].shift,'night');
 d.residents[1].shift='day';prepareKingdomDefence(d,at+2,()=>true);assert.equal(d.residents[1].shift,'day');delete d.residents[1].shiftLocked;prepareKingdomDefence(d,at+3,()=>true);assert.equal(d.residents[1].shift,'night');
});
test('Post placement changes coverage; an unfinished Post supplies no patrol area',()=>{
 const d=village(),post=d.projects.find(p=>p.id==='guard-post')!,store=d.projects.find(p=>p.id==='lumberyard')!;store.x=post.x+15;assert(defenceStores(d).find(s=>s.id==='lumberyard')!.covered);post.x=-55;assert(!defenceStores(d).find(s=>s.id==='lumberyard')!.covered);post.builtAt=0;assert.equal(defencePost(d),undefined);assert(defenceStores(d).every(s=>!s.covered));assert(inGuardPatrol({x:0,z:0},{x:30,z:0}));assert(!inGuardPatrol({x:0,z:0},{x:30.01,z:0}));
});
test('patrols intercept nearby monsters, ignore distant ones and notice threats physically close to them',()=>{
 const d=village();prepareKingdomDefence(d,at,()=>true);const o=kingdomOrigin(7),host={id:'defence-test',key:'defence-test',slot:7,hero:{x:o.x,z:o.z,combatLoot:JSON.stringify({version:1,island:d})}},patrol=new KingdomGuardPatrols();
 patrol.update(host,[],at);const guard=[...patrol.actors.values()].find(g=>g.ready)!;assert(guard);const home=defencePost(d)!;
 const near={id:'near',x:o.x+home.x+12,z:o.z+home.z-700,health:48};patrol.update(host,[],at+100,undefined,[near]);assert.equal(guard.goal.x,home.x+12);
 const far={id:'far',x:o.x+home.x+45,z:o.z+home.z-700,health:48};patrol.update(host,[],at+200,undefined,[far]);assert.notEqual(guard.goal.x,home.x+45);
 guard.x=far.x-2;guard.z=far.z;patrol.update(host,[],at+300,undefined,[far]);assert.equal(guard.goal.x,home.x+45);
});
test('medicine tasks brew from herbs, respect pause, and protect the reserve from automatic sales',()=>{
 const d=village();prepareKingdomDefence(d,at,()=>true);assert.equal(guardMedicineReserve(d),2);assert.equal(defenceSupplyTasks(d)[0].job,'alchemist');d.residents[2].job='alchemist';
 for(let n=1;n<=30;n++)advanceAlchemy(d,2,at+n*1000);assert.equal(d.potions,2);assert.equal(d.herbs,0);assert.equal(defenceSupplyTasks(d).length,0);d.trade.reserves.potions=0;assert.equal(marketReserve(d,'potions'),2);assert.match(shopkeeperShortage({wood:0},d,'potions'),/guard and trade reserve/);
 d.potions=0;assert.equal(defenceSupplyTasks(d)[0].job,'gardener');d.potionTarget=0;assert.equal(defenceSupplyTasks(d).length,0);d.herbs=4;for(let n=1;n<=30;n++)advanceAlchemy(d,2,at+n*1000);assert.equal(d.potions,0);assert.equal(d.herbs,4);
});
test('automatic Steward passes retain both guard watches without manual job assignments',()=>{
 const d=village(),h={wood:100,combatLoot:JSON.stringify({version:1,island:d})};for(let n=0;n<24;n++)advanceSteward(h,d,at+n*30000);
 assert.equal(d.residents.filter(w=>w.job==='guard').length,2);assert.equal(d.economy.ledger.filter(e=>e.kind==='guard-kit').length,2);const r=defenceReadiness(d,at);assert.equal(r.day,1);assert.equal(r.night,1);assert.equal(r.medicineTarget,2);
});
