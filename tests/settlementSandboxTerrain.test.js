import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSandboxTerrain} from '../scripts/settlementSandboxTerrain.mjs';
const config={seed:12,width:32,height:24,cellMeters:10,baseElevationMeters:20,reliefMeters:30,moisture:.5};
test('sandbox terrain is deterministic and responds to seed and relief',()=>{
 const a=generateSandboxTerrain(config);
 assert.deepEqual(a,generateSandboxTerrain(config));
 assert.notDeepEqual(a.cells,generateSandboxTerrain({...config,seed:13}).cells);
 assert.equal(a.cells.length,768);assert.equal(a.canonical,false);
 assert.ok(generateSandboxTerrain({...config,reliefMeters:0}).cells.every(c=>c.slope===0));
 assert.ok(a.cells.every(c=>c.moisture>=0&&c.moisture<=1));
});
test('coastal terrain excludes water and provisional flood cells',()=>{
 const a=generateSandboxTerrain({...config,coast:true});
 assert.ok(a.cells.some(c=>c.kind==='sea'));assert.ok(a.cells.some(c=>c.suitability>0));
 assert.ok(a.cells.filter(c=>c.kind==='sea'||c.flood||c.slope>=22).every(c=>c.suitability===0));
 assert.equal(a.diagnostics.hydrology,'unresolved');
 assert.throws(()=>generateSandboxTerrain({...config,width:129}),/Invalid/);
});
