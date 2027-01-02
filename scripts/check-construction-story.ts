import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync} from 'node:fs';
import {readIslandDevelopment,islandDevelopment} from '../shared/island-development';
import {advanceResidents} from '../shared/resident-jobs';
import {syncHouseholdCitizens} from '../shared/household-citizens';
import {constructionSites} from '../shared/construction';
import {constructionStory} from '../shared/construction-story';
import {settlerAirship,settlerStage,householdUnpackPose} from '../shared/household-settlement';
function makeTown(now:number){const d=readIslandDevelopment();d.hall={wood:30,builtAt:1,tier:1,upgradedAt:0};Object.assign(d.kingdom,{homeArrivalAt:1,namedAt:1,startedAt:now,lastAt:now,nextArrivalAt:now+300000,reputation:80});Object.assign(d.steward,{enabled:true,initializedAt:now,nextAt:now,reserve:20});Object.assign(d.economy,{startedAt:now,nextPayAt:now+300000,treasury:1000});d.meals=50;d.stone=30;for(let i=0;i<8;i++){d.residents[i].present=i<2;if(i<2){d.cottages[i].wood=20;d.cottages[i].builtAt=1;Object.assign(d.residents[i],{job:'rest',assignedAt:now,lastAt:now,foodAt:now,hunger:100,rest:100,happiness:80});}}return d;}
const at=10000000,d=makeTown(at);d.hall.tier=2;d.kingdom.reputation=90;d.population.happiness=80;d.population.startedAt=d.population.lastAt=at;d.meals=50;d.vegetables=100;d.projects=[{id:'kitchen',x:-34,z:686,rotation:0,wood:25,stone:12,builtAt:1,placedAt:1},{id:'airship-dock',x:-28,z:701,rotation:0,wood:30,stone:12,builtAt:1,placedAt:1},{id:'vegetable-patch',x:-40,z:701,rotation:0,wood:12,stone:4,builtAt:1,placedAt:1}];syncHouseholdCitizens(d,{home:'willow',names:['Ada','Ben'],at:at-1000});syncHouseholdCitizens(d,{home:'meadow',names:['Cal','Di'],at:at-1000});const h={x:8,z:704,wood:0,gold:77,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};
const timeline:any[]=[];let previous='',chosen=0,built=0,delivery=false,crew=false,airship=false,walking=false,unpacking=false,homeward=false,finished=0;
for(let n=1;n<=120;n++){
 const now=at+n*30000;advanceResidents(h,now);const state=islandDevelopment(h),site=constructionSites(h).find(s=>s.id==='cottage:sunrise');if(!site)continue;
 const story=constructionStory(state,site,h.wood,now);chosen||=story.chosenAt;built||=site.builtAt;delivery||=site.wood>0&&site.wood<site.needWood;crew||=story.crew.length>0;
 const v=state.population.visit;if(v?.home==='sunrise'){
  airship||=!!settlerAirship(v,now);walking||=!!settlerStage(state,v,now)?.moving;
  if(v.outcome==='accepted'){homeward||=!!settlerStage(state,v,v.endAt-20000)?.moving;unpacking||=householdUnpackPose(v,v.endAt-5000)?.motion==='Interact';}
 }
 const key=JSON.stringify([story.status,site.wood,story.names]);if(key!==previous){timeline.push({at:now,site:site.id,status:story.status,timber:site.wood,crew:story.crew.map(c=>c.name),names:story.names});previous=key;}
 if(v?.home==='sunrise'&&v.outcome==='accepted'&&now>=v.endAt&&story.status==='Moved in'&&state.population.citizens?.filter(c=>c.home==='sunrise').length===2){finished=now;break;}
}
assert(chosen&&built&&delivery&&crew&&airship&&walking&&homeward&&unpacking&&finished,'Choice, actual work, ferry, homeward walk and move-in must all occur');
const end=islandDevelopment(h),v=end.population.visit!;assert(built>=chosen&&v.startAt>=built&&v.decideAt>=v.startAt);assert.equal(h.gold,77);assert(end.economy.wagesPaid>0);assert.equal(end.residents.reduce((n,w)=>n+w.arrears,0),0);
const saved=h.combatLoot;advanceResidents(h,finished);assert.equal(h.combatLoot,saved);
const result={isolatedSimulation:true,initialTownFixture:true,productionProfilesChanged:false,manualPlacements:0,manualJobAssignments:0,grantsDuringRun:0,chosenAt:chosen,builtAt:built,householdVisitAt:v.startAt,householdAcceptedAt:v.decideAt,movedInAt:finished,household:end.population.citizens!.filter(c=>c.home==='sunrise').map(c=>c.name),wagesPaid:end.economy.wagesPaid,arrears:0,delivery,crew,airship,walking,homeward,unpacking,replayInert:true,timeline};
mkdirSync('.asset-cache',{recursive:true});writeFileSync('.asset-cache/construction-story-loop.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
