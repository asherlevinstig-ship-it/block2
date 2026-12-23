import type {IslandDevelopment,ResidentJob} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {kingdomCashPosition} from './kingdom-finance';
import {recordResidentCraft} from './resident-craft';
import {recordToolStock} from './tool-stock-model';
import {localSpecialistJob} from './kingdom-specialities';
export function ironExpeditionBlock(d:IslandDevelopment){
 if(!d.steward.enabled)return 'Resume the Steward';
 if(d.hall.tier<2)return 'Upgrade the Town Hall to Tier 2';
 if(!hasIslandBuilding(d,'blacksmith'))return 'Place and complete a Blacksmith';
 if(d.meals<2)return 'Restore meals first';
 if(kingdomCashPosition(d).low)return 'Protect wages and rebuild the treasury';
 if(d.industry.heartwood<2)return 'Need 2 Heartwood for the next kit';
 if(d.travelTools>=4294967295)return 'Gathering kit storage is full';
 return '';
}
export function ironExpeditionTasks(d:IslandDevelopment):{job:ResidentJob;priority:number;reason:string}[]{
 const e=d.steward.ironExpedition;if(!e?.returnedAt||e.kits>=3||!d.steward.enabled||d.meals<2||kingdomCashPosition(d).low)return [];
 if(d.industry.heartwood<2)return localSpecialistJob(d.resources,'heartwood')==='wood'?[{job:'wood',priority:68,reason:'Gather Heartwood handles for the expedition kits.'}]:[];
 return ironExpeditionBlock(d)?[]:[{job:'smith',priority:72,reason:'Forge gathering kits with the recovered expedition iron.'}];
}
/** Reserved cargo holds 9 ore. Only actual smith work consumes 3 ore and 2 Heartwood per kit. */
export function advanceIronExpeditionCraft(d:IslandDevelopment,i:number,at:number){
 const e=d.steward.ironExpedition,w=d.residents[i];
 if(!e?.returnedAt||at<e.returnedAt||at<=e.lastWorkAt||e.kits>=3||!w||w.job!=='smith'||d.smithOrder||ironExpeditionBlock(d))return false;
 e.lastWorkAt=at;if(++e.work<3)return true;
 d.industry.heartwood-=2;d.travelTools++;e.kits++;e.work=0;e.lastCraftAt=at;
 const maker=recordResidentCraft(d,i,'smith','travelTools',at);e.maker=maker.name;recordToolStock(d,'travelTools',1,at,maker);
 return true;
}
export function ironExpeditionView(d:IslandDevelopment){
 const e=d.steward.ironExpedition;
 if(!e)return {text:'Recover 9 iron ore at Brightstone on Elderwild. Residents can forge 3 gathering kits. Bring 6 Heartwood for the handles.',progress:0};
 if(!e.collectedAt)return {text:'Board an airship via Hearthgate to Elderwild. Follow the southern trail to Brightstone and recover the iron shipment.',progress:0};
 if(!e.returnedAt)return {text:'9 iron secured. Return home and unload with your Steward.',progress:0};
 const blocked=ironExpeditionBlock(d),smith=d.residents.find(w=>w.job==='smith'&&w.present);
 return {text:e.kits===3?'Your expedition supplied 3 gathering kits. Residents can equip them or sell surplus.':blocked||d.smithOrder?'Waiting · '+(blocked||'Finish the existing smith order first'):smith?'Forging kit '+(e.kits+1)+' · '+e.work+'/3 work':'Waiting for an available smith',progress:(e.kits*3+e.work)/9};
}
