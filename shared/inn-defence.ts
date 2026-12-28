import {recoveredGuardHealth} from './kingdom-guards-model';
import {assessDefencePreparation,defenceCandidates} from './defence-preparation';
import {preparationKey,defencePreparationLabels} from './defence-preparation-model';
import {guardBoardingMilliseconds} from './inn-defence-journey';
import {islandDevelopment,islandCottages,islandHall,type IslandDevelopment} from './island-development';
import {innPoint} from './kingdom-inn';
import {newKingdomInn} from './kingdom-inn-model';
import {kingdomCashPosition} from './kingdom-finance';
import {readCombatLoot} from './combat-loot';
import {snapshotProfile} from './profile';
import {mutuallyAllied} from './kingdom-alliance-model';
import {readyReinforcementGuards,reinforcementDock,startReinforcementReturn,type ReinforcementParty} from './kingdom-reinforcements';
import {deployedGuard,reinforcementPhase,type ReinforcementMission} from './kingdom-reinforcements-model';
import {residentPresent} from './kingdom';
import {hasIslandBuilding} from './island-planning';
import {recordAidTrust} from './kingdom-trade-trust';
import {defenceReward,defenceRequestLife,type InnDefenceContract} from './inn-defence-model';
const fail=(message:string)=>({ok:false as const,message}),title=(p:ReinforcementParty,d:IslandDevelopment)=>d.visitorAccess.name==='Island Kingdom'?(p.hero.name??'Ruler')+' Kingdom':d.visitorAccess.name;
const book=(d:IslandDevelopment)=>(d.inn??=newKingdomInn()).defence??={sequence:0};
function store(h:any,d:IslandDevelopment){const b=readCombatLoot(h.combatLoot);b.island=d;return {...snapshotProfile(h),combatLoot:JSON.stringify(b)};}
const ally=(a:ReinforcementParty,da:IslandDevelopment,b:ReinforcementParty,db:IslandDevelopment)=>mutuallyAllied({id:a.id,alliances:da.alliances},{id:b.id,alliances:db.alliances});
function active(d:IslandDevelopment){const c=d.inn?.defence?.contract;return !!c&&(!['complete','cancelled'].includes(c.state)||d.alliances.reinforcements?.missions.some(m=>m.id===c.mission&&['requested','sent','returning'].includes(m.state)));}
export const contractGuards=defenceCandidates;
function protectedHome(d:IslandDevelopment){return d.raid&&d.raid.phase!=='finished'||d.sieges.incoming&&d.sieges.incoming.outcome==='open';}
function access(a:ReinforcementParty,local:{x:number;z:number}){const d=islandDevelopment(a.hero),p=innPoint(d);return !!p&&Math.min(Math.hypot(local.x-p.x,local.z-p.z),Math.hypot(local.x-islandHall.board.x,local.z-islandHall.board.z))<=4&&a.hero.health>0&&a.hero.rideMode==='off'&&!a.hero.castAt&&!a.hero.woodcutTree;}
export function defenceContractOffers(a:ReinforcementParty,parties:ReinforcementParty[],at:number){
 const d=islandDevelopment(a.hero);if(!d.steward.cards?.includes('strength-protects')||!innPoint(d))return [];
 const alliedIds=new Set(d.alliances.allies.map(a=>a.id));
 return parties.filter(b=>alliedIds.has(b.id)).flatMap(b=>{
  const h=islandDevelopment(b.hero),c=h.inn?.defence?.contract;if(b.id===a.id||!c||c.state!=='posted'||at>=c.expiresAt||!ally(a,d,b,h)||!reinforcementDock(a)||!reinforcementDock(b))return [];
  const preparation=assessDefencePreparation(a,b,at),preparing=!!c.localSupport&&preparation.verdict!=='ready',guard=d.residents.find(w=>w.id===preparation.guard);
  return [{id:c.id,host:b.id,name:c.hostName,reward:defenceReward,expiresAt:c.expiresAt,preparation,guard:guard?.citizen?.name??islandCottages.find(c=>c.id===guard?.id)?.resident??guard?.id,block:preparing?(c.localSupport!.state==='waiting'?'Host Steward is preparing the local guard. '+c.localSupport!.reason:'Team not ready. '+preparation.reason):active(d)?'Finish your current defence contract first.':!d.steward.enabled?'Enable the Steward to arrange the journey.':protectedHome(d)?'Protect your own island before sending guards.':!contractGuards(d,at).length?'Need one ready guard to travel and another equipped guard at home.':''}];
 }).slice(0,4);
}
/** Host escrow and accepted contracts are paired durable changes. No free reward money. */
export async function defenceContractAction(a:ReinforcementParty,b:ReinforcementParty|undefined,p:any,local:{x:number;z:number},locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at=Date.now()){
 if(!access(a,local))return fail('Speak to Dara’s board at your Inn or Town Hall, on foot.');
 if(locks.has(a.key)||b&&locks.has(b.key))return fail('A kingdom is saving. Try again.');locks.add(a.key);if(b)locks.add(b.key);
 try{const d=readCombatLoot(a.hero.combatLoot).island!,s=book(d);let other:IslandDevelopment|undefined,message='';
  if(p.action==='post'){
   if(active(d))return fail('Finish the current defence request or the guard’s return first.');
   if(!d.steward.enabled||!reinforcementDock(a))return fail('Need your Steward and an Airship Dock.');
   const cash=kingdomCashPosition(d);if(cash.available-defenceReward<cash.payroll*2)return fail('Need 24 spare kingdom gold above reserves and two paydays.');if(s.sequence>=1e9)return fail('Defence request limit reached.');
   d.economy.treasury-=defenceReward;d.economy.ledger=[...d.economy.ledger,{at,kind:'development' as const,amount:defenceReward,payer:'Defence contract escrow'}].slice(-96);
   s.contract={id:a.id+':d'+(++s.sequence),host:a.id,hostName:title(a,d),postedAt:at,expiresAt:at+defenceRequestLife,state:'posted',escrow:defenceReward,strikes:0,paid:0,settledAt:0,localSupport:{state:'waiting',block:'resident',reason:'The Steward is preparing a local guard.',at},result:'Waiting for an ally to accept. Reward is held safely.'};d.steward.nextAt=Math.min(d.steward.nextAt,at);message='Defence request posted · 24 gold held for the next raid. Unused reward is refunded.';
  }else if(p.action==='accept'){
   if(!b||a.id===b.id||a.key===b.key)return fail('Choose a neighbouring ally’s request.');other=readCombatLoot(b.hero.combatLoot).island!;const c=other.inn?.defence?.contract;
   if(!c||c.id!==p.id||c.host!==b.id||c.state!=='posted'||at>=c.expiresAt||!ally(a,d,b,other))return fail('This allied request has ended or changed.');
   const offer=defenceContractOffers(a,[b],at)[0];if(!offer||offer.block)return fail(offer?.block??'Need current allied docks and Strength Protects Us.');
   c.preparation=assessDefencePreparation(a,b,at);if(c.preparation.supportRequired)other.steward.nextAt=Math.min(other.steward.nextAt,at);c.donor=a.id;c.donorName=title(a,d);c.acceptedAt=at;c.state='accepted';c.result=c.preparation.verdict==='ready'?'Ready · The Steward will check again at the next raid warning.':defencePreparationLabels[c.preparation.verdict]+' · '+c.preparation.reason+' The Steward will wait.';s.contract=JSON.parse(JSON.stringify(c));message=c.result+' Normal wages continue; another guard stays home.';
  }else if(p.action==='decline'){return {ok:true as const,message:'Not now · No guards or gold committed.'};}
  else if(p.action==='cancel'){
   const c=s.contract;if(!c||c.host!==a.id||c.state!=='posted'||c.id!==p.id)return fail('Only an unaccepted request can be cancelled.');if(d.economy.treasury>4294967295-c.escrow)return fail('Make treasury room for the refund first.');refund(d,c,at,'Request cancelled · Reward refunded.');message=c.result;
  }else return fail('Choose a defence contract action.');
  const x=store(a.hero,d),rows:[string,any][]=[[a.key,x]],y=b&&other?store(b.hero,other):undefined;if(b&&y)rows.push([b.key,y]);await save(rows);a.hero.combatLoot=x.combatLoot;if(b&&y)b.hero.combatLoot=y.combatLoot;return {ok:true as const,message};
 }catch{return fail('Defence changes could not be saved. No guards, gold or requests changed.');}finally{locks.delete(a.key);if(b)locks.delete(b.key);}
}
function refund(d:IslandDevelopment,c:InnDefenceContract,at:number,result:string){if(c.escrow){d.economy.treasury+=c.escrow;d.economy.ledger=[...d.economy.ledger,{at,kind:'defence-refund' as const,amount:c.escrow,payer:'Unused defence escrow'}].slice(-96);}c.escrow=0;c.state='cancelled';c.settledAt=at;c.result=result;}
function mirror(d:IslandDevelopment,m:ReinforcementMission){const r=d.alliances.reinforcements??={sequence:0,missions:[]};const other=r.missions.filter(v=>v.id!==m.id),active=other.filter(v=>['requested','sent','returning'].includes(v.state)),history=other.filter(v=>!['requested','sent','returning'].includes(v.state)),count=Math.max(0,7-active.length);r.missions=[...(count?history.slice(-count):[]),...active,JSON.parse(JSON.stringify(m))];}
/** Called only after a server-owned guard hit actually reduced a raid enemy's health. */
export function recordContractStrike(host:IslandDevelopment,donor:IslandDevelopment,m:ReinforcementMission,at:number){
 const c=host.inn?.defence?.contract,other=donor.inn?.defence?.contract;
 if(!c||!other||other.id!==c.id||c.state!=='deployed'||c.id!==m.contract||c.mission!==m.id||c.raid!==m.raid||c.donor!==m.donor||host.raid?.id!==m.raid||m.state!=='sent'||at<m.arriveAt||at>=m.expiresAt)return false;
 c.strikes=Math.min(1000000,c.strikes+1);other.strikes=c.strikes;return true;
}
function returnGuard(donor:ReinforcementParty,d:IslandDevelopment,host:IslandDevelopment,c:InnDefenceContract,at:number){const m=d.alliances.reinforcements?.missions.find(m=>m.id===c.mission);if(!m||m.state!=='sent')return;const home=reinforcementDock(donor)??m.from;const back=startReinforcementReturn(m,at,home);mirror(d,back);mirror(host,back);}
/** Advances only saved requests, bounded and offline-safe; payroll stays on ordinary resident clocks. */
export async function advanceDefenceContracts(parties:ReinforcementParty[],locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at=Date.now(),limit=8){let processed=0,failed=0;
 for(const host of parties){if(processed>=limit)break;if(!host.hero.combatLoot?.includes('\"defence\"'))continue;const initial=islandDevelopment(host.hero).inn?.defence?.contract;if(!initial||initial.host!==host.id||['complete','cancelled'].includes(initial.state))continue;const donor=initial.donor?parties.find(p=>p.id===initial.donor):undefined;if(locks.has(host.key)||donor&&locks.has(donor.key))continue;locks.add(host.key);if(donor)locks.add(donor.key);processed++;
  try{const h=readCombatLoot(host.hero.combatLoot).island!,c=h.inn!.defence!.contract!,d=donor?readCombatLoot(donor.hero.combatLoot).island!:undefined;let changed=false;
   const valid=!!donor&&!!d&&ally(host,h,donor,d)&&!!innPoint(h)&&!!reinforcementDock(host)&&!!reinforcementDock(donor);
   if(c.state==='accepted'&&valid&&d&&donor){if(JSON.stringify(c.localSupport)!==JSON.stringify(d.inn?.defence?.contract?.localSupport))changed=true;const preparation=assessDefencePreparation(donor,host,at);if(preparationKey(preparation)!==preparationKey(c.preparation)){if(preparation.supportRequired&&!c.preparation?.supportRequired)h.steward.nextAt=Math.min(h.steward.nextAt,at);c.preparation=preparation;c.result=preparation.verdict==='ready'?'Ready · Waiting for a raid warning.':c.localSupport?.state==='waiting'?'Need support · '+c.localSupport.reason:defencePreparationLabels[preparation.verdict]+' · '+preparation.reason+' The Steward will wait.';changed=true;}}
   if(c.state==='posted'&&at>=c.expiresAt||c.state==='accepted'&&(!valid||at>=c.expiresAt)){
    if(h.economy.treasury<=4294967295-c.escrow){refund(h,c,at,'No defence deployment completed · Reward refunded.');changed=true;}
   }else if(c.state==='accepted'&&valid&&d&&donor&&h.raid&&['approach','landing','rallying'].includes(h.raid.phase)){
    const guard=d.residents.find(w=>w.id===c.preparation?.guard),r=d.alliances.reinforcements??={owner:donor.id,sequence:0,missions:[]};
    if(c.preparation?.verdict==='ready'&&guard&&d.steward.enabled&&!protectedHome(d)&&!r.missions.some(m=>['requested','sent','returning'].includes(m.state))&&r.missions.filter(m=>['requested','sent','returning'].includes(m.state)).length<8){
     const hr=h.alliances.reinforcements??={owner:host.id,sequence:0,missions:[]};if(hr.sequence<1e9&&hr.missions.filter(m=>['requested','sent','returning'].includes(m.state)).length<8){
      const from=reinforcementDock(donor)!,to=reinforcementDock(host)!,departAt=at+guardBoardingMilliseconds(d,from,donor.slot),duration=Math.max(30000,Math.min(180000,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/4*1000)));
      c.preparation=assessDefencePreparation(donor,host,at);const m:ReinforcementMission={id:host.id+':r'+(++hr.sequence),token:h.alliances.allies.find(a=>a.id===donor.id)!.token,siege:host.id+':'+Math.max(1,hr.sequence),raid:h.raid.id,contract:c.id,host:host.id,donor:donor.id,hostName:c.hostName,donorName:c.donorName!,requestedAt:at,expiresAt:at+15*60000,state:'sent',guards:[{resident:guard.id,assignedAt:guard.assignedAt}],from,to,departAt,arriveAt:departAt+duration};r.owner=donor.id;mirror(d,m);mirror(h,m);c.mission=m.id;c.raid=h.raid.id;c.state='deployed';c.result=c.localSupport?.state==='ready'?'Local guard ready — '+(guard.citizen?.name??islandCottages.find(w=>w.id===guard.id)?.resident??guard.id)+' is on the way.':(guard.citizen?.name??guard.id)+' is travelling to '+c.hostName+'.';changed=true;
     }
    }
   }else if(c.state==='deployed'&&!donor){if(h.economy.treasury<=4294967295-c.escrow){refund(h,c,at,'Defending kingdom unavailable · Reward refunded.');changed=true;}}else if((c.state==='deployed'||c.state==='payment-pending')&&d&&donor){
    const raid=h.raid,m=d.alliances.reinforcements?.missions.find(m=>m.id===c.mission),ended=!valid||!raid||raid.id!==c.raid||raid.phase==='finished'||!m||at>=m.expiresAt||m.state==='returning'||m.state==='returned';
    if(ended){if(!c.guards)c.guards=m?.guards.flatMap(g=>{const w=d.residents.find(w=>w.id===g.resident&&w.assignedAt===g.assignedAt);return w?.guard?[{resident:w.id,name:w.citizen?.name??islandCottages.find(c=>c.id===w.id)?.resident??w.id,health:recoveredGuardHealth(w.guard,at)}]:[];});if(!c.raidResult&&raid&&raid.id===c.raid&&raid.phase==='finished')c.raidResult={lostWood:raid.lostWood,lostStone:raid.lostStone,recoveredWood:raid.report?.recoveredWood??0,recoveredStone:raid.report?.recoveredStone??0,sheltered:raid.report?.sheltered??0};const won=c.state==='payment-pending'||!!valid&&!!raid&&raid.id===c.raid&&raid.phase==='finished'&&!raid.report?.cancelled&&!raid.lostWood&&!raid.lostStone&&c.strikes>0;
     returnGuard(donor,d,h,c,at);changed=true;
     if(won){if(d.economy.treasury<=4294967295-c.escrow){const paid=c.escrow;d.economy.treasury+=paid;c.paid=paid;c.escrow=0;c.state='complete';c.settledAt=at;c.result='Raid defended · '+c.strikes+' allied hits · '+paid+' gold earned · Guard returning home.';d.economy.ledger=[...d.economy.ledger,{at,kind:'allied-service' as const,amount:paid,payer:c.hostName}].slice(-96);recordAidTrust(h,donor.id,title(donor,d),'defended',at);recordAidTrust(d,host.id,title(host,h),'defended',at);}else {c.state='payment-pending';c.result='Raid defended · Reward held until your treasury has room.';}}
     else if(h.economy.treasury<=4294967295-c.escrow)refund(h,c,at,'Contract ended without a qualifying defence · Reward refunded · Guard returning.');
    }
   }
   if(changed){if(d)book(d).contract=JSON.parse(JSON.stringify(c));const x=store(host.hero,h),rows:[string,any][]=[[host.key,x]],y=donor&&d?store(donor.hero,d):undefined;if(donor&&y)rows.push([donor.key,y]);await save(rows);host.hero.combatLoot=x.combatLoot;if(donor&&y)donor.hero.combatLoot=y.combatLoot;}
  }catch{failed++;}finally{locks.delete(host.key);if(donor)locks.delete(donor.key);}
 }return {processed,failed};
}
