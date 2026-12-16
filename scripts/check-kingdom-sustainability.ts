import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {islandDevelopment} from '../shared/island-development';
import {advanceResidents} from '../shared/resident-jobs';
const file=process.argv[2]??'../../outputs/kingdom-sustainability/final/growing-town.json',f=JSON.parse(readFileSync(file,'utf8')),h=structuredClone(f.initial);advanceResidents(h,1800000000000+f.summary.hours*3600000);assert.deepEqual(islandDevelopment(h),islandDevelopment(f.final));assert.equal(h.wood,f.final.wood);assert.equal(h.gold,f.initial.gold);writeFileSync(file.replace('.json','-offline-check.json'),JSON.stringify({hours:f.summary.hours,onlineOfflineIdentical:true,personalGoldUnchanged:true},null,2));console.log('PASS: online and offline kingdoms, timber and personal gold agree.');
