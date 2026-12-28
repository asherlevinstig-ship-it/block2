import {prepareDefenceCoverage} from './test-defence-coverage';
import {prepareLocalSupportSites} from './test-local-support-setup';
import {hasIslandBuilding} from '../shared/island-planning';
import {readFile,writeFile,mkdir,appendFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {dataDirectory} from './data-directory';
import {snapshotProfile} from '../shared/profile';
import {islandDevelopment,islandHall} from '../shared/island-development';
import {applyAllianceAction} from '../shared/kingdom-alliances';
import {mutuallyAllied} from '../shared/kingdom-alliance-model';
import {defenceContractAction,contractGuards} from '../shared/inn-defence';
import type {ReinforcementParty} from '../shared/kingdom-reinforcements';
export const defenceTestId='218c61e66f18a5b0788f24f6',defenceHostId='07d908ab7a0505f06a6b5d0b';
const marker='test-covered-defence-20261228',deadline=Date.UTC(2026,11,28,4),local={x:islandHall.board.x,z:islandHall.board.z};
let finished=false,lastMessage='';
function note(message:string){if(message===lastMessage)return;lastMessage=message;console.log('TEST_DEFENCE_REHEARSAL',JSON.stringify({at:Date.now(),message}));}
/** User-requested, exact two-kingdom setup. No resources, jobs, damage or rewards are granted. */
export async function advanceTestDefenceRehearsal(parties:ReinforcementParty[],locks:Set<string>,save:(rows:[string,any][])=>Promise<unknown>,at:number){
 if(finished||at>=deadline)return;const donor=parties.find(p=>p.id===defenceTestId),host=parties.find(p=>p.id===defenceHostId);if(!donor||!host||locks.has(donor.key)||locks.has(host.key))return;
 try{
  try{const done=JSON.parse(await readFile(resolve(dataDirectory,marker+'.done.json'),'utf8'));if(done.id===defenceTestId){finished=true;return;}}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
  await mkdir(dataDirectory,{recursive:true});
  try{await writeFile(resolve(dataDirectory,marker+'.backup.json'),JSON.stringify({at,profiles:[[donor.key,snapshotProfile(donor.hero)],[host.key,snapshotProfile(host.hero)]]}),{flag:'wx'});}catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;}
  const d=islandDevelopment(donor.hero),h=islandDevelopment(host.hero);
  if(!hasIslandBuilding(h,'guard-post')||!hasIslandBuilding(h,'blacksmith')||!h.cottages[3].builtAt||!h.cottages[4].builtAt){locks.add(host.key);try{const setup=prepareLocalSupportSites(snapshotProfile(host.hero),at);await save([[host.key,setup.profile]]);host.hero.combatLoot=setup.profile.combatLoot;host.hero.wood=setup.profile.wood;note(setup.added.join(' '));}finally{locks.delete(host.key);}return;}
  if(!h.raid||h.raid.phase==='finished'){const coverage=prepareDefenceCoverage(snapshotProfile(host.hero),at);if(coverage.changed){locks.add(host.key);try{await save([[host.key,coverage.profile]]);host.hero.combatLoot=coverage.profile.combatLoot;note('Guard Post relocated through normal layout rules to cover resource stores: '+JSON.stringify(coverage.site));}finally{locks.delete(host.key);}return;}}
  if(!mutuallyAllied({id:donor.id,alliances:d.alliances},{id:host.id,alliances:h.alliances})){
   const da=d.alliances.allies.find(a=>a.id===host.id),ha=h.alliances.allies.find(a=>a.id===donor.id);
   if((da||ha)&&d.alliances.allies.every(a=>a.id===host.id)&&h.alliances.allies.every(a=>a.id===donor.id)&&(!da||!ha||da.token===ha.token)){
    locks.add(donor.key);locks.add(host.key);try{const a={...snapshotProfile(donor.hero)},b={...snapshotProfile(host.hero)};const ad=islandDevelopment(a as any),bd=islandDevelopment(b as any),member=da??ha!;
     if(!da)ad.alliances.allies.push({id:host.id,name:h.visitorAccess.name,since:member.since,token:member.token});if(!ha)bd.alliances.allies.push({id:donor.id,name:d.visitorAccess.name,since:member.since,token:member.token});
     const ab=JSON.parse(String(a.combatLoot)),bb=JSON.parse(String(b.combatLoot));ab.island=ad;bb.island=bd;a.combatLoot=JSON.stringify(ab);b.combatLoot=JSON.stringify(bb);await save([[donor.key,a],[host.key,b]]);donor.hero.combatLoot=a.combatLoot;host.hero.combatLoot=b.combatLoot;note('Reconciled the authorized alliance after a rolling-process save.');
    }finally{locks.delete(donor.key);locks.delete(host.key);}return;
   }
   if(d.alliances.allies.length||h.alliances.allies.length){note('Setup paused: preserve existing alliances.');return;}
   locks.add(donor.key);locks.add(host.key);
   try{const a:ReinforcementParty={...donor,hero:{...snapshotProfile(donor.hero),health:100,rideMode:'off',castAt:0,woodcutTree:''}},b:ReinforcementParty={...host,hero:{...snapshotProfile(host.hero),health:100,rideMode:'off',castAt:0,woodcutTree:''}};
    let result=applyAllianceAction(b,a,{action:'invite'},local,at);if(!result.ok){note(result.message);return;}
    const token=islandDevelopment(a.hero).alliances.invitations.find(i=>i.id===host.id)?.token;
    result=applyAllianceAction(a,b,{action:'accept',token},local,at+1);if(!result.ok){note(result.message);return;}
    const x={...snapshotProfile(donor.hero),combatLoot:a.hero.combatLoot},y={...snapshotProfile(host.hero),combatLoot:b.hero.combatLoot};await save([[donor.key,x],[host.key,y]]);donor.hero.combatLoot=x.combatLoot;host.hero.combatLoot=y.combatLoot;note('Test and Hall Growth Trial allied through normal invite and acceptance.');
   }finally{locks.delete(donor.key);locks.delete(host.key);}return;
  }
  const contract=h.inn?.defence?.contract;
  if(!contract||['cancelled','complete'].includes(contract.state)){
   if(!contractGuards(d,at).some(w=>w.id==='willow')){note('Waiting for Mara’s normal ready guard shift; no jobs, shifts or health changed.');return;}
   if(contract){const old=d.alliances.reinforcements?.missions.find(m=>m.id===contract.mission);if(old&&old.state!=='returned'){note('Waiting for the first guard to return before the ready-before-raid test.');return;}}
   const actor={...host,hero:{...snapshotProfile(host.hero),combatLoot:host.hero.combatLoot,health:host.hero.health,rideMode:'off',castAt:0,woodcutTree:''}};
   const result=await defenceContractAction(actor,undefined,{action:'post'},local,locks,save,at);if(result.ok)host.hero.combatLoot=actor.hero.combatLoot;note(result.message);return;
  }
  if(contract.state==='posted'){
   const actor={...donor,hero:{...snapshotProfile(donor.hero),combatLoot:donor.hero.combatLoot,health:donor.hero.health,rideMode:'off',castAt:0,woodcutTree:''}};
   const result=await defenceContractAction(actor,host,{action:'accept',id:contract.id},local,locks,save,at);if(result.ok)donor.hero.combatLoot=actor.hero.combatLoot;note(result.message);if(!result.ok)return;
  }
  const c=islandDevelopment(donor.hero).inn?.defence?.contract;
  if(c?.host===host.id&&['accepted','deployed'].includes(c.state)){if(c.state==='accepted'&&c.preparation?.verdict!=='ready'){note('Waiting for the host Steward to prepare local support and for a Ready travelling guard.');return;}const current=islandDevelopment(host.hero);if(c.state==='accepted'&&current.raid?.phase==='finished'&&current.raid.nextAt>at){locks.add(host.key);try{const saved=snapshotProfile(host.hero),b=JSON.parse(String(saved.combatLoot));current.raid.nextAt=at;b.island=current;saved.combatLoot=JSON.stringify(b);await save([[host.key,saved]]);host.hero.combatLoot=saved.combatLoot;}finally{locks.delete(host.key);}}await writeFile(resolve(dataDirectory,marker+'.done.json'),JSON.stringify({id:donor.id,host:host.id,at,contract:c.id}));finished=true;note('Funded contract accepted. Normal raid, guard, payroll and transport clocks own the rest.');}
 }catch(e){note('Setup retry: '+(e as Error).message);}
}

