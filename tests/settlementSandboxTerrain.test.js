import test from 'node:test';
import assert from 'node:assert/strict';
import {generateSandboxTerrain} from '../scripts/settlementSandboxTerrain.mjs';
const config={seed:12,width:32,height:24,cellMeters:10,baseElevationMeters:20,reliefMeters:30,moisture:.5};
test('buildability agrees with the published slope at the rounded exclusion boundary',()=>{
 const t=generateSandboxTerrain({...config,seed:0,width:96,height:96,baseElevationMeters:500,reliefMeters:220});
 assert.ok(t.cells.some(c=>c.slope===22));
 assert.ok(t.cells.every(c=>c.slope<22||c.suitability===0));
 assert.equal(t.diagnostics.buildableAreaM2,t.cells.filter(c=>c.slope<22&&c.suitability>0&&!c.flood).length*100);
});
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
 assert.equal(a.diagnostics.hydrology,'candidate-drainage-only');
 assert.throws(()=>generateSandboxTerrain({...config,width:129}),/Invalid/);
});

test('compatible features compose deterministically and lake cells are unavailable',()=>{
 const input={...config,features:['coast','hills','valley','lake']};
 const a=generateSandboxTerrain(input);
 assert.deepEqual(a,generateSandboxTerrain({...input,features:[...input.features].reverse()}));
 assert.ok(a.cells.some(c=>c.kind==='lake'));assert.ok(a.cells.some(c=>c.kind==='sea'));
 assert.ok(a.cells.filter(c=>c.kind==='lake'||c.kind==='sea'||c.flood).every(c=>c.suitability===0));
 assert.notDeepEqual(a.cells,generateSandboxTerrain({...config,features:['coast','lake']}).cells);
 assert.throws(()=>generateSandboxTerrain({...config,features:['delta']}),/Unsupported/);
 assert.throws(()=>generateSandboxTerrain({...config,features:['lake','lake']}),/Unsupported/);
});

test('river request reports connected candidates or explicit infeasibility',()=>{
 const a=generateSandboxTerrain({...config,features:['river','coast'],minimumCatchmentCells:3});
 assert.ok(a.rivers.cells.length>0);
 assert.ok(a.rivers.cells.every(i=>a.cells[i].kind==='river'&&a.cells[i].suitability===0));
 assert.ok(a.rivers.cells.every(i=>['water','boundary-unresolved'].includes(a.drainage.terminals[a.drainage.outlet[i]])));
 const flat=generateSandboxTerrain({...config,reliefMeters:0,features:['river']});
 assert.equal(flat.rivers.status,'no-feasible-channel');
 assert.deepEqual(flat.rivers.cells,[]);
});
