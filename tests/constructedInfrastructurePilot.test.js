import test from 'node:test';
import assert from 'node:assert/strict';
import {infrastructureCandidate,selectInfrastructure,demonstrateInfrastructure} from '../scripts/constructedInfrastructurePilot.mjs';
const fixture=()=>demonstrateInfrastructure();
test('scenario selection respects demand, capital, technology and economic return',()=>{
 const {scenarios:s}=fixture();
 assert.equal(s.outpost.selected,'pack');
 assert.equal(s.quarry.selected,'incline');
 assert.equal(s.pedestrian.selected,'steps');
 assert.equal(s.unprofitable.selected,null);
 assert.deepEqual(fixture(),fixture());
});
test('physical infrastructure is not a legal edge and land works cannot carry traffic',()=>{
 const {candidates}=fixture();
 assert.ok(candidates.every(c=>c.legalEdge===false));
 assert.ok(candidates.filter(c=>c.landWork).every(c=>c.modes.length===0));
 assert.ok(candidates.find(c=>c.id==='vertical').geometryFeasible);
 assert.equal(candidates.find(c=>c.id==='vertical').geometry.grade,null);
});
test('vertical geometry and terrain feasibility are independently checked',()=>{
 const v=fixture().candidates.find(c=>c.id==='vertical');
 const bad=infrastructureCandidate({...v,to:{...v.to,x:100},terrainFeasible:true});
 assert.equal(bad.geometryFeasible,false);
 assert.equal(bad.terrainFeasible,false);
 const unknown=infrastructureCandidate({...v,terrainFeasible:false});
 assert.equal(unknown.terrainFeasible,false);
});
test('freight cannot use pedestrian steps or land works',()=>{
 const {candidates}=fixture();
 const s=selectInfrastructure({mode:'freight',demand:10,years:5,budget:10000,technologies:['masonry'],marginPerUnit:100,candidates:candidates.filter(c=>c.id==='steps'||c.landWork)});
 assert.equal(s.selected,null);
 assert.equal(s.results.length,0);
});
