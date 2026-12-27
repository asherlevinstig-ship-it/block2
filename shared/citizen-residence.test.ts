import test from 'node:test';
import assert from 'node:assert/strict';
import {readIslandDevelopment} from './island-development';
import {homeHasSpace,reservedHomeSpaces} from './citizen-residence';
test('household reservations leave a place for the named cottage resident',()=>{
 const d=readIslandDevelopment();d.cottages[3].wood=20;d.cottages[3].builtAt=1;d.residents[3].present=false;
 assert.equal(reservedHomeSpaces(d,'brook'),1);
 d.population.worldArrivals=[{uid:'a',home:'brook'},{uid:'b',home:'brook'}] as any;
 assert.equal(homeHasSpace(d,'brook'),false);
 assert.equal(homeHasSpace(d,'brook','resident:brook'),true);
 const before=JSON.stringify(d.population.worldArrivals);
 d.population.worldArrivals!.push({uid:'c',home:'brook'} as any);
 assert.equal(homeHasSpace(d,'brook','resident:brook'),false);
 assert.equal(homeHasSpace(d,'brook','a'),true);
 assert.equal(JSON.stringify(d.population.worldArrivals!.slice(0,2)),before);
 d.population.worldArrivals=[];d.residents[3].present=true;
 assert.equal(reservedHomeSpaces(d,'brook'),0);
});
