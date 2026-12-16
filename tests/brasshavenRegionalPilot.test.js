import test from 'node:test';
import assert from 'node:assert/strict';
import {generateRegionalCandidate,summarizeRegional} from '../scripts/brasshavenRegionalPilot.mjs';
test('inland candidates preserve north/south orientation and distinct regional stops',()=>{
 for(const variant of ['north-bank','south-bank']){
 const m=generateRegionalCandidate(5905836,variant);
 assert.equal(m.routes.length,5);assert.equal(m.canonical,false);
 assert.ok(m.terrain.cells.every(c=>c.kind!=='sea'));
 assert.ok(m.terrain.cells[m.anchors[4].cell].y<m.terrain.cells[m.anchors[0].cell].y);
 assert.ok(m.terrain.cells[m.southApproach.boundaryCell].y>m.terrain.cells[m.anchors[0].cell].y);
 assert.equal(m.southApproach.routeId,'route-brasshaven-south-redstone-road');
 assert.deepEqual(m.southApproach.coordinate,{x:2,y:4});
 assert.ok(m.caravanStops.every(s=>s.coordinate===null));
 assert.equal(m.waterfront.legalEdge,false);
 assert.equal(m.waterfront.navigation,'not-established');
 }
});
test('reference layout is repeatable and unresolved routes remain explicit',()=>{
 const m=generateRegionalCandidate();assert.deepEqual(summarizeRegional(m),summarizeRegional(generateRegionalCandidate()));
 assert.equal(m.routes.filter(r=>r.status==='development-candidate').length,4);
 assert.equal(m.southApproach.status,'construction-or-relocation-needed');
});
