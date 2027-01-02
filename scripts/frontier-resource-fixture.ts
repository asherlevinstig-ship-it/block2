import {invasionParty} from './kingdom-invasion-fixture';import {islandDevelopment} from '../shared/island-development';import {newAdultLife} from '../shared/citizen-life-model';import {buildFerryRoutes} from '../shared/kingdom-ferries';import {kingdomOrigin} from '../shared/kingdom-atlas';import type {FrontierParty} from '../shared/frontier-resource';
export const resourceAt=1800000000000;
export function editResource(p:FrontierParty,fn:(d:ReturnType<typeof islandDevelopment>)=>void){const d=islandDevelopment(p.hero);fn(d);p.hero.combatLoot=JSON.stringify({version:1,island:d});}
export function resourceParty(n:number,built=true):FrontierParty{const p=invasionParty(n),at=resourceAt;editResource(p,d=>{
 d.kingdom.homeArrivalAt=d.kingdom.namedAt=1;d.kingdom.startedAt=d.kingdom.lastAt=at;d.kingdom.nextArrivalAt=at+300000;d.kingdom.reputation=80;d.kingdom.founding={version:1,bits:31,ack:true,paused:false,opening:{ack:true,deliveryAt:at-1000}};d.schedulesStartedAt=0;
 d.steward.enabled=true;d.steward.initializedAt=d.steward.nextAt=at;d.economy.startedAt=at;d.economy.nextPayAt=at+300000;d.meals=24;d.vegetables=60;d.stone=0;
 for(const w of d.residents){w.job='rest';delete w.guard;w.assignedAt=w.lastAt=w.foodAt=at;w.hunger=w.rest=100;}
 d.projects.push({id:'granary',x:25,z:675,rotation:0,wood:35,stone:20,builtAt:1,placedAt:1},{id:'adventurers-guild',x:-9,z:675,rotation:0,wood:40,stone:25,builtAt:1,placedAt:1},{id:'kitchen',x:-34,z:686,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1});
 d.steward.resourceExpedition={mode:'player',acceptedAt:at-4000,collectedAt:at-3000,returnedAt:at-2000,commissionedAt:0,completedAt:0};
 d.steward.miningOutpost={x:1160+(n-1)*20,z:124,placedAt:at-1000,enabled:true,waitingWorkers:[],crew:[],fundedAt:0,builtAt:built?at-1000:0,buildWork:built?3:0,nextAt:at,batchPaid:false,mined:0,delivered:0,shipments:0,spent:0,raid:0,threatAt:0,clearedAt:0,recall:false,status:'Prepared test camp'};
 d.population.citizens=['Asha','Bryn'].map((name,i)=>({id:p.id+':worker:'+i,name,home:'willow',appearance:i,personality:'industrious' as const,joinedAt:at-1000000,life:newAdultLife(p.id+':worker:'+i,at-1000000)}));
 });Object.assign(p.hero,{x:1160,z:105,wood:60,gold:77});return p;}
export function resourceRoutes(parties:FrontierParty[]){return buildFerryRoutes(parties.map(p=>({id:p.id,owner:p.id,name:p.hero.name,slot:p.slot,population:2,appeal:60,online:false,...kingdomOrigin(p.slot)})),true);}
export function resourceHall(p:FrontierParty){const o=kingdomOrigin(p.slot);Object.assign(p.hero,{x:o.x+8,z:o.z+4,health:100,rideMode:'off',castAt:0,woodcutTree:'',moving:false});}
