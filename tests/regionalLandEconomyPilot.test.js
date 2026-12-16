import test from 'node:test';
import assert from 'node:assert/strict';
import {assessLandUse,assessProduction,demonstrateLandEconomy} from '../scripts/regionalLandEconomyPilot.mjs';
test('farm and ranch potential differ and unknown inputs remain unknown',()=>{
 const d=demonstrateLandEconomy(), pasture=d.land.find(x=>x.id==='dry-pasture');
 assert.equal(pasture.farmPotential,0);assert.ok(pasture.ranchPotential>0);
 assert.equal(d.land.find(x=>x.id==='unassessed').farmPotential,null);
 assert.equal(d.land.find(x=>x.id==='floodplain').ranchPotential,0);
});
test('undeveloped resources produce nothing and bottlenecks constrain output',()=>{
 const d=demonstrateLandEconomy();
 assert.equal(d.sites[0].production,0);assert.equal(d.sites[0].developmentOpportunity,true);
 assert.equal(d.sites[1].production,40);assert.equal(d.sites[2].developmentOpportunity,false);
 assert.ok(d.sites.every(s=>s.grantsItems===false));assert.deepEqual(d,demonstrateLandEconomy());
});