import {planIslandBuilding} from './island-planning';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,cottageBuilt,islandDevelopment} from './island-development';
import {kingdomExpansion,planKingdomExpansion} from './kingdom-expansion';
import {advanceResidents} from './resident-jobs';
import {kingdomGrowthNotice} from './kingdom-growth-notice';
import {householdNotice} from './household-notice';
import {placementReason} from './island-planning';

const at=1800000000000;
function fixture(){
 const d=readIslandDevelopment();d.worldSlot=0;d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};
 d.kingdom={...d.kingdom,startedAt:at-3600000,lastAt:at,nextArrivalAt:at+300000,reputation:90};
 d.steward={...d.steward,enabled:true,initializedAt:at-3600000,nextAt:at,reserve:80,enterprise:{enabled:true,startedAt:at-3600000,kind:'hearthcraft',nextAt:at,work:0,status:'',crafted:0,listed:0}};
 d.economy.startedAt=at-3600000;d.economy.nextPayAt=at+300000;d.economy.treasury=2000;
 d.economy.ledger=[{kind:'capital-sale',at:at-60000,amount:100},{kind:'wages',at:at-60000,amount:10}];
 d.meals=24;d.vegetables=30;d.bread=16;d.stone=100;
 for(const [i,w] of d.residents.entries())if(i<3){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(w,{present:true,job:i===0?'wood':'rest',assignedAt:at-600000,lastAt:at,foodAt:at,hunger:100,rest:100,happiness:90});}else w.present=false;
 d.projects=[{id:'vegetable-patch',x:-40,z:701,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1},{id:'airship-dock',x:14,z:675,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'kitchen',x:-14,z:675,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1}];
 return d;
}
test('established growth needs earned operating profit, not a large personal deposit or unsold stock',()=>{
 const d=fixture();assert(kingdomExpansion(d,at).ready);const saved=JSON.stringify(d);kingdomExpansion(d,at);assert.equal(JSON.stringify(d),saved);
 d.economy.ledger=[{kind:'deposit',amount:10000,at:at-1000}];d.visitors.shelves.kitchen.stock=20;
 assert(!kingdomExpansion(d,at).ready);assert.equal(planKingdomExpansion({wood:100},d,at).ready,false);assert(!d.cottages[3].layout);
});
test('growth protects food, debts, current wages and recovering residents even with trade receipts',()=>{
 for(const kind of ['food','arrears','reserve','tired','paused','loss']){const d=fixture();
 if(kind==='food'){d.meals=0;d.bread=0;}if(kind==='arrears')d.residents[0].arrears=1;if(kind==='reserve')d.economy.treasury=81;if(kind==='tired')d.residents[0].rest=10;if(kind==='paused')d.steward.enabled=false;if(kind==='loss')d.economy.ledger.push({kind:'wages',at:at-1000,amount:120});
 assert(!kingdomExpansion(d,at).ready,kind);planKingdomExpansion({wood:100},d,at);assert(!d.cottages[3].layout,kind);
 }
});
test('community and defence values propose the next useful building while the owner chooses its site',()=>{
 const homes=fixture();homes.steward.cards=['everyone-has-a-home',null,null,null,null,null];planKingdomExpansion({wood:100},homes,at);
 assert.equal(homes.steward.philosophyDevelopment?.proposal?.id,'lumberyard','Housing growth first proposes its missing timber support');
 assert(!homes.cottages[3].layout,'A proposal cannot silently place the next home');assert.equal(homes.economy.treasury,2000);
 const defence=fixture();defence.steward.cards=[null,null,'strength-protects',null,null,null];planKingdomExpansion({wood:100},defence,at);
 assert.equal(defence.steward.philosophyDevelopment?.proposal?.id,'guard-post');
 assert(!defence.projects.some(p=>p.id==='guard-post'),'The owner still chooses the Guard Post site');assert(!defence.cottages[3].layout);
});

