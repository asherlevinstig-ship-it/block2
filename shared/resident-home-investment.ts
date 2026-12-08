import {residentHomeId} from './citizen-residence';
import {noteResidentSpend} from './resident-spending-model';
import {residentHearth} from './resident-home-investment-model';
import {islandCottages,islandCottageSites,islandCottageDoor,hallBuilt,type IslandDevelopment} from './island-development';
import {residentPresent} from './kingdom';
import {cottageComfort} from './cottage-comfort-model';
import {residentGoalSavings} from './resident-goals-model';
import {foreignShoppingAway} from './resident-travel-shopping-model';
import {residentName} from './resident-migration-model';
import {residentPersonalities} from './resident-profiles';
import {builderAllowance} from './resident-workwear';

/** Residents commission work after buying home essentials. Their payment stays in escrow until installation. */
export function advanceHomeInvestment(d:IslandDevelopment,at:number){
 if(!hallBuilt(d)||!d.economy.startedAt||at<d.economy.startedAt||d.hall.tier<2||at<(d.homeInvestmentNextAt??0))return false;d.homeInvestmentNextAt=at+300000;
 for(const [i,w]of d.residents.entries()){
  const f=w.furnishing;if(residentHomeId(d,i)!==w.id||!residentPresent(d,i)||foreignShoppingAway(w,at)||w.movePlan||w.migration||!(cottageComfort(d,i)&1)||!f?.lampAt||!f.personal||f.trip&&f.trip.endAt>at||w.shopping&&w.shopping.endAt>at||w.hunger<50||w.rest<30||cottageComfort(d,i)&2||d.homeInvestments?.some(o=>o.home===w.id))continue;
  if(w.savings<residentHearth.gold+Math.max(5,residentGoalSavings(w)))continue;
  const name=residentName(d,i,islandCottages[i].resident);w.citizen??={uid:(d.kingdom.publicId??'local-'+(d.worldSlot??0))+'/'+w.id+'/'+d.cottages[i].builtAt,name,talent:residentPersonalities[i].strength,settledAt:d.cottages[i].builtAt,origin:d.kingdom.publicId??'local'};
  w.savings-=residentHearth.gold;noteResidentSpend(d,i,'home','Commissioned cottage hearth',residentHearth.gold,at);d.homeInvestments=[...(d.homeInvestments??[]),{home:w.id,owner:w.citizen.uid,ownerName:name,at,wood:0,stone:0,work:0,escrow:residentHearth.gold,completedAt:0}];f.decision='I saved 25 gold for a hearth. A builder will install it after essential kingdom work.';
 }
 return true;
}
export function homeInvestmentSites(d:IslandDevelopment){return (d.homeInvestments??[]).filter(o=>!o.completedAt&&o.escrow===residentHearth.gold).flatMap(o=>{const i=d.cottages.findIndex(c=>c.id===o.home);if(i<0||d.cottages[i].wood<20||!d.cottages[i].builtAt)return [];const c=islandCottageSites(d)[i];return [{...c,key:'hearth:'+o.home,id:'hearth:'+o.home,name:o.ownerName+'’s Hearth',entrance:islandCottageDoor(c),wood:o.wood,stone:o.stone,needWood:residentHearth.wood,needStone:residentHearth.stone}];});}
/** Called by the existing Builder only after the path to the selected site is validated. */
export function advanceHomeBuilder(h:{wood:number},d:IslandDevelopment,i:number,key:string,at:number){
 if(!key.startsWith('hearth:'))return false;const o=d.homeInvestments?.find(o=>'hearth:'+o.home===key&&!o.completedAt&&o.escrow===residentHearth.gold);if(!o||!residentPresent(d,i)||d.residents[i].job!=='build'||at<o.at)return false;
 const home=d.cottages.findIndex(c=>c.id===o.home);if(home<0||!d.cottages[home].builtAt||d.cottages[home].wood<20)return true;
 const allowance=builderAllowance(d,i),wood=Math.min(allowance.wood,residentHearth.wood-o.wood,h.wood),stone=Math.min(allowance.stone,residentHearth.stone-o.stone,d.stone);h.wood-=wood;d.stone-=stone;o.wood+=wood;o.stone+=stone;
 if(o.wood<residentHearth.wood||o.stone<residentHearth.stone)return true;
 o.work=Math.min(residentHearth.work,o.work+1);if(o.work<residentHearth.work)return true;
 if(d.economy.treasury+o.escrow>4294967295){d.residents[i].buildReason='Treasury full · Hearth payment remains protected';return true;}
 const paid=o.escrow;d.cottages[home].comfort=cottageComfort(d,home)|7;o.completedAt=at;o.escrow=0;d.economy.treasury+=paid;d.economy.localSales++;d.economy.ledger.push({at,kind:'furniture-sale',amount:paid,resident:o.home,payer:o.ownerName+' commissioned a hearth'});d.economy.ledger=d.economy.ledger.slice(-96);delete d.residents[i].buildReason;
 return true;
}
export function homeInvestmentStatus(d:IslandDevelopment,i:number){const o=d.homeInvestments?.find(o=>o.home===d.residents[i].id);return !o?'':o.completedAt?(d.residents[i].citizen?.uid===o.owner?'My saved earnings paid for this hearth. It makes my home warmer.':'This cottage has a resident-funded hearth, with its bed and personal details retained.'):'Hearth commissioned · 25 gold protected · '+o.wood+'/'+residentHearth.wood+' timber · '+o.stone+'/'+residentHearth.stone+' stone · '+o.work+'/'+residentHearth.work+' finishing work';}
