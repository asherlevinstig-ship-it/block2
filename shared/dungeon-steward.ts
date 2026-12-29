import type {IslandDevelopment} from './island-development';
import {dungeonContractAction} from './dungeon-contract';import {assessQuestRank,kingdomQuestLicence,rankAllows} from './quest-ranks';
/** Bounded safety spending: one 20-gold invitation per 30 minutes, never changing the owner's risk or fees. */
export function advanceDungeonSteward(d:IslandDevelopment,at:number){const g=d.dungeon;if(!d.steward.enabled||!g.open||g.instability<40||g.instability>=100||g.condition<=0||g.break?.phase==='active'||g.break?.phase==='warning'||(g.helpAt??0)>at)return false;
 if(!rankAllows(kingdomQuestLicence(d).rank,assessQuestRank({kind:'dungeon',level:g.level,risk:g.risk}))){g.helpAt=at+1800000;g.helpNote='Dungeon needs help. Lower its risk or raise our kingdom licence to advertise.';return true;}
 g.helpAt=at+1800000;if(!g.advertise){g.advertise=true;g.revision++;}
 if(g.contract?.status==='open'||g.contract?.status==='reserved'){g.helpNote='Visiting adventurers can claim our funded clear bounty.';return true;}
 const r=dungeonContractAction(d,{action:'post-contract',reward:20},at);g.helpNote=r.ok?'I posted a 20-gold clear bounty. Wages and our reserve are protected.':'I advertised for adventurers. No bounty funded: wages and our reserve come first.';return true;
}
