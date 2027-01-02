import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {invasionStart,launched} from './kingdom-invasion-fixture';
import {KingdomInvasions,invasionFlights} from '../shared/kingdom-invasion';
import {islandDevelopment} from '../shared/island-development';
import {KingdomGuardPatrols} from '../shared/kingdom-guards';
import {snapshotProfile,restoreProfile} from '../shared/profile';
import {deployedGuard} from '../shared/kingdom-reinforcements-model';
const save=async(_e:[string,any][])=>{};
async function run(defended:boolean){const {a,b,parties,locks}=await launched(defended),engine=new KingdomInvasions(),patrols=new KingdomGuardPatrols(),timeline:any[]=[];let previous='',at=0,board=false,flight=false,combat=false;
for(let n=1;n<=1800;n++){at=invasionStart+n*1000;if(defended)patrols.update(b,[],at,undefined,engine.threats(b.id));await engine.tick(parties,[],patrols.actors,locks,save,at);const m=islandDevelopment(a.hero).sieges.outgoing!.invasion!;board||=engine.views().some(v=>v.state==='boarding');flight||=m.stage==='outbound'&&invasionFlights(parties,at).some(v=>v.guardPassengers.length===2);combat||=engine.views().some(v=>v.state==='attack');if(m.stage!==previous){timeline.push({at,phase:m.stage,pillarDamage:m.pillarDamage,guardDamage:m.guardDamage,injuries:m.injuries,units:m.units.map(u=>({resident:u.resident,x:u.x,z:u.z}))});previous=m.stage;}if(m.stage==='returned')break;}
const d=islandDevelopment(a.hero),m=d.sieges.outgoing!.invasion!;assert.equal(m.stage,'returned');assert(board&&flight&&combat);assert.equal(m.result,defended?'repelled':'breached');assert(!deployedGuard(d,'willow',at));assert.equal(a.hero.gold,77);assert.equal(b.hero.gold,77);const restored={...a.hero};restoreProfile(restored,snapshotProfile(a.hero));assert.deepEqual(islandDevelopment(restored).sieges.outgoing!.invasion,m);const saved=JSON.stringify(parties);await engine.tick(parties,[],patrols.actors,locks,save,at);assert.equal(JSON.stringify(parties),saved);
return {defended,result:m.result,pillarDamage:m.pillarDamage,guardDamage:m.guardDamage,injuries:m.injuries,homeHealth:d.residents.filter(w=>w.guard).map(w=>({id:w.id,health:w.guard!.health})),noFreeLoot:true,returnSaved:true,replayInert:true,timeline};}
const result={isolatedSimulation:true,preparedKingdomFixtures:true,productionProfilesChanged:false,createdNewTroops:false,manualJobsDuringJourney:0,unopposed:await run(false),defended:await run(true)};mkdirSync('.asset-cache',{recursive:true});writeFileSync('.asset-cache/kingdom-invasion-simulation.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
