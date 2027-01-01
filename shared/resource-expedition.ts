import {familiarExpeditionAmount,familiarExpeditionCargo,familiarExpeditionFinds} from './familiar-expedition-model';
import type {IslandDevelopment} from './island-development';
import {hasIslandBuilding} from './island-planning';
import {commissionTownUpgrade} from './town-upgrades';
import {townUpgradeComplete,townUpgradeRecipe} from './town-upgrades-model';
import {resourceExpeditionStone} from './resource-expedition-model';

/** Cargo enters kingdom stock once, only after its owner or booked ship returns. */
export function deliverResourceExpedition(d:IslandDevelopment,at:number){
 const e=d.steward.resourceExpedition;
 if(!e?.collectedAt||e.returnedAt&&(!e.familiar||e.familiar.returnedAt))return false;
 const f=e.familiar&&!e.familiar.returnedAt?e.familiar:undefined,base=e.returnedAt?0:resourceExpeditionStone,extra=f?familiarExpeditionAmount(f):0,stone=f?.kind==='fox'?extra:0,wood=f?.kind==='boar'?extra:0,herbs=f?.kind==='stag'?extra:0;
 if(d.stone>4294967295-base-stone||d.industry.heartwood>4294967295-wood||d.survey.medicinal>4294967295-herbs)return false;
 d.stone+=base+stone;d.industry.heartwood+=wood;d.survey.medicinal+=herbs;e.returnedAt||=at;if(f)f.returnedAt=at;d.steward.nextAt=at;return true;
}
export function advanceResourceExpedition(d:IslandDevelopment,at:number){
 const e=d.steward.resourceExpedition;if(!e?.returnedAt)return false;
 const u=d.townUpgrades?.find(u=>u.target==='stoneworks');
 if(u){e.commissionedAt||=u.startedAt;if(townUpgradeComplete(d,'stoneworks')){e.completedAt||=u.completedAt;}return true;}
 if(!d.steward.enabled||!hasIslandBuilding(d,'stoneworks')||d.meals<2||d.stone<18)return false;
 const result=commissionTownUpgrade(d,'stoneworks',at);if(result.ok){e.commissionedAt=at;d.steward.status='Brightstone returned! Builders are improving the Quarry Yard.';return true;}return false;
}
export function resourceExpeditionView(d:IslandDevelopment){
 const e=d.steward.resourceExpedition,u=d.townUpgrades?.find(u=>u.target==='stoneworks'),r=townUpgradeRecipe('quarry-yard')!;
 const complete=townUpgradeComplete(d,'stoneworks');
 const status=e?.searchAt&&!e.familiar?.returnedAt?(e.searchMode==='player'?'Take a familiar to Brightstone. Search the shipment, then bring its find home.':e.searchMission&&d.adventurersGuild?.mission?.id===e.searchMission?'Familiar supply run · '+d.adventurersGuild.mission.phase:'Choose a ready adventurer with a fox, boar or stag at your Guild.'):e?.familiar?.returnedAt&&!e.familiar.usedAt&&complete?'Builders will install '+familiarExpeditionFinds[e.familiar.kind].feature+' using its 2 reserved '+familiarExpeditionFinds[e.familiar.kind].part+'.':!e?'Find rich stone on Elderwild. Bring back 18 stone for a better Quarry Yard.':!e.returnedAt?e.mode==='player'?(e.collectedAt?'Stone recovered! Return to your kingdom and unload it here.':'Take the airship to Elderwild. Follow the southern trail to Brightstone Quarry.'):e.mission&&d.adventurersGuild?.mission?.id===e.mission?'Adventurer travelling · '+d.adventurersGuild?.mission?.phase:'Choose a ready Novice at your Guild.':complete?'Quarry Yard complete! Residents gather +1 base stone per extraction.':u?'Builders: '+u.wood+'/'+r.wood+' timber · '+u.stone+'/'+r.stone+' stone · '+u.work+'/'+r.work+' work':!hasIslandBuilding(d,'stoneworks')?'18 stone home. Place a Stone Workshop to use it.':d.hall.tier<2?'18 stone home. Upgrade your Town Hall to Tier 2.':!d.steward.enabled?'18 stone home. Resume your Steward to begin the upgrade.':'18 stone home. Saving 30 gold above wages and reserves; builders need 12 timber.';
 const finding=e?.familiar,findStatus=finding?familiarExpeditionCargo(finding)+(finding.usedAt?' → '+familiarExpeditionFinds[finding.kind].feature+' built.':finding.returnedAt?' → 2 '+familiarExpeditionFinds[finding.kind].part+' reserved for the Quarry Yard.':' → Packed for the return airship.'):'Bring a fox, boar or stag to find extra supplies. Wolves protect their owner if monsters attack.';
 return {status,findStatus,complete,progress:u?Math.min(1,(u.wood+u.stone+u.work)/(r.wood+r.stone+r.work)):undefined};
}

export function resourceExpeditionGuildReady(d:IslandDevelopment){const e=d.steward.resourceExpedition;return !!e&&(e.searchMode??e.mode)==='guild'&&(e.searchAt?!e.familiar&&!e.searchMission:!e.returnedAt&&!e.mission);}
