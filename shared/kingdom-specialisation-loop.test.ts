import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {enterpriseTasks,advanceEnterprise,advanceEnterpriseCraft,enterpriseChain} from './kingdom-enterprise';
import {readEnterprise} from './kingdom-enterprise-model';
import {advanceGarden,herbStoreLimit} from './island-production';
import {advanceFoodWork,vegetableCapacity} from './island-food';
import {contractNeeds,runSupplyContracts,type ContractParty} from './kingdom-contracts';
import {readSupplyContracts} from './kingdom-contracts-model';
import {collectMarketPurchase} from './kingdom-market';

const now=1000000;
function setup(biome:'woodland'|'highland'|'meadow'|'dryland'='woodland'){
 const d=readIslandDevelopment();
 d.hall={wood:30,builtAt:1,tier:2,upgradedAt:0};
 d.cottages[0].wood=20;d.cottages[0].builtAt=1;d.residents[0].present=true;
 d.projects=[{id:'airship-dock',x:-35,z:675,rotation:0,wood:40,stone:20,builtAt:1,placedAt:1},{id:'lumberyard',x:-38,z:688,rotation:0,wood:20,stone:8,builtAt:1,placedAt:1},{id:'tailor',x:28,z:675,rotation:0,wood:35,stone:15,builtAt:1,placedAt:1}];
 d.resources={version:1,seed:7,biome,timber:50,stone:50,fertility:50,herbs:50,water:{kind:'none',x:0,z:700,rx:0,rz:0}};
 d.survey.found=['quarry','herbs','soil'];d.economy.treasury=500;
 d.steward.enabled=true;d.steward.enterprise={startedAt:now,enabled:true,kind:'natural',nextAt:now,work:0,status:'',crafted:0,listed:0};
 return d;
}
test('full ordinary stores do not hide native specialist gathering tasks',()=>{
 for(const [biome,job] of [['woodland','wood'],['highland','stone'],['meadow','farmer'],['dryland','stone']] as const){
  const d=setup(biome);d.stone=500;d.vegetables=vegetableCapacity(d);
  assert(enterpriseTasks({wood:500},d,now).some(t=>t.job===job),biome);
  d.steward.enterprise!.enabled=false;assert.deepEqual(enterpriseTasks({wood:500},d,now),[]);
 }
 const d=setup('woodland');d.survey.found=[];
 assert(!enterpriseTasks({wood:500},d,now).some(t=>t.job==='gardener'),'undiscovered deposits stay unavailable');
});
test('specialist harvests require real work and stop at a bounded buffer without overflowing full food or herb storage',()=>{
 for(const crop of [true,false]){
  const d=setup(crop?'meadow':'woodland'),w=d.residents[0];w.job=crop?'farmer':'gardener';
  d.vegetables=vegetableCapacity(d);d.herbs=herbStoreLimit;
  const work=(at:number)=>crop?advanceFoodWork(d,0,at):advanceGarden(d,0,at);
  const stock=()=>crop?d.survey.grain:d.survey.medicinal;
  work(now);work(now+30000);assert.equal(stock(),0);work(now+60000);assert(stock()>0);
  for(let n=3;n<150;n++)work(now+n*30000);
  const full=stock();assert(full>=24&&full<30);work(now+5000000);assert.equal(stock(),full);
  assert.equal(d.vegetables,vegetableCapacity(d));assert.equal(d.herbs,herbStoreLimit);
  if(crop)d.survey.grain=0;else d.survey.medicinal=0;
  d.steward.enterprise!.enabled=false;for(let n=0;n<4;n++)work(now+6000000+n*30000);assert.equal(stock(),0);
 }
});
test('meadow clothing uses the real tailor, exact imported ingredients and durable partial progress',()=>{
 const d=setup('meadow');d.residents[0].job='tailor';d.industry.heartwood=8;d.survey.grain=12;d.survey.medicinal=8;
 assert(enterpriseTasks({wood:500},d,now).some(t=>t.job==='tailor'));
 assert(advanceEnterpriseCraft(d,0,now));assert.equal(d.industry.heartweaveCloaks,0);
 const restored=readIslandDevelopment(d);assert.equal(readEnterprise(restored.steward.enterprise)!.recipe,'heartweaveCloaks');
 advanceEnterpriseCraft(restored,0,now+30000);advanceEnterpriseCraft(restored,0,now+60000);
 assert.deepEqual([restored.industry.heartwood,restored.survey.grain,restored.survey.medicinal,restored.industry.heartweaveCloaks],[6,9,7,1]);
 assert.deepEqual(contractNeeds({wood:500},restored).map(n=>n.good),['heartwood','medicinal']);
 assert.match(enterpriseChain(d).product,/Heartweave/);assert.match(enterpriseChain(d).local,/Grain/);
 assert.match(enterpriseChain(d).imports,/Heartwood/);
});
test('real listed ore travels between kingdoms, becomes furniture and earns a sale without creating money or repeating cargo',async()=>{
 const buyerD=setup(),sellerD=setup('highland');buyerD.industry.heartwood=20;
 buyerD.steward.contracts=readSupplyContracts({enabled:true,hourlyBudget:60,pricePercent:100,nextAt:now})!;
 sellerD.survey.iron=30;
 const hero=(d:ReturnType<typeof setup>)=>({x:3,z:706,health:100,rideMode:'off',castAt:0,woodcutTree:'',wood:500,gold:100,combatLoot:JSON.stringify({version:1,island:d})});
 const sellerH=hero(sellerD);advanceEnterprise(sellerH,sellerD,now);sellerH.combatLoot=JSON.stringify({version:1,island:sellerD});
 assert(sellerD.market.listings.some(l=>l.good==='ironOre'));
 const buyerH=hero(buyerD),parties:ContractParty[]=[{id:'woodland',key:'woodland',slot:0,hero:buyerH},{id:'highland',key:'highland',slot:1,hero:sellerH}];
 const save=async()=>{};
 await runSupplyContracts(parties,now,new Set(),save);
 const cargo=islandDevelopment(buyerH).steward.contracts!.cargo!;assert(cargo);assert.equal(islandDevelopment(buyerH).survey.iron,0);
 assert.equal(islandDevelopment(buyerH).economy.treasury+islandDevelopment(sellerH).economy.treasury,1000);
 await runSupplyContracts(parties,cargo.arriveAt,new Set(),save);const d=islandDevelopment(buyerH);assert.equal(d.survey.iron,8);
 d.residents[0].job='carpenter';
 for(let n=0;n<9;n++)advanceEnterpriseCraft(d,0,cargo.arriveAt+n*30000);
 assert.equal(d.industry.fineBenches,1,'production cannot consume the protected six-ore reserve');
 // Deliver a second genuine paid shipment before producing the export batch.
 buyerH.combatLoot=JSON.stringify({version:1,island:d});
 const offer=islandDevelopment(sellerH);advanceEnterprise(sellerH,offer,now+300000);sellerH.combatLoot=JSON.stringify({version:1,island:offer});
 await runSupplyContracts(parties,now+300000,new Set(),save);
 const second=islandDevelopment(buyerH).steward.contracts!.cargo!;assert(second);
 await runSupplyContracts(parties,second.arriveAt,new Set(),save);const supplied=islandDevelopment(buyerH);
 for(let n=0;n<6;n++)advanceEnterpriseCraft(supplied,0,second.arriveAt+n*30000);
 assert.equal(supplied.industry.fineBenches,3);
 advanceEnterprise(buyerH,supplied,second.arriveAt+300000);buyerH.combatLoot=JSON.stringify({version:1,island:supplied});
 const listing=supplied.market.listings.find(l=>l.good==='fineBenches')!;assert(listing);
 const customer={wood:0,x:3,z:706,health:100,rideMode:'off',castAt:0,woodcutTree:'',gold:100,combatLoot:''},before=islandDevelopment(buyerH).economy.treasury;
 assert(collectMarketPurchase(customer,buyerH,{listing:listing.id,quantity:1,price:32,seq:1},second.arriveAt+300001).ok);
 assert.equal(customer.gold,68);assert.equal(islandDevelopment(customer).industry.fineBenches,1);
 assert.equal(islandDevelopment(buyerH).economy.treasury,before+32);
 const settled=JSON.stringify(parties);await runSupplyContracts(parties,second.arriveAt,new Set(),save);assert.equal(JSON.stringify(parties),settled);
});
