import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {dataDirectory} from './data-directory';
import {snapshotProfile} from '../shared/profile';
import {islandDevelopment,islandHall} from '../shared/island-development';
import {applyAllianceAction} from '../shared/kingdom-alliances';
import {mutuallyAllied} from '../shared/kingdom-alliance-model';
import {defenceContractAction} from '../shared/inn-defence';
import type {ReinforcementParty} from '../shared/kingdom-reinforcements';
export const defenceTestId='218c61e66f18a5b0788f24f6',defenceHostId='07d908ab7a0505f06a6b5d0b';
const marker='test-defence-rehearsal-20261227',deadline=Date.UTC(2026,11,27,17),local={x:islandHall.board.x,z:islandHall.board.z};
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
   if(contract){note('Existing finished contract preserved; rehearsal will not overwrite it.');finished=true;return;}
   const actor={...host,hero:{...snapshotProfile(host.hero),combatLoot:host.hero.combatLoot,health:host.hero.health,rideMode:'off',castAt:0,woodcutTree:''}};
   const result=await defenceContractAction(actor,undefined,{action:'post'},local,locks,save,at);if(result.ok)host.hero.combatLoot=actor.hero.combatLoot;note(result.message);return;
  }
  if(contract.state==='posted'){
   const actor={...donor,hero:{...snapshotProfile(donor.hero),combatLoot:donor.hero.combatLoot,health:donor.hero.health,rideMode:'off',castAt:0,woodcutTree:''}};
   const result=await defenceContractAction(actor,host,{action:'accept',id:contract.id},local,locks,save,at);if(result.ok)donor.hero.combatLoot=actor.hero.combatLoot;note(result.message);if(!result.ok)return;
  }
  const c=islandDevelopment(donor.hero).inn?.defence?.contract;
  if(c?.host===host.id&&['accepted','deployed'].includes(c.state)){await writeFile(resolve(dataDirectory,marker+'.done.json'),JSON.stringify({id:donor.id,host:host.id,at,contract:c.id}));finished=true;note('Funded contract accepted. Normal raid, guard, payroll and transport clocks own the rest.');}
 }catch(e){note('Setup retry: '+(e as Error).message);}
}
