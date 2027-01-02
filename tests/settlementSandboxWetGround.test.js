import test from 'node:test';
import assert from 'node:assert/strict';
import {screenSandboxWetGround} from '../scripts/settlementSandboxWetGround.mjs';
import {generateSandboxTerrain} from '../scripts/settlementSandboxTerrain.mjs';
test('wet ground screen excludes water and steep or elevated banks',()=>{
 const terrain={width:3,height:2,cells:[{kind:'river',elevation:0,slope:0,moisture:1},{kind:'lowland',elevation:1,slope:2,moisture:.9},{kind:'lowland',elevation:1,slope:0,moisture:.9},{kind:'lowland',elevation:3,slope:0,moisture:.9},{kind:'lowland',elevation:1,slope:6,moisture:.9},{kind:'lowland',elevation:1,slope:0,moisture:.9}]};
 const r=screenSandboxWetGround(terrain,{wetlands:true});
 assert.deepEqual(r.floodCells,[1]);assert.deepEqual(r.wetlandCells,[1]);
 assert.deepEqual(screenSandboxWetGround(terrain).wetlandCells,[]);
});
test('seeded wetland request preserves exclusions and reports unmet features',()=>{
 const config={seed:12,width:32,height:24,cellMeters:10,baseElevationMeters:20,reliefMeters:0,moisture:.9,features:['wetland']};
 const flat=generateSandboxTerrain(config);assert.equal(flat.wetGround.status,'no-feasible-wetland');
 const lake=generateSandboxTerrain({...config,features:['wetland','lake']});
 assert.deepEqual(lake,generateSandboxTerrain({...config,features:['lake','wetland']}));
 assert.ok(lake.wetGround.floodCells.every(i=>lake.cells[i].flood&&lake.cells[i].suitability===0));
 assert.ok(lake.wetGround.wetlandCells.every(i=>lake.cells[i].kind==='wetland'));
});
