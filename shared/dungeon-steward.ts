import {dungeonManagementChoice,dungeonManagementNote} from './dungeon-management-model';
import {dungeonRisks} from './kingdom-dungeon-model';
import {dungeonRoomReason} from './dungeon-room-plan';
import {dungeonFinaleReason} from './dungeon-finale';
import {advanceDungeonBreak} from './dungeon-threat-model';
import {publicResidentWage} from './resident-wages-model';
import {householdPayroll} from './citizen-workforce-model';
import type {IslandDevelopment} from './island-development';
import {dungeonContractAction} from './dungeon-contract';import {assessQuestRank,kingdomQuestLicence,rankAllows} from './quest-ranks';
/** Bounded safety spending: one 20-gold invitation per 30 minutes, never changing the owner's risk or fees. */
function advanceLegacyDungeonSteward(d:IslandDevelopment,at:number){const g=d.dungeon;if(!d.steward.enabled||!g.open||g.instability<40||g.instability>=100||g.condition<=0||g.break?.phase==='active'||g.break?.phase==='warning'||(g.helpAt??0)>at)return false;
 if(!rankAllows(kingdomQuestLicence(d).rank,assessQuestRank({kind:'dungeon',level:g.level,risk:g.risk}))){g.helpAt=at+1800000;g.helpNote='Dungeon needs help. Lower its risk or raise our kingdom licence to advertise.';return true;}
 g.helpAt=at+1800000;if(!g.advertise){g.advertise=true;g.revision++;}
 if(g.contract?.status==='open'||g.contract?.status==='reserved'){g.helpNote='Visiting adventurers can claim our funded clear bounty.';return true;}
 const r=dungeonContractAction(d,{action:'post-contract',reward:20},at);g.helpNote=r.ok?'I posted a 20-gold clear bounty. Wages and our reserve are protected.':'I advertised for adventurers. No bounty funded: wages and our reserve come first.';return true;
}

/** Protect reserve, arrears, accrued pay and two payrolls before discretionary dungeon spending. */
export function dungeonStewardFreeGold(d:IslandDevelopment){const owed=d.residents.reduce((n,w)=>n+w.arrears+Math.ceil(w.wageAccrued),0),payroll=d.residents.reduce((n,w)=>n+publicResidentWage(d,w),0)+householdPayroll(d.population.citizens);return Math.max(0,d.economy.treasury-d.steward.reserve-owed-payroll*2);}
export function advanceDungeonSteward(d:IslandDevelopment,at:number){
 const g=d.dungeon,m=g.management;if(!m)return advanceLegacyDungeonSteward(d,at);if(!m.enabled||!d.steward.enabled)return false;
 const p=dungeonManagementChoice(m,d.steward.cards).priority,note=(text:string)=>dungeonManagementNote(g,at,text);let changed=false;
 const close=(text:string)=>{if(g.open){g.open=false;g.revision++;changed=true;}m.held=true;note(text);};
 if(g.break?.phase==='active'){if(g.open)close('I closed entries. Guards must stop the active dungeon break.');return changed;}
 if(!g.open&&!m.held&&g.break?.phase!=='warning')return false;
 let licenceBlocked=false;let risk=dungeonRisks.find(r=>r.id===g.risk)!,buffer=()=>risk.upkeep+2+g.level+dungeonRisks.indexOf(risk)*2;
 if(g.open&&(g.instability>=p.close||g.condition<25))close('I paused new entries before containment failed. Current expeditions can finish.');
 if(g.open&&dungeonStewardFreeGold(d)<buffer())close('I paused entries to protect wages and the treasury reserve.');
 if(at<m.nextAt)return changed;m.nextAt=at+300000;
 if(g.break?.phase==='warning'&&g.open)m.held=true;
 if(p.id!=='safe'){
  const target=p.id==='welcome'?'controlled':'adventurous';
  if(rankAllows(kingdomQuestLicence(d).rank,assessQuestRank({kind:'dungeon',level:g.level,risk:target}))||target==='controlled'){
   const next=dungeonRisks.find(r=>r.id===target)!,fee=Math.min(p.id==='welcome'?5:10,2+g.level+dungeonRisks.indexOf(next)*2);
   if(g.risk!==target||g.fee!==fee){g.risk=target;g.fee=fee;g.revision++;note('I set '+p.name.toLowerCase()+': '+next.name.toLowerCase()+' risk and '+fee+' gold entry. Existing runs keep their terms.');}
  }else {licenceBlocked=true;note('Our licence cannot advertise the treasure setting yet. I kept the current risk.');}
 }
 risk=dungeonRisks.find(r=>r.id===g.risk)!;
 let repaired=0;
 for(let i=0;i<2&&(g.instability>=p.repair||g.condition<p.condition||g.break?.phase==='warning');i++){
  if(d.stone<2||dungeonStewardFreeGold(d)<10+buffer())break;
  d.economy.treasury-=10;d.stone-=2;g.costs+=10;g.condition=Math.min(100,g.condition+25);g.instability=Math.max(0,g.instability-20);repaired++;advanceDungeonBreak(g,at,false);
 }
 if(repaired)note('I repaired containment: '+repaired*10+' kingdom gold and '+repaired*2+' stone. Wages and reserve stayed safe.');
 if(m.held){
  const route=dungeonRoomReason(g.rooms)||dungeonFinaleReason(g.finale,g.layout);
  if(!route&&g.instability<=p.resume&&g.condition>=p.condition&&g.break?.phase!=='warning'&&dungeonStewardFreeGold(d)>=buffer()){
   g.open=true;delete m.held;g.revision++;note('Containment is safe and funded. I reopened entries after maintenance.');
  }else{note(route?'Entries stay paused. '+route:d.stone<2?'Entries stay paused. I need 2 stone for containment repairs.':dungeonStewardFreeGold(d)<10+buffer()?'Entries stay paused. Repairs must leave wages and reserve safe.':'Entries stay paused. I will check containment again next shift.');return true;}
 }
 if(licenceBlocked){note('Our licence cannot advertise the treasure setting yet. I kept the current risk.');return true;}
 if(g.open&&(p.id!=='safe'||g.instability>=40)){
  if(!rankAllows(kingdomQuestLicence(d).rank,assessQuestRank({kind:'dungeon',level:g.level,risk:g.risk}))){note('Our kingdom licence must improve before I can advertise this dungeon.');return true;}
  if(!g.advertise){g.advertise=true;g.revision++;note('I advertised our dungeon for visiting adventurers.');}
  if(g.instability>=40&&(g.helpAt??0)<=at){g.helpAt=at+1800000;
   if(g.contract?.status!=='open'&&g.contract?.status!=='reserved'&&dungeonStewardFreeGold(d)>=20+buffer()){
    const r=dungeonContractAction(d,{action:'post-contract',reward:20},at);if(r.ok)note('I funded one 20-gold clear invitation. Wages and reserve stayed safe.');
   }
  }
 }
 if(!m.events.length)note('I am watching the gate. Your rooms, monsters and finale stay as you designed them.');
 return true;
}
