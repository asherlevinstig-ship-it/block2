import {roamingAction} from './elderwild-roaming';
import {findPlayerExpeditionSupplies} from './familiar-expedition';
import {familiarExpeditionCargo} from './familiar-expedition-model';
import {deliverResourceExpedition,advanceResourceExpedition} from './resource-expedition';
import {kingdomOrigin} from './kingdom-atlas';
import {dragonEggPlayerAction} from './dragon-nursery';
import {ironreachPlayerAction} from './ironreach';
import {collectStronghold,strongholdGuardBlock} from './raider-stronghold';
import {placeMiningOutpost} from './mining-outpost';
import {elderwild,frontierCamp,frontierSites,frontierCacheRewards,frontierCacheGuardBlock} from './frontier-model';
import {islandDevelopment,islandStewardPoint,hallBuilt} from './island-development';
import {readCombatLoot} from './combat-loot';
export function frontierPlayerAction(h:any,p:any,enemies:Iterable<{x:number;z:number;health:number;trail?:string}>,at:number,otherCamps:{x:number;z:number}[]=[]){
 if(p?.action==='wild-survey'||p?.action==='wild-gather')return roamingAction(h,p,enemies,at);
 if(p?.action==='field-return'){const d=islandDevelopment(h),o=kingdomOrigin(d.worldSlot??0),e=d.steward.resourceExpedition;if(h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||!hallBuilt(d)||Math.hypot(h.x-o.x-islandStewardPoint.x,h.z-o.z-islandStewardPoint.z+700)>4)return {ok:false,message:'Return on foot to your own Steward with the Brightstone cargo.'};const supplement=!!e?.returnedAt;if((e?.searchMode??e?.mode)!=='player'||!deliverResourceExpedition(d,at))return {ok:false,message:'No Brightstone cargo to unload. Each shipment is received once.'};advanceResourceExpedition(d,at);const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:(supplement?'Familiar supplies home! ':'18 Brightstone home! ')+ ' Your Steward will arrange the Quarry Yard when its workshop, supplies and budget are ready.'};}
 if(p?.action==='dragon-egg'){const d=islandDevelopment(h),r=dragonEggPlayerAction(h,d,enemies,at);if(r.ok){const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);}return r;}
 if(p?.site==='ironreach')return ironreachPlayerAction(h,p,enemies,at);
 const fail=(message:string)=>({ok:false,message}),site=frontierSites.find(s=>s.id===p?.site);
 if(!site||h.health<=0||h.rideMode!=='off'||h.castAt||h.woodcutTree||Math.hypot(h.x-site.x,h.z-site.z)>(p.action==='outpost-place'?40:5))return fail('Approach the frontier landmark on foot, clear of other activities.');
 const d=islandDevelopment(h),g=d.adventurersGuild??={sequence:0,members:[],history:[],scrap:0,discoveries:[]},f=g.frontier??={chartedAt:0,sites:[],opened:[],trips:[]};
 if(p.action==='familiar-find'){if(site.id!=='stonevein'||!findPlayerExpeditionSupplies(h,d,at))return fail('Bring your rested fox, boar or stag to the packed Brightstone shipment. One find per expedition.');const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:familiarExpeditionCargo(d.steward.resourceExpedition!.familiar!)+'. Packed for home.'};}
 if(p.action==='outpost-place'){if(site.id!=='stonevein')return fail('Choose a spot near Brightstone Quarry.');const result=placeMiningOutpost(d,h,p,otherCamps,at);if(result.ok){const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);}return result;}
 if(p.action==='stronghold'){const e=d.steward.raiderStronghold;if(site.id!=='crownroot'||!e?.acceptedAt||e.mode!=='player'||e.collectedAt)return fail('Accept Go myself with your Steward before securing this one-time stronghold cargo.');const block=strongholdGuardBlock(enemies);if(block)return fail(block);if(!collectStronghold(d,at))return fail('This stronghold cargo is already secured.');const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:'Captain defeated · Raids suppressed for 6 hours. Bring 75 gold, 9 iron and the Watchtower blueprint home to your Steward.'};}
 if(p.action==='iron'){
  const e=d.steward.ironExpedition;
  if(site.id!=='stonevein'||!e||e.collectedAt||at<e.acceptedAt)return fail('Accept the iron expedition with your Steward first. This shipment can only be recovered once.');
  e.collectedAt=at;f.chartedAt||=at;if(!f.sites.includes(site.id))f.sites.push(site.id);
  const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:'9 iron secured! Return home and unload with your Steward.'};
 }
 if(p.action==='field-resource'){
  if(site.id!=='stonevein'||!hallBuilt(d))return fail('Approach Brightstone Quarry with a completed Town Hall at home.');
  if(d.steward.resourceExpedition||d.townUpgrades?.some(u=>u.target==='stoneworks'))return fail('Your kingdom already has this expedition or Quarry Yard improvement.');
  d.steward.resourceExpedition={mode:'player',acceptedAt:at,collectedAt:at,returnedAt:0,commissionedAt:0,completedAt:0};f.chartedAt||=at;if(!f.sites.includes(site.id))f.sites.push(site.id);
  findPlayerExpeditionSupplies(h,d,at);const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:(d.steward.resourceExpedition?.familiar?familiarExpeditionCargo(d.steward.resourceExpedition.familiar)+'. ':'')+'18 Brightstone packed! Your Steward is marked at home. Return and press E to unload.'};
 }
 if(p.action==='resource'){
  const e=d.steward.resourceExpedition;
  if(site.id!=='stonevein'||!e||e.mode!=='player'||e.collectedAt)return fail('Accept this expedition with your Steward first. Each kingdom can recover this shipment once.');
  e.collectedAt=at;f.chartedAt||=at;if(!f.sites.includes(site.id))f.sites.push(site.id);
  findPlayerExpeditionSupplies(h,d,at);const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:(d.steward.resourceExpedition?.familiar?familiarExpeditionCargo(d.steward.resourceExpedition.familiar)+'. ':'')+'18 Brightstone secured! Return to your own kingdom and unload with your Steward.'};
 }
 if(p.action==='inspect'){
  f.chartedAt||=at;for(const id of site.id==='landing'?['landing','fangwood']:[site.id]){const known=frontierSites.find(s=>s.id===id)!;if(!f.sites.includes(known.id))f.sites.push(known.id);}
  if(site.id==='fangwood'&&f.acceptedAt)f.clueAt||=at;
  const b=readCombatLoot(h.combatLoot);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:site.id==='landing'?'Elderwild Landing charted. The return airship and Fangwood trail are marked.':site.id==='fangwood'&&f.acceptedAt?'A torn expedition pennant points south-east to Old Watch. Recover the cache guarded at the ruined tower.':site.name+' added to your frontier chart.'};
 }
 if(p.action!=='cache'||!['fangwood','old-watch','crownroot'].includes(site.id))return fail('Choose a landmark or a guarded cache.');
 if(f.opened.includes(site.id))return fail('You have already claimed this personal frontier cache.');
 const block=frontierCacheGuardBlock(site.id,enemies);if(block)return fail(block);
 const b=readCombatLoot(h.combatLoot),{gold,scrap,leather,sabre}=frontierCacheRewards[site.id as keyof typeof frontierCacheRewards];
 if(h.gold>65535-gold||b.bag.scrap>65535-scrap||b.bag.leather>65535-leather||b.bag.sabre>65535-sabre)return fail('Make room for the cache rewards first.');
 h.gold+=gold;b.bag.scrap+=scrap;b.bag.leather+=leather;b.bag.sabre+=sabre;f.opened.push(site.id);f.chartedAt||=at;if(!f.sites.includes(site.id))f.sites.push(site.id);b.island=d;h.combatLoot=JSON.stringify(b);return {ok:true,message:site.name+' cache: +'+gold+' gold'+(scrap?', +'+scrap+' Iron Scrap':'')+', +'+leather+' Cured Leather'+(sabre?' and a Salvaged Sabre.':'.')};
}
