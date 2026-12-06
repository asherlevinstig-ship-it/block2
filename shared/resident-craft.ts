import {islandCottages,type IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {residentName} from './resident-migration-model';
import {residentMastery,residentPersonalities} from './resident-profiles';
import {residentWitness} from './resident-accounts';
import {type CraftJob,type MakerMark} from './resident-craft-model';
import {foreignShoppingAway} from './resident-travel-shopping-model';
/** Called after a completed, materially funded product, never from partial work or old receipts. */
export function recordResidentCraft(d:IslandDevelopment,i:number,job:CraftJob,good:string,at:number):MakerMark{const w=d.residents[i];w.citizen??={uid:residentWitness(d,i,at),name:residentName(d,i,islandCottages[i].resident),talent:residentPersonalities[i].strength,settledAt:w.migrationAt||d.cottages[i].builtAt,origin:d.kingdom.publicId||'local'};const careers=w.craftCareer??={},old=careers[job],window=Math.floor(at/300000);careers[job]={made:Math.min(1000000,(old?.made??0)+1),proofs:Math.min(1000000,(old?.proofs??0)+Number(!old||window>old.lastWindow)),lastWindow:Math.max(window,old?.lastWindow??0),lastAt:Math.max(at,old?.lastAt??0),lastGood:good};w.craftCareer=careers;return {uid:w.citizen?.uid??residentWitness(d,i,at),name:residentName(d,i,islandCottages[i].resident),kingdom:d.visitorAccess.name==='Island Kingdom'?(d.kingdom.publicName||'this kingdom'):d.visitorAccess.name,job,rank:residentMastery(w.jobXP[job]??0).level,at,good};}
export function residentMakerInterest(d:IslandDevelopment,mark:MakerMark|undefined,at:number){if(!mark||mark.at>at)return 0;const i=d.residents.findIndex(w=>(w.citizen?.uid??w.accounts?.witness)===mark.uid);if(i<0||!residentPresent(d,i))return 0;const w=d.residents[i],c=w.craftCareer?.[mark.job];return !w.movePlan&&!foreignShoppingAway(w,at)&&w.hunger>35&&w.rest>=20&&c&&c.lastAt<=at&&c.proofs>=3?Math.min(2,(mark.rank-1)*.25+Math.min(1,(c.proofs-3)/7)):0;}
export function commissionLevel(d:IslandDevelopment,job:CraftJob){return Math.max(0,...d.residents.flatMap((w,i)=>residentPresent(d,i)&&w.job===job&&!w.movePlan&&(!w.travelShopping||!!w.travelShopping.returnedAt)?[w.jobXP[job]??0]:[]));}
export const smithCommissionLevel=(d:IslandDevelopment)=>commissionLevel(d,'smith');
export function residentCraftView(d:IslandDevelopment,i:number){const w=d.residents[i];return Object.entries(w.craftCareer??{}).map(([job,c])=>({job,made:c!.made,proofs:c!.proofs,rank:residentMastery(w.jobXP[job as CraftJob]??0).level}));}
