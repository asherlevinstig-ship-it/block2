import {mkdirSync,writeFileSync} from 'node:fs';
import {readIslandDevelopment,islandDevelopment,cottageBuilt} from '../shared/island-development';
import {generateIslandResources} from '../shared/island-resources';
import {advanceResidents} from '../shared/resident-jobs';
import {startResidentEconomy} from '../shared/resident-economy';
import {startKingdomEnterprise} from '../shared/kingdom-enterprise';
import {startHouseholdPopulation,kingdomPopulation} from '../shared/kingdom-population';
import {startVisitorCommerce} from '../shared/capital-visitors';
import {startResidentSchedules} from '../shared/resident-schedules';
import {startResidentProfiles} from '../shared/resident-profiles';
import {fulfilFoundingOrder,foundingOrder} from '../shared/kingdom-founding-income';
import {projectComplete} from '../shared/island-planning';
const out=process.env.SKYREACH_FRESH_OUTPUT??'../../outputs/fresh-kingdom',hours=Number(process.env.SKYREACH_FRESH_HOURS??8),start=1800000000000;mkdirSync(out,{recursive:true});
const cases=new Map<string,number>();for(let seed=1;seed<100;seed++){const r=generateIslandResources(seed);if(!cases.has(r.biome))cases.set(r.biome,seed);if(cases.size===4)break;}
const summaries=[];
for(const [biome,seed]of cases){if(process.env.SKYREACH_FRESH_BIOME&&process.env.SKYREACH_FRESH_BIOME!==biome)continue;
 const d=readIslandDevelopment();d.resources=generateIslandResources(seed);d.hall={wood:30,builtAt:start-60000,tier:1,upgradedAt:0};d.kingdom={...d.kingdom,startedAt:start,lastAt:start,nextArrivalAt:start+300000,homeArrivalAt:start-120000,namedAt:start-90000,reputation:50,founding:{version:1,bits:7,ack:false,paused:false,opening:{ack:true,deliveryAt:start-30000}}};d.steward={...d.steward,enabled:true,initializedAt:start,nextAt:start,reserve:20};
 for(let i=0;i<8;i++){d.residents[i].present=i===0;Object.assign(d.residents[i],{assignedAt:start,lastAt:start,foodAt:start,hunger:100,rest:100,happiness:70});if(i===0){d.cottages[i].wood=20;d.cottages[i].builtAt=start-60000;d.residents[i].jobXP.wood=1;}}
 const h={name:'Fresh Founder',...foundingOrder.point,wood:30,gold:0,health:100,rideMode:'off',castAt:0,woodcutTree:'',combatLoot:JSON.stringify({version:1,island:d})};startResidentEconomy(h,start);const order=fulfilFoundingOrder(h,start);if(!order.ok)throw Error(order.message);startKingdomEnterprise(h,start);startHouseholdPopulation(h,start);startVisitorCommerce(h,start);startResidentSchedules(h,start);startResidentProfiles(h,start);
 const initial=structuredClone(h),samples:any[]=[],milestones:Record<string,number>={};let minTreasury=90,hungryMinutes=0,arrearsMinutes=0,emptyStockMinutes=0,minHunger=100,minHouseholdFood=100,firstIssue:any;
 const ticks=hours*120;for(let tick=1;tick<=ticks;tick++){const at=start+tick*30000;advanceResidents(h,at);const s=islandDevelopment(h),present=s.residents.filter((w,i)=>w.present&&cottageBuilt(s.cottages[i])),pop=kingdomPopulation(s),hunger=Math.min(...present.map(w=>w.hunger)),debt=s.residents.reduce((n,w)=>n+w.arrears,0),activeFood=s.projects.some(p=>p.id==='kitchen'&&projectComplete(p));minTreasury=Math.min(minTreasury,s.economy.treasury);if(activeFood){minHunger=Math.min(minHunger,hunger);if(hunger<=35)hungryMinutes+=.5;if(!s.meals&&!s.bread)emptyStockMinutes+=.5;}if(debt)arrearsMinutes+=.5;const living=s.population.living?.at(-1);if(living)minHouseholdFood=Math.min(minHouseholdFood,living.food);
 for(const p of s.projects)if(projectComplete(p)&&!milestones[p.id]){milestones[p.id]=(p.builtAt-start)/60000;console.log(biome,'BUILT',p.id,milestones[p.id]);}if(s.survey.found.includes('quarry')&&!milestones.quarry)milestones.quarry=(at-start)/60000;for(let i=1;i<8;i++)if(s.residents[i].present&&!milestones['resident:'+i])milestones['resident:'+i]=(at-start)/60000;
 const row={minute:tick/2,population:pop.total,named:present.length,homes:s.cottages.filter(cottageBuilt).length,treasury:s.economy.treasury,wages:s.economy.wagesPaid,debt,wood:h.wood,stone:s.stone,meals:s.meals,vegetables:s.vegetables,hunger,householdFood:living?.food,jobs:present.map(w=>w.id+':'+w.job),pending:s.projects.filter(p=>!projectComplete(p)).map(p=>({id:p.id,wood:p.wood,stone:p.stone})),status:s.steward.status};if(!firstIssue&&(hunger<=35||debt||s.economy.treasury<20))firstIssue=row;if(tick%20===0||tick===ticks)samples.push(row);
 }
 const final=islandDevelopment(h),summary={biome,seed,hours,assumptions:{firstHallAndHomeBuilt:true,firstDeliveryAcknowledged:true,initialFunding:'Actual one-time 30 timber for 90 gold founding order',startingTimber:0,startingStone:0,startingMeals:0,inspectedDeposits:0,prebuiltServices:0,playerActionsAfterStart:0,topUps:0},milestones,population:kingdomPopulation(final).total,homes:final.cottages.filter(cottageBuilt).length,treasury:final.economy.treasury,minTreasury,wages:final.economy.wagesPaid,hungryMinutes,arrearsMinutes,emptyStockMinutes,minHunger,minHouseholdFood,firstIssue,last:samples.at(-1)};writeFileSync(out+'/'+biome+'.json',JSON.stringify({summary,initial,final:h,samples},null,2));summaries.push(summary);console.log('RESULT',JSON.stringify(summary));
}
writeFileSync(out+'/summary.json',JSON.stringify(summaries,null,2));
