import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {islandDevelopment} from '../shared/island-development';
import {advanceResidents} from '../shared/resident-jobs';
import {projectComplete} from '../shared/island-planning';
const dir=process.argv[2]??'../../outputs/fresh-kingdom/final',checks=[];
for(const biome of ['meadow','dryland','woodland','highland']){const f=JSON.parse(readFileSync(dir+'/'+biome+'.json','utf8')),s=f.summary;assert.equal(s.assumptions.prebuiltServices,0);assert.equal(s.assumptions.topUps,0);assert.equal(s.population,9);assert.equal(s.homes,3);assert.equal(s.arrearsMinutes,0);assert.equal(s.hungryMinutes,0);assert.equal(s.minHouseholdFood,100);assert(s.minTreasury>=20);const d=islandDevelopment(f.final);for(const id of ['vegetable-patch','airship-dock','kitchen'])assert(d.projects.some(p=>p.id===id&&projectComplete(p)),biome+' missing '+id);const h=structuredClone(f.initial),end=islandDevelopment(h).economy.startedAt+s.hours*3600000;advanceResidents(h,end);assert.deepEqual(islandDevelopment(h),d,biome+' offline state');assert.equal(h.wood,f.final.wood);assert.equal(h.gold,f.initial.gold);const before=structuredClone(h);advanceResidents(h,end);assert.deepEqual(islandDevelopment(h),islandDevelopment(before));assert.equal(h.wood,before.wood);checks.push({biome,hours:s.hours,population:s.population,treasury:s.treasury,onlineOfflineIdentical:true,replaySafe:true});console.log('PASS',JSON.stringify(checks.at(-1)));}
writeFileSync(dir+'/checks.json',JSON.stringify(checks,null,2));
