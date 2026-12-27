import {snapshotProfile,type SavedProfile} from '../shared/profile';
import {islandDevelopment} from '../shared/island-development';
import {placementReason,planIslandBuilding} from '../shared/island-planning';
import {innMerchantAction,innMerchantPose} from '../shared/inn-merchant';
import {innVisitorKind} from '../shared/inn-visitor-opportunities';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {dataDirectory} from './data-directory';

export const testInnId='218c61e66f18a5b0788f24f6',testInnMigration='test-inn-blueprint-20261226';
let expiresAt=0;
let blueprintChecked=false;
const phases=new Set<string>();
/** Exact, backed-up Test setup. Supplies, jobs and philosophy are never granted or overwritten. */
export function prepareTestInn(profile:SavedProfile,at:number){
 const original={...profile},hero={...profile,x:8,z:704,wood:Number(profile.wood)||0,combatLoot:typeof profile.combatLoot==='string'?profile.combatLoot:undefined},d=islandDevelopment(hero);
 if(d.projects.some(p=>p.id==='inn'))return {profile,added:['Existing Inn preserved.']};
 if(hero.wood<60||d.stone<30)throw Error('Test needs its own 60 timber and 30 stone before the Inn rehearsal.');
 const points=Array.from({length:41},(_,i)=>-40+i*2).flatMap(x=>Array.from({length:43},(_,i)=>({x,z:660+i*2})));
 const sites=points.flatMap(p=>[0,1,2,3].map(rotation=>({...p,rotation}))).sort((a,b)=>Math.hypot(a.x+28,a.z-701)-Math.hypot(b.x+28,b.z-701));
 const site=sites.find(p=>!placementReason(d,'inn',p.x,p.z,p.rotation));
 if(!site)throw Error('No valid Inn site beside Test’s Dock.');
 const result=planIslandBuilding(hero,{id:'inn',...site},at);if(!result.ok)throw Error(result.message);
 return {profile:{...original,wood:hero.wood,combatLoot:hero.combatLoot},added:['Inn blueprint at '+site.x+','+site.z+' · Existing supplies only · Steward assigns all jobs.']};
}
/** Rehearsal authority expires; no public command or reusable owner credential is introduced. */
export async function configureTestInnRehearsal(){
 try{const r=JSON.parse(await readFile(resolve(dataDirectory,testInnMigration+'.done.json'),'utf8'));if(r.id===testInnId&&Number.isSafeInteger(r.at))expiresAt=r.at+2*60*60000;}catch{}
}
export function testInnRehearsalAllowed(id:string,at:number,online:boolean){return id===testInnId&&!online&&at<expiresAt;}
/** Rolling deployment can let the retiring process save an older profile after startup.
 * Reconcile once against the active room, under the same expiring Test-only authority. */
export function ensureTestInnBlueprint(h:{wood:number;combatLoot?:string},id:string,at:number,online:boolean){
 if(blueprintChecked||!testInnRehearsalAllowed(id,at,online))return false;
 blueprintChecked=true;if(islandDevelopment(h).projects.some(p=>p.id==='inn'))return false;
 try{const r=prepareTestInn(snapshotProfile(h),at);h.combatLoot=r.profile.combatLoot as string;h.wood=Number(r.profile.wood);console.log('TEST_INN_BLUEPRINT_RECONCILED',JSON.stringify({at,added:r.added}));return true;}
 catch(e){console.log('TEST_INN_BLUEPRINT_BLOCKED',JSON.stringify({at,message:(e as Error).message}));return false;}
}
/** A headless owner test at the actual visitor position, through the same offer validation.
 * Only the combat book returns to the owner; player position/activity/gold never change. */
export function advanceTestInnRehearsal(h:{combatLoot?:string},id:string,at:number,online:boolean){
 if(!testInnRehearsalAllowed(id,at,online))return false;
 const d=islandDevelopment(h),v=d.inn?.merchant;if(!v)return false;
 const phase=at<v.landAt?'approach':at<v.offerAt?'walking':at<v.leaveAt?'at-inn':'returning';
 const pose=innMerchantPose(v,at),key=v.startedAt+':'+phase;
 if(!phases.has(key)){phases.add(key);console.log('TEST_INN_REHEARSAL',JSON.stringify({at,phase,kind:innVisitorKind(v),card:v.card,startedAt:v.startedAt,pose,outcome:v.outcome}));}
 if(innVisitorKind(v)!=='veteran'||v.outcome!=='offered'||at<v.offerAt+5000||at>=v.leaveAt)return false;
 const actor={x:pose.x,z:pose.z,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:h.combatLoot};
 const before={treasury:d.economy.treasury,potions:d.potions},payload={action:'buy',visit:v.startedAt};
 const result=innMerchantAction(actor,payload,at);
 if(!result.ok){if(!phases.has('blocked:'+result.message)){phases.add('blocked:'+result.message);console.log('TEST_INN_REHEARSAL_BLOCKED',JSON.stringify({at,...result}));}return false;}
 const after=islandDevelopment(actor),saved=actor.combatLoot,replay=innMerchantAction(actor,payload,at+1);
 if(replay.ok||actor.combatLoot!==saved)throw Error('Test Inn offer replay changed saved state.');
 h.combatLoot=saved;
 console.log('TEST_INN_REHEARSAL_PURCHASE',JSON.stringify({at,result,before,after:{treasury:after.economy.treasury,potions:after.potions},replayRejected:!replay.ok,kind:innVisitorKind(v),card:v.card}));return true;
}
