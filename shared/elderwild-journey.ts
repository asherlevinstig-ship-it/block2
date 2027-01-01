import {islandDevelopment,hallBuilt,islandStewardPoint} from './island-development';
import {kingdomOrigin} from './kingdom-atlas';
import {frontierSites,frontierCacheGuardBlock} from './frontier-model';
type Hero={x:number;z:number;health:number;rideMode:string;combatLoot?:string};
export function elderwildReturnPoint(h:{combatLoot?:string}){const d=islandDevelopment(h),e=d.steward.resourceExpedition;if(!hallBuilt(d)||e?.mode!=='player'||!e.collectedAt||e.returnedAt)return;const o=kingdomOrigin(d.worldSlot??0);return {id:'resource-return:'+e.collectedAt,name:'Home Steward · Brightstone',kind:'kingdom' as const,x:o.x+islandStewardPoint.x,z:o.z+islandStewardPoint.z-700};}
export function elderwildInteraction(h:Hero,enemies:Iterable<{x:number;z:number;health:number;trail?:string}>=[]){if(h.health<=0||h.rideMode!=='off')return;const d=islandDevelopment(h),home=elderwildReturnPoint(h);if(home&&Math.hypot(h.x-home.x,h.z-home.z)<=4)return {site:'home',action:'field-return',label:'Unload 18 Brightstone with your Steward'};
 const f=d.adventurersGuild?.frontier,e=d.steward.resourceExpedition,holding=d.steward.raiderStronghold?.holding;if(holding?.builtAt&&Math.hypot(h.x-holding.x,h.z-holding.z-6)<6)return {site:'holding',action:'map',label:'Your Crownroot foothold · Local map'};const site=frontierSites.find(s=>Math.hypot(h.x-s.x,h.z-s.z)<=(s.id==='stonevein'&&e?.returnedAt?40:5));if(!site)return;
 if(site.id==='landing')return {site:site.id,action:f?.sites.includes('landing')?'map':'inspect',label:f?.sites.includes('landing')?'Camp map & return travel':'Read the camp map'};
 if(site.id==='stonevein'){const iron=d.steward.ironExpedition;if(iron&&!iron.collectedAt)return {site:site.id,action:'iron',label:'Pack 9 iron for gathering kits'};if(e?.mode==='player'&&!e.collectedAt)return {site:site.id,action:'resource',label:'Pack 18 Brightstone for home'};if(!e&&!d.townUpgrades?.some(u=>u.target==='stoneworks'))return {site:site.id,action:'field-resource',label:'Pack 18 Brightstone for your kingdom'};return {site:site.id,action:'map',label:e?.collectedAt&&!e.returnedAt?'Stone packed · Return route & map':'Brightstone · Local map'};}
 if(site.id==='fangwood'&&!f?.sites.includes(site.id))return {site:site.id,action:'inspect',label:'Inspect the torn expedition pennant'};
 const fort=d.steward.raiderStronghold;if(site.id==='crownroot'&&fort?.mode==='player'&&fort.acceptedAt&&!fort.collectedAt)return {site:site.id,action:'stronghold',label:'Secure the Raider Captain’s chest'};
 if(f?.opened.includes(site.id))return {site:site.id,action:'map',label:'Cache empty · Local map'};
 const block=frontierCacheGuardBlock(site.id,enemies);return {site:site.id,action:'cache',label:block?'Guarded cache · Defeat its protectors':'Open '+site.name+' cache'};
}