test('one building at a time, existing vacancies and incoming residents do not cause duplicate homes',()=>{
 const d=fixture();d.steward.cards=['everyone-has-a-home'];planKingdomExpansion({wood:100},d,at);const count=d.cottages.filter(c=>c.layout&&!cottageBuilt(c)).length;planKingdomExpansion({wood:100},d,at+60000);assert.equal(d.cottages.filter(c=>c.layout&&!cottageBuilt(c)).length,count);
 const vacant=fixture();vacant.cottages[3].wood=20;vacant.cottages[3].builtAt=1;planKingdomExpansion({wood:100},vacant,at);assert(!vacant.cottages[4].layout);
});
test('growth messages count completed real move-ins and expire without replaying old offline history',()=>{
 const d=fixture();d.residents[1].migration=d.residents[2].migration='arriving';d.residents[1].migrationAt=d.residents[2].migrationAt=at;
 d.kingdom.events=[{id:d.residents[1].id,at,kind:'arrival',reason:'Moved in'},{id:d.residents[2].id,at,kind:'arrival',reason:'Moved in'}];
 assert.equal(kingdomGrowthNotice(d,at+59999),undefined);assert.match(kingdomGrowthNotice(d,at+60000)!.text,/2 new residents have arrived/);assert.equal(householdNotice(d,at+60000)!.id.split(':')[0],'growth');
 assert.equal(kingdomGrowthNotice(d,at+68000),undefined);assert.equal(kingdomGrowthNotice(d,at-1),undefined);d.residents[2].present=false;assert.match(kingdomGrowthNotice(d,at+60000)!.text,/1 new resident has arrived/);
 d.steward.enabled=false;assert.equal(kingdomGrowthNotice(d,at+60000),undefined);
});

test('earned success becomes a built home and a real newcomer through ordinary workers, equally offline',()=>{
 const d=fixture();d.steward.cards=['everyone-has-a-home'];
 const make=()=>({name:'Growth test',x:8,z:704,wood:0,gold:77,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})});
 const online=make();let placed=false;
 for(let x=-34;x<=38&&!placed;x+=6)for(let z=670;z<=730&&!placed;z+=6)if(!placementReason(d,'cottage:brook',x,z,0)){assert(planIslandBuilding(online,{id:'cottage:brook',x,z,rotation:0},at).ok);placed=true;}
 assert(placed,'The player chooses a legal cottage site before residents do the work');
 const offline=structuredClone(online);let sawTimber=false,sawBlueprint=false,sawRoad=false;
 for(let elapsed=30000;elapsed<=1200000;elapsed+=30000){advanceResidents(online,at+elapsed);const state=islandDevelopment(online);sawTimber||=state.residents.some(w=>!!w.timberDelivery?.amount);sawBlueprint||=!!state.cottages[3].layout&&!state.cottages[3].builtAt;sawRoad||=!!state.constructionRoads?.tasks.some(t=>t.id==='cottage:brook'&&t.state==='done');}
 advanceResidents(offline,at+1200000);const end=islandDevelopment(online);
 const sameGrowth=(state:ReturnType<typeof islandDevelopment>)=>{const copy=structuredClone(state);for(const w of copy.residents)if(w.mind)delete w.mind.leisure;return copy;};
 // Leisure destination hints can refresh between snapshots; durable growth and economics must agree.
 assert.deepEqual(sameGrowth(islandDevelopment(offline)),sameGrowth(end));assert.equal(offline.wood,online.wood);assert.equal(online.gold,77);
 assert(sawBlueprint);assert(sawTimber,'Timber is harvested, not granted');assert(sawRoad);assert(cottageBuilt(end.cottages[3]));assert(end.residents[3].present,'A finished home attracts a real resident');assert(end.economy.wagesPaid>0);assert.equal(end.residents.reduce((n,w)=>n+w.arrears,0),0);
 const saved=online.combatLoot;advanceResidents(online,at+1200000);assert.equal(online.combatLoot,saved);
});
