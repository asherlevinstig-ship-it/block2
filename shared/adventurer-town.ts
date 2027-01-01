import {snapshotProfile} from './profile';
import {adventurerBladePrice} from './adventurer-equipment';
import {ensureAdventurerAmbitions,adventurerSpendingReserve} from './adventurer-ambition';
import {islandDevelopment,type IslandDevelopment} from './island-development';
import {readCombatLoot} from './combat-loot';
import {hasIslandBuilding,islandProjectEntrance} from './island-planning';
import {residentPath} from './resident-navigation';
import {residentPresent} from './kingdom';
import {residentRoutine} from './resident-schedules';
import {innPoint,innStaff,innStayDuration} from './kingdom-inn';
import {availableShelfStock,reserveShopStock,releaseShopStock} from './retail-stock-model';
import {businessSale,businessCanSell} from './resident-business-model';
import {recordHospitality} from './hospitality-finance';
import type {AdventurerTownTrip} from './adventurer-town-model';
import type {GuildParty} from './adventurers-guild';
const claim=(id:string,t:AdventurerTownTrip)=>'adventurer:'+id+':'+t.startedAt;
const staffedSmith=(d:IslandDevelopment,at:number)=>!d.smithOrder&&d.residents.some((w,i)=>residentPresent(d,i)&&w.job==='smith'&&!w.movePlan&&w.rest>=20&&w.hunger>20&&at-w.assignedAt>=18000&&residentRoutine(d,i,at).phase==='work');
function pathOpen(d:IslandDevelopment,a:{x:number;z:number},b:{x:number;z:number}){const route=residentPath(d,a,b);return route.length>=2&&Math.hypot(route.at(-1)!.x-b.x,route.at(-1)!.z-b.z)<2;}
/** Bounded errands for the same real Guild members; no extra citizens, currency or retail stock. */
export function advanceAdventurerTown(d:IslandDevelopment,at:number){const g=d.adventurersGuild;if(!g)return false;let changed=ensureAdventurerAmbitions(d,at);
 for(const id of g.members){const c=d.population.citizens?.find(v=>v.id===id),a=c?.life?.adventurer,town=a?.town;if(!c||!a||!town)continue;const t=town.trip;
  if(t?.outcome==='pending'&&at>=t.buyAt){if(t.kind==='blade'&&at<t.endAt&&(!staffedSmith(d,at)||d.survey.iron<2)){const reason=d.survey.iron<2?'Waiting for 2 iron. The Steward can gather or trade; my gold is safe.':d.smithOrder?'Waiting for the Smith to finish the existing tool order.':'Waiting for the Steward to staff the Blacksmith; my gold is safe.';if(town.reason!==reason){town.reason=reason;changed=true;}continue;}const project=d.projects.find(p=>p.id===t.store&&hasIslandBuilding(d,p.id)),point=project&&islandProjectEntrance(project);let ok=a.duty==='guild-member'&&!!c.work&&c.work.savings>=t.price+adventurerSpendingReserve(c,t.kind)&&!!point&&Math.hypot(point.x-t.to.x,point.z-t.to.z)<2&&pathOpen(d,t.from,t.to)&&d.economy.treasury<=4294967295-t.price&&at<t.endAt;
   let income=t.price;
   if(t.kind==='blade')ok=ok&&!a.equipment&&!a.dungeonWeapon&&d.survey.iron>=2&&staffedSmith(d,at);
   else if(t.kind==='inn'){const room=d.inn?.rooms.findIndex(r=>r.ready&&!r.guest&&r.preparedAt<=at)??-1;ok=ok&&!!d.inn&&d.inn.price===t.price&&innStaff(d,at)>=0&&room>=0&&d.inn.nextId<1e9;if(ok){t.room=room;const inn=d.inn!,r=inn.rooms[room];r.ready=false;r.guest={id:++inn.nextId,citizen:c.id,arrivalAt:t.startedAt,name:c.name.slice(0,20),until:t.endAt};r.servicedAt=at;inn.income+=t.price;inn.stays++;recordHospitality(d,at,{innSales:t.price,credited:t.price,bookings:1});town.fedUntil=at+600000;town.restedUntil=t.endAt+1800000;}}
   else{const store=t.store as 'kitchen'|'tailor',s=d.visitors.shelves[store];ok=ok&&s.price===t.price&&availableShelfStock(d,store,at,claim(id,t))>0&&businessCanSell(d,store,t.price);if(ok){income=businessSale(d,store,t.price,at);s.stock--;if(t.kind==='meal')town.fedUntil=at+600000;else town.cloakAt=at;}}
   if(ok){c.work!.savings-=t.price;d.economy.treasury+=income;if(t.kind==='blade'){d.survey.iron-=2;a.equipment={weapon:'iron-blade',issuedAt:at};if(town.growth&&!town.growth.purchaseAt){town.growth.purchaseAt=at;town.growth.price=t.price;}t.endAt=at+15000+Math.max(10000,Math.min(60000,Math.ceil(Math.hypot(t.from.x-t.to.x,t.from.z-t.to.z)/2*1000)));}d.economy.localSales++;d.economy.ledger=[...d.economy.ledger,{at,kind:'household-sale' as const,amount:income,payer:c.name+' - '+t.kind}].slice(-96);town.history=[...town.history,{at,item:t.kind,gold:t.price}].slice(-6);town.reason='Paid '+t.price+' of my own gold for '+({meal:'a meal',cloak:'a travel cloak',blade:'a made-to-order iron blade',inn:'a room and supper'}[t.kind])+'.';}else town.reason='The price, stock, route or service changed. I kept my gold.';
   t.outcome=ok?'bought':'cancelled';releaseShopStock(d,claim(id,t));changed=true;
  }
  if(t&&at>=t.endAt){if(t.kind==='inn'&&t.room!==undefined){const room=d.inn?.rooms[t.room];if(room?.guest?.citizen===id&&room.guest.arrivalAt===t.startedAt){delete room.guest;room.work=0;room.ready=false;room.preparedAt=0;}}releaseShopStock(d,claim(id,t));delete town.trip;town.nextAt=at+300000;changed=true;}
  if(town.trip||at<town.nextAt||a.duty!=='guild-member'||(a.readyAt??0)>at||(a.recoveryUntil??0)>at)continue;
  town.nextAt=at+300000;changed=true;const guild=d.projects.find(p=>p.id==='adventurers-guild'&&hasIslandBuilding(d,p.id));if(!guild||!c.work)continue;const from=islandProjectEntrance(guild),wallet=c.work.savings,choices:{kind:AdventurerTownTrip['kind'];store:AdventurerTownTrip['store'];price:number}[]=[];
  if(town.fedUntil<=at)choices.push({kind:'meal',store:'kitchen',price:d.visitors.shelves.kitchen.price});
  if(!a.equipment&&!a.dungeonWeapon)choices.push({kind:'blade',store:'blacksmith',price:adventurerBladePrice});
  if(!town.cloakAt)choices.push({kind:'cloak',store:'tailor',price:d.visitors.shelves.tailor.price});
  if(town.restedUntil<=at)choices.push({kind:'inn',store:'inn',price:d.inn?.price??6});
  let chosen=false;for(const option of choices){if(!Number.isSafeInteger(option.price)||option.price<1||option.price>100||wallet<option.price+Math.max(adventurerSpendingReserve(c,option.kind),option.kind==='inn'&&!a.equipment&&!a.dungeonWeapon?20:5))continue;const site=d.projects.find(p=>p.id===option.store&&hasIslandBuilding(d,p.id)),to=site&&islandProjectEntrance(site);if(!to||!pathOpen(d,from,to))continue;if(option.kind==='blade'&&(g.members.some(other=>other!==id&&d.population.citizens?.find(v=>v.id===other)?.life?.adventurer?.town?.trip?.kind==='blade'&&d.population.citizens?.find(v=>v.id===other)?.life?.adventurer?.town?.trip?.outcome==='pending')))continue;if(option.kind==='inn'&&(!innPoint(d)||innStaff(d,at)<0||!d.inn?.rooms.some(r=>r.ready&&!r.guest)))continue;if((option.kind==='meal'||option.kind==='cloak')&&availableShelfStock(d,option.store as 'kitchen'|'tailor',at)<1)continue;const walk=Math.max(10000,Math.min(60000,Math.ceil(Math.hypot(from.x-to.x,from.z-to.z)/2*1000))),buyAt=at+walk+(option.kind==='blade'?45000:5000),trip:AdventurerTownTrip={...option,startedAt:at,buyAt,endAt:buyAt+(option.kind==='inn'?innStayDuration:option.kind==='blade'?600000:15000)+walk,from,to,outcome:'pending'};if((option.kind==='meal'||option.kind==='cloak')&&!reserveShopStock(d,{id:claim(id,trip),source:id,store:option.store as 'kitchen'|'tailor',createdAt:at,expiresAt:trip.endAt}))continue;town.trip=trip;town.reason='Visiting the '+option.store+' with my expedition earnings.';chosen=true;break;}
  if(!chosen)town.reason=!a.equipment&&!a.dungeonWeapon?'Saving for an iron blade (15 gold + a 5 gold buffer); waiting for a staffed Blacksmith and 2 iron.':'Keeping a 5 gold buffer; waiting for affordable meals, clothing or a prepared Inn room.';
 }
 return changed;
}
export async function advanceAdventurerTownWorld(parties:GuildParty[],locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number,budget=8){let processed=0,failed=0;for(const p of parties){if(processed>=budget)break;if(locks.has(p.key)||!p.hero.combatLoot?.includes('"adventurersGuild"'))continue;processed++;locks.add(p.key);try{const d=islandDevelopment(p.hero);if(!advanceAdventurerTown(d,at))continue;const draft={...snapshotProfile(p.hero),...p.hero,combatLoot:JSON.stringify({...readCombatLoot(p.hero.combatLoot),island:d})};await save([[p.key,draft]]);p.hero.combatLoot=draft.combatLoot;}catch{failed++;}finally{locks.delete(p.key);}}return {processed,failed};}
