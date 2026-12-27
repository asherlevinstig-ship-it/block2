import {prepareTestInn,testInnMigration,testInnId,configureTestInnRehearsal} from './test-inn-preview';
import {prepareHallGrowthTrial,hallGrowthTrialId,prepareHallGrowthSupplier,hallGrowthSupplierId} from './hall-growth-trial';
import {prepareTestRaidReport} from './test-raid-report';
import {retryTestMarketDay,prepareTestTailorMarket} from './test-market-day-preview';
import {applyHuntingLodgeDemo,applyHuntingLodgeBatchDemo} from './hunting-lodge-demo';
import {applyTestTailorDelivery,applyTestTailorTrial} from './test-tailor-delivery';
import {correctTestTailorWages,prepareTestTailor,prepareTestGrainRecovery,prepareTestCookhouse,supplyTestMeadow,supplyTestWillow,testTownhouseIsland} from './test-townhouse-preview';
import type {SavedProfile} from '../shared/profile';
import {islandDevelopment} from '../shared/island-development';
import {readCombatLoot} from '../shared/combat-loot';
import {planFoodworksPreview} from '../shared/steward-building-upgrades';
import {createHash} from 'node:crypto';
import {readFile,writeFile,mkdir} from 'node:fs/promises';import {resolve} from 'node:path';
import {dataDirectory} from './data-directory';import {kingdomProfiles,saveProfile} from './profiles';import {prebuildTown,prepareFoodworksPreview,prepareStarterFoodworksPreview,startFoodworksPreview} from '../shared/town-preview';
const target='c7d1ce10681c964f4558f9b0';
const publicId=(key:string)=>createHash('sha256').update('kingdom:'+key).digest('hex').slice(0,24);
/** One user-requested saved island, once. Exact public identity, no name matching. */
async function applyPreview(migration:string,prepare:(profile:SavedProfile,at:number)=>{profile:SavedProfile;added:string[]},kingdomId=target){const done=resolve(dataDirectory,migration+'.done.json');try{await readFile(done);return;}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}const match=kingdomProfiles().find(([key])=>publicId(key)===kingdomId);if(!match)return;const [key,profile]=match,at=Date.now(),result=prepare(profile,at);await mkdir(dataDirectory,{recursive:true});try{await writeFile(resolve(dataDirectory,migration+'.backup.json'),JSON.stringify({key,profile}),{flag:'wx'});}catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;}await saveProfile(key,result.profile);await writeFile(done,JSON.stringify({id:kingdomId,at,added:result.added}));console.log('KINGDOM_TOWN_PREVIEW',JSON.stringify({id:kingdomId,added:result.added}));}

export async function applyLevinTownPreview(){
 await applyPreview('hall-growth-live-trial-20261226',prepareHallGrowthTrial,hallGrowthTrialId);
 await applyPreview('hall-growth-live-supplier-20261226',prepareHallGrowthSupplier,hallGrowthSupplierId);
 await applyPreview('levin-town-preview-20261211',prebuildTown);
 await applyPreview('levin-foodworks-preview-20261217',prepareFoodworksPreview);
 await applyPreview('levin-foodworks-start-20261217',startWaitingFoodworks);
 await applyPreview('test-town-foodworks-20261217',(profile,at)=>{
  const prepared=prepareStarterFoodworksPreview(profile,at);
  const started=startWaitingFoodworks(prepared.profile,at);
  return {profile:started.profile,added:[...prepared.added,...started.added]};
 },'218c61e66f18a5b0788f24f6');

 await applyPreview('test-meadow-stone-20261218',supplyTestMeadow,testTownhouseIsland);
 await applyPreview('test-willow-stone-20261218',supplyTestWillow,testTownhouseIsland);
 await applyPreview('test-cookhouse-quarry-20261218',prepareTestCookhouse,testTownhouseIsland);
 await applyPreview('test-grain-recovery-20261219',prepareTestGrainRecovery,testTownhouseIsland);
 await applyPreview('test-tailor-trade-20261219',prepareTestTailor,testTownhouseIsland);
 await applyTestTailorDelivery();
 await applyPreview('test-tailor-wage-correction-20261219',correctTestTailorWages,testTownhouseIsland);
 await applyTestTailorTrial();
 await applyHuntingLodgeDemo();
 await applyHuntingLodgeBatchDemo();
 await applyPreview('test-raid-report-20261225-v4',prepareTestRaidReport,testTownhouseIsland);
 await applyPreview('test-market-day-reserve-retry-20261225',retryTestMarketDay,testTownhouseIsland);
 await applyPreview('test-market-day-tailor-rehearsal-20261225',prepareTestTailorMarket,testTownhouseIsland);
 await applyPreview('test-market-day-reserved-cloaks-20261225',prepareTestTailorMarket,testTownhouseIsland);
 await applyPreview(testInnMigration,prepareTestInn,testInnId);
 await configureTestInnRehearsal();
}

export function armLevinFoodworksPreview(key:string,hero:{wood:number;combatLoot?:string},at=Date.now()){
 return publicId(key)===target&&startFoodworksPreview(hero,at);
}

function startWaitingFoodworks<T extends Record<string,any>>(profile:T,at:number){
 const hero={...profile,wood:Number(profile.wood)||0,combatLoot:typeof profile.combatLoot==='string'?profile.combatLoot:undefined};
 if(!startFoodworksPreview(hero,at))return {profile,added:[]};
 const d=islandDevelopment(hero);
 d.steward.foodworksDemoAt=at;
 d.steward.nextAt=at;
 const started=planFoodworksPreview(d,at);
 const loot=readCombatLoot(hero.combatLoot);
 loot.island=d;
 return {profile:{...profile,wood:hero.wood,combatLoot:JSON.stringify(loot)},added:started?['town:mill']:[]};
}
