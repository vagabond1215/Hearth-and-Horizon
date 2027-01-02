import test from 'node:test';
import assert from 'node:assert/strict';
import {composeSandboxBiomes} from '../scripts/settlementSandboxBiomes.mjs';
import {generateSandboxTerrain} from '../scripts/settlementSandboxTerrain.mjs';
test('compatible weighted biomes preserve geography and replay',()=>{
 const config={seed:12,width:16,height:16,cellMeters:10,baseElevationMeters:20,reliefMeters:0,moisture:.6};
 const a=generateSandboxTerrain({...config,biomeConfig:{temperatureC:15,weights:{grassland:1,'temperate-forest':1}}});
 assert.deepEqual(a.cells,generateSandboxTerrain(config).cells);
 assert.ok(a.biomes.metrics.every(m=>m.cells>0));
 assert.deepEqual(a,generateSandboxTerrain({...config,biomeConfig:{temperatureC:15,weights:{'temperate-forest':1,grassland:1}}}));
 assert.equal(a.biomes.unclassifiedCells,0);
});
test('incompatible biome is unmet rather than forced',()=>{
 const t={seed:1,width:2,cellMeters:10,cells:[{kind:'lowland',elevation:10,moisture:.6},{kind:'lake',elevation:0,moisture:1}]};
 const a=composeSandboxBiomes(t,{temperatureC:15,weights:{tundra:1}});
 assert.equal(a.metrics[0].status,'unmet');assert.equal(a.unclassifiedCells,1);assert.deepEqual(a.cover,[null,null]);
 assert.throws(()=>composeSandboxBiomes(t,{temperatureC:15,weights:{unknown:1}}),/Invalid/);
});

test('coherent patches preserve quotas on uniformly compatible terrain',()=>{
 const terrain={seed:19,width:24,cellMeters:10,cells:Array.from({length:576},()=>({kind:'lowland',elevation:20,moisture:.6}))};
 const a=composeSandboxBiomes(terrain,{temperatureC:15,weights:{grassland:1,'temperate-forest':1}});
 assert.ok(a.metrics.every(m=>m.cells===288&&m.eligibility.eligibleCells===576));
 assert.ok(a.coherence.matchingShare>.7);
 const b=composeSandboxBiomes(terrain,{temperatureC:15,weights:{tundra:1}});
 assert.equal(b.metrics[0].eligibility.temperature,576);
 assert.equal(b.metrics[0].eligibility.eligibleCells,0);
 assert.equal(b.metrics[0].shortfallCells,576);
});
