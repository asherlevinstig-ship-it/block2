import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment,islandDevelopment} from './island-development';
import {advanceInnMerchant,innMerchantAction,innMerchantPose,innMerchantBlock} from './inn-merchant';
import {newKingdomInn} from './kingdom-inn-model';
import {readInnMerchant} from './inn-merchant-model';
import {advanceResidents} from './resident-jobs';
import {innPoint} from './kingdom-inn';
import {islandShopAction} from './island-shops';
const at=10000000;
function fixture(){
 const d=readIslandDevelopment();d.resources={version:1,seed:1,biome:'woodland',timber:50,stone:50,fertility:50,herbs:50,water:{kind:'none',x:0,z:700,rx:0,rz:0}};
 d.hall={wood:30,builtAt:1,tier:2,upgradedAt:1};d.projects=[{id:'inn',x:20,z:675,rotation:0,wood:60,stone:30,builtAt:1,placedAt:1},{id:'airship-dock',x:-35,z:675,rotation:0,wood:40,stone:20,builtAt:1,placedAt:1}];
 d.inn=newKingdomInn();d.inn.rooms[0]={work:0,ready:true,preparedAt:1,servicedAt:1};d.economy.treasury=500;d.steward.enabled=false;
 for(const [i,w]of d.residents.entries()){d.cottages[i].builtAt=i===0?1:0;d.cottages[i].wood=i===0?20:0;Object.assign(w,{present:i===0,job:i===0?'innkeeper':'rest',assignedAt:1,lastAt:at,hunger:100,rest:100,foodAt:at,fedUntil:at+1000000,migration:''});}
 return d;
}
function started(){const d=fixture();assert(advanceInnMerchant(d,at));return d;}
function hero(d:ReturnType<typeof fixture>,time=d.inn!.merchant!.offerAt){const v=d.inn!.merchant!,p=innMerchantPose(v,time);return {x:p.x,z:p.z,health:100,rideMode:'off',castAt:0,woodcutTree:'',wood:0,gold:47,ironSword:false,windglassSword:false,combatLoot:JSON.stringify({version:1,island:d})} as any;}
test('first visit requires a built Inn, Dock, prepared room, host and reachable streets',()=>{
 for(const missing of ['inn','dock','room','host']){const d=fixture();if(missing==='inn')d.projects[0].builtAt=0;if(missing==='dock')d.projects.pop();if(missing==='room')d.inn!.rooms[0].ready=false;if(missing==='host')d.residents[0].job='rest';assert(!advanceInnMerchant(d,at),missing);assert(!d.inn?.merchant);}
 const d=started(),v=d.inn!.merchant!;assert(v.path.length>2);assert(v.offerAt>v.landAt+6000);assert(v.departAt>v.leaveAt);assert.equal(d.economy.treasury,500);assert.equal(d.survey.iron,0);assert(!advanceInnMerchant(d,at+1));
});
test('merchant walks both routes and never offers a trade in flight',()=>{const v=started().inn!.merchant!;assert(!innMerchantPose(v,v.landAt-1).visible);assert(innMerchantPose(v,v.landAt+7000).moving);assert(!innMerchantPose(v,v.offerAt).moving);assert(innMerchantPose(v,v.leaveAt+1000).moving);assert(!innMerchantPose(v,v.departAt).visible);const end=innMerchantPose(v,v.departAt-6001);assert(Math.hypot(end.x-v.dock.x,end.z-v.dock.z)<1);});
test('shop routing pays once, transfers finite cargo and persists after reconnect',()=>{
 const d=started(),v=d.inn!.merchant!,h=hero(d),payload={shop:'inn-merchant',action:'buy',visit:v.startedAt,quantity:999,price:0};
 const r=islandShopAction(h,payload,v.offerAt);assert(r.ok,r.message);const saved=islandDevelopment(h);assert.equal(saved.survey.iron,6);assert.equal(saved.economy.treasury,482);assert.equal(h.gold,47);assert.equal(saved.inn!.merchant!.stock,0);assert.equal(saved.inn!.merchant!.earned,18);assert.equal(saved.economy.ledger.at(-1)!.amount,18);assert.equal(saved.market.receipts.at(-1)!.good,'ironOre');
 const text=h.combatLoot;assert(!islandShopAction(h,payload,v.offerAt+1).ok);assert.equal(h.combatLoot,text);advanceInnMerchant(saved,v.endAt+1000);assert.equal(saved.inn!.visitors?.history.length,1);assert(!advanceInnMerchant(saved,v.endAt+1001));assert.equal(saved.inn!.merchant!.outcome,'bought');
});
test('distance, activity, stale IDs, timing, storage and wage reserves prevent purchases',()=>{
 for(const condition of ['far','mounted','dead','busy','stale','early','late','full','poor','moved','arrears']){const d=started(),v=d.inn!.merchant!,h=hero(d);let time=v.offerAt,id=v.startedAt;
  if(condition==='far')h.x+=50;if(condition==='mounted')h.rideMode='hover';if(condition==='dead')h.health=0;if(condition==='busy')h.castAt=1;if(condition==='stale')id--;if(condition==='early')time=v.landAt;if(condition==='late')time=v.leaveAt;if(condition==='full')d.survey.iron=999;if(condition==='poor')d.economy.treasury=10;if(condition==='moved')d.projects[0].x+=10;if(condition==='arrears')d.residents[0].arrears=500;
  h.combatLoot=JSON.stringify({version:1,island:d});const before=h.combatLoot;assert(!innMerchantAction(h,{action:'buy',visit:id},time).ok,condition);assert.equal(h.combatLoot,before,condition);
 }
});
test('decline and expiry keep stock and gold unchanged and never spawn a duplicate',()=>{
 const d=started(),v=d.inn!.merchant!,h=hero(d);assert(innMerchantAction(h,{action:'decline',visit:v.startedAt},v.offerAt).ok);const saved=islandDevelopment(h);assert.equal(saved.economy.treasury,500);assert.equal(saved.survey.iron,0);assert.equal(saved.inn!.merchant!.stock,6);advanceInnMerchant(saved,v.endAt+999999);assert.equal(saved.inn!.visitors?.history.length,1);assert(!advanceInnMerchant(saved,v.endAt+1000000));
 const expired=started(),e=expired.inn!.merchant!;assert(advanceInnMerchant(expired,e.leaveAt));assert.equal(e.outcome,'expired');advanceInnMerchant(expired,e.endAt);assert.equal(expired.inn!.visitors?.history.length,1);assert(!advanceInnMerchant(expired,e.endAt+1));assert.equal(expired.economy.treasury,500);
});
test('moving the Inn cancels a visit without moving goods; malformed routes cannot be restored',()=>{
 const d=started(),v=d.inn!.merchant!;assert(readInnMerchant(v));d.projects[0].x+=10;assert(advanceInnMerchant(d,v.landAt));assert.equal(v.outcome,'cancelled');assert.equal(d.survey.iron,0);
 for(const bad of [{...v,path:[]},{...v,offerAt:0},{...v,endAt:Infinity},{...v,path:[v.dock,{x:NaN,z:700}]}])assert.equal(readInnMerchant(bad),undefined);
});
test('normal resident update starts one durable visit without manually assigning jobs or transferring cargo',()=>{
 const d=fixture(),h=hero(started());h.combatLoot=JSON.stringify({version:1,island:d});assert(advanceResidents(h,at,undefined,true));const saved=islandDevelopment(h);assert(saved.inn?.merchant);assert.equal(saved.survey.iron,0);assert.equal(saved.residents[0].job,'innkeeper');assert(innPoint(saved));assert.equal(innMerchantBlock(saved,at),'This offer is not available now.');
});

test('background catch-up does not spend the owner’s first visit while they are away',()=>{const d=fixture(),h=hero(started());h.combatLoot=JSON.stringify({version:1,island:d});advanceResidents(h,at);assert(!islandDevelopment(h).inn?.merchant);advanceResidents(h,at+1000,undefined,true);assert.equal(islandDevelopment(h).inn?.merchant?.startedAt,at+1000);});
