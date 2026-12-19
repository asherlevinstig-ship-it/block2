import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {dataDirectory} from './data-directory';
import {kingdomProfiles,saveProfiles} from './profiles';
import {testTownhouseIsland} from './test-townhouse-preview';
import {readCombatLoot} from '../shared/combat-loot';
import {islandDevelopment,islandHall} from '../shared/island-development';
import {islandBuildingTypes,placementReason,projectComplete} from '../shared/island-planning';
import {prepareContract,activeTailorRequest} from '../shared/kingdom-contracts';
import {exportReserve,fillTailorRequest} from '../shared/kingdom-export-orders';
import {marketBoardPoint} from '../shared/kingdom-market';
import {readSupplyContracts} from '../shared/kingdom-contracts-model';
import {tailorEarnedBudget} from '../shared/hospitality-finance';
import type {SavedProfile} from '../shared/profile';

const supplierIsland='d8bc540cf2f4c679c95bf09c';
const migration='test-tailor-delivery-20261219';
const publicId=(key:string)=>createHash('sha256').update('kingdom:'+key).digest('hex').slice(0,24);

export function prepareTailorDelivery(buyerProfile:SavedProfile,supplierProfile:SavedProfile,at:number){
 const buyer={...buyerProfile,combatLoot:typeof buyerProfile.combatLoot==='string'?buyerProfile.combatLoot:undefined,wood:Number(buyerProfile.wood)||0};
 const buyerLoot=readCombatLoot(buyer.combatLoot),d=islandDevelopment(buyer);
 if(!['tailor','airship-dock'].every(id=>d.projects.some(p=>p.id===id&&projectComplete(p))))throw Error('Test needs its completed Tailor and Dock.');
 if(d.steward.contracts?.cargo)throw Error('Test has a paid delivery in progress.');
 if(tailorEarnedBudget(d,at)<10)throw Error('Test has not earned enough gold for a leather batch.');
 // Rehearse an empty leather store while preserving the player’s protected stock.
 buyerLoot.bag.leather=buyerLoot.kept.leather;
 d.steward.enabled=true;d.steward.reinvestShops=true;
 d.visitors.shelves.tailor.autoTarget=true;
 d.steward.contracts??=readSupplyContracts({})!;
 const contracts=d.steward.contracts;
 contracts.source='market';contracts.nextAt=at;
 delete contracts.tailorRequest;
 buyerLoot.island=d;buyer.combatLoot=JSON.stringify(buyerLoot);
 prepareContract({id:testTownhouseIsland,key:'test-preview',slot:d.worldSlot??0,hero:buyer},[],at);
 const request=activeTailorRequest(buyer,islandDevelopment(buyer),at);
 if(!request)throw Error('Test cannot advertise a funded leather request.');
 const supplier={...supplierProfile,combatLoot:typeof supplierProfile.combatLoot==='string'?supplierProfile.combatLoot:undefined,wood:Number(supplierProfile.wood)||0};
 const supplierLoot=readCombatLoot(supplier.combatLoot),s=islandDevelopment(supplier);
 s.hall.wood=30;s.hall.builtAt||=at;s.hall.tier=Math.max(2,s.hall.tier);
 let dock=s.projects.find(p=>p.id==='airship-dock');
 if(!dock){
  const points=[{x:-28,z:701},...Array.from({length:19},(_,i)=>-36+i*4).flatMap(x=>Array.from({length:20},(_,i)=>({x,z:662+i*4})))];
  const site=points.flatMap(p=>[0,1,2,3].map(rotation=>({...p,rotation}))).find(p=>!placementReason(s,'airship-dock',p.x,p.z,p.rotation));
  if(!site)throw Error('No safe supplier dock site.');
  dock={id:'airship-dock',...site,wood:0,stone:0,builtAt:0,placedAt:at};s.projects.push(dock);
 }
 const recipe=islandBuildingTypes.find(t=>t.id==='airship-dock')!;
 dock.wood=recipe.wood;dock.stone=recipe.stone;dock.builtAt||=at;
 s.steward.enabled=true;s.steward.initializedAt||=at;
 const reserve=s.projects.some(p=>p.id==='tailor'&&projectComplete(p))?4:0;
 supplierLoot.bag.leather=Math.max(supplierLoot.bag.leather,supplierLoot.kept.leather+reserve+request.quantity);
 supplierLoot.island=s;supplier.combatLoot=JSON.stringify(supplierLoot);
 return {buyer,supplier,board:{...islandHall.board},request};
}