let nextObservation=0,lastObservation='';
/** Read-only, bounded server evidence for this requested live journey. */
export function observeTestDefenceJourney(parties:ReinforcementParty[],actors:Map<string,any>,at:number){
 if(at>=deadline||at<nextObservation)return;nextObservation=at+2000;
 const donor=parties.find(p=>p.id===defenceTestId),host=parties.find(p=>p.id===defenceHostId);if(!donor||!host)return;
 const d=islandDevelopment(donor.hero),h=islandDevelopment(host.hero),c=d.inn?.defence?.contract;if(c?.host!==host.id)return;
 const m=d.alliances.reinforcements?.missions.find(m=>m.id===c.mission);if(m?.state==='returned'&&at-m.arriveAt>60000)return;
 const guards=[...actors.values()].filter(a=>a.kingdom===donor.id&&m?.guards.some(g=>g.resident===a.resident)).map(a=>({name:a.name,resident:a.resident,x:a.x,z:a.z,state:a.state,moving:a.moving,defending:a.defending,health:a.health}));
 const row={at,contract:c,mission:m,guards,localGuards:[...actors.values()].filter(a=>a.kingdom===host.id).map(a=>({name:a.name,resident:a.resident,x:a.x,z:a.z,state:a.state,health:a.health})),hostResources:{wood:host.hero.wood,stone:h.stone,iron:h.survey.iron,treasury:h.economy.treasury,meals:h.meals},hostResidents:h.residents.filter(w=>w.present).map(w=>({id:w.id,name:w.citizen?.name,job:w.job,shift:w.shift,assignedAt:w.assignedAt,guard:w.guard,migration:w.migration})),ledger:h.economy.ledger.filter(e=>e.at>=c.postedAt),raid:h.raid&&{id:h.raid.id,phase:h.raid.phase,report:h.raid.report,lostWood:h.raid.lostWood,lostStone:h.raid.lostStone}};
 const text=JSON.stringify(row);if(text===lastObservation)return;lastObservation=text;
 void appendFile(resolve(dataDirectory,marker+'.events.jsonl'),text+'\n').catch(()=>{});
 console.log('TEST_DEFENCE_JOURNEY',text);
}

export function testDefenceObservationNeeded(p:ReinforcementParty,at:number){
 if(p.id!==defenceTestId||at>=deadline)return false;const d=islandDevelopment(p.hero),c=d.inn?.defence?.contract;if(c?.host!==defenceHostId)return false;const m=d.alliances.reinforcements?.missions.find(m=>m.id===c.mission);return !!m&&(['sent','returning'].includes(m.state)||m.state==='returned'&&at-m.arriveAt<60000);
}