export async function applyTestTailorDelivery(){
 const done=resolve(dataDirectory,migration+'.done.json');
 try{await readFile(done);return;}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
 const profiles=kingdomProfiles(),buyer=profiles.find(([key])=>publicId(key)===testTownhouseIsland),supplier=profiles.find(([key])=>publicId(key)===supplierIsland);
 if(!buyer||!supplier)return;
 const at=Date.now(),prepared=prepareTailorDelivery(buyer[1],supplier[1],at);
 await mkdir(dataDirectory,{recursive:true});
 try{await writeFile(resolve(dataDirectory,migration+'.backup.json'),JSON.stringify({buyer,supplier}),{flag:'wx'});}catch(error){if((error as NodeJS.ErrnoException).code!=='EEXIST')throw error;}
 await saveProfiles([[buyer[0],prepared.buyer],[supplier[0],prepared.supplier]]);
 await writeFile(done,JSON.stringify({at,request:prepared.request,supplier:supplierIsland}));
 console.log('TEST_TAILOR_DELIVERY_READY',JSON.stringify({at,request:prepared.request,supplier:supplierIsland}));
}

/** Book a single paid shipment for the live test using the established test supplier. */
export function bookTestTailorTrial(buyerProfile:SavedProfile,supplierProfile:SavedProfile,at:number){
 const buyer=trialParty(testTownhouseIsland,buyerProfile);
 const seller=trialParty(supplierIsland,supplierProfile);
 const supplier={...seller,hero:{...seller.hero,...marketBoardPoint,health:100,rideMode:'off'}};
 const buyerBook=islandDevelopment(buyer.hero);
 if(buyerBook.steward.contracts?.cargo)return;
 if(!activeTailorRequest(buyer.hero,buyerBook,at)){
  const contract=buyerBook.steward.contracts??=readSupplyContracts({})!;
  contract.nextAt=at;
  delete contract.tailorRequest;
  const loot=readCombatLoot(buyer.hero.combatLoot);
  loot.island=buyerBook;
  buyer.hero.combatLoot=JSON.stringify(loot);
  prepareContract(buyer,[],at);
 }
 const request=activeTailorRequest(buyer.hero,islandDevelopment(buyer.hero),at);
 if(!request)return;

 const supplierLoot=readCombatLoot(supplier.hero.combatLoot),supplierBook=islandDevelopment(supplier.hero);
 supplierLoot.bag.leather=Math.max(supplierLoot.bag.leather,supplierLoot.kept.leather+exportReserve(supplierBook,'leather')+request.quantity);
 supplierLoot.island=supplierBook;
 supplier.hero.combatLoot=JSON.stringify(supplierLoot);
 return fillTailorRequest(supplier,buyer,{
  action:'export-select',good:'leather',buyer:buyer.id,
  price:request.unitPrice,quantity:request.quantity,requestId:request.id
 },at);
}

function trialParty(id:string,profile:SavedProfile){
 const hero={...profile,wood:Number(profile.wood)||0,combatLoot:typeof profile.combatLoot==='string'?profile.combatLoot:undefined};
 return {id,key:id,slot:islandDevelopment(hero).worldSlot??0,hero};
}

export async function applyTestTailorTrial(){
 const name='test-tailor-profit-trial-20261219',done=resolve(dataDirectory,name+'.done.json');
 try{await readFile(done);return;}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
 const profiles=kingdomProfiles(),buyer=profiles.find(([key])=>publicId(key)===testTownhouseIsland),supplier=profiles.find(([key])=>publicId(key)===supplierIsland);
 if(!buyer||!supplier)return;
 const at=Date.now(),backup=resolve(dataDirectory,name+'.backup.json');
 const sequence=islandDevelopment(trialParty(testTownhouseIsland,buyer[1]).hero).steward.contracts?.sequence??0;
 try{
  const previous=JSON.parse(await readFile(backup,'utf8'));
  if(sequence>previous.sequence)return;
 }catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
 const result=bookTestTailorTrial(buyer[1],supplier[1],at);
 if(!result?.ok){console.log('TEST_TAILOR_TRIAL_WAITING',result?.message??'No funded request or a shipment is already active.');return;}
 await mkdir(dataDirectory,{recursive:true});
 try{await writeFile(backup,JSON.stringify({buyer,supplier,sequence}),{flag:'wx'});}catch(error){if((error as NodeJS.ErrnoException).code!=='EEXIST')throw error;}
 const shipment=islandDevelopment(result.buyer.hero).steward.contracts?.cargo;
 await saveProfiles([[buyer[0],{...buyer[1],combatLoot:result.buyer.hero.combatLoot}],[supplier[0],{...supplier[1],combatLoot:result.supplier.hero.combatLoot}]]);
 await writeFile(done,JSON.stringify({at,shipment}));
 console.log('TEST_TAILOR_TRIAL_BOOKED',result.message);
}
