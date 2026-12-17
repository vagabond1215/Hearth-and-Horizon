import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenApproachCandidate,summarizeApproach,renderApproachComparison} from '../scripts/brasshavenApproachPilot.mjs';
import {inspectCorridor} from '../scripts/engineeredRoadPilot.mjs';
import {roadClasses} from '../scripts/practicalRoadPilot.mjs';
const models=['broad-bench','southern-bend'].map(alignment=>generateBrasshavenApproachCandidate(5905836,alignment));
const pairs=[
 ['brasshaven-market-ring','brasshaven-delvers-ward'],
 ['brasshaven-market-ring','brasshaven-iron-quay'],
 ['brasshaven-market-ring','brasshaven-foundry-hall'],
 ['brasshaven-iron-quay','north-redstone-reach'],
 ['brasshaven-delvers-ward','deepvein-mine'],
];
const dry=c=>c&&c.suitability>0&&!c.flood&&c.slope<22&&!['sea','river','wetland','cliff'].includes(c.kind);
function checkRoad(t,road){
 assert.equal(road.status,'development-candidate');
 if(road.points.length===1){assert.equal(road.length,0);return;}
 const cls=roadClasses[road.roadClass];
 assert.ok(inspectCorridor(t,road.points,{maxGrade:cls.maxGrade,widthMeters:cls.widthMeters,stepMeters:1}));
}
test('Brasshaven alternatives keep all five authored local pairs as dry natural-ground road candidates',()=>{
 for(const m of models){
  assert.equal(m.canonical,false);
  assert.deepEqual(m.routes.map(r=>[r.from,r.to]),pairs);
  assert.equal(m.anchors.length,6);
  assert.equal(new Set(m.anchors.map(a=>a.cell)).size,6);
  assert.ok(m.anchors.every(a=>dry(m.terrain.cells[a.cell])));
  assert.equal(m.anchors[3].kind,'interior-threshold');
  assert.equal(m.anchors[5].kind,'mine-threshold');
  assert.ok(!m.terrain.cells.some(c=>c.kind==='sea'));
  assert.ok(m.terrain.cells[m.anchors[4].cell].y<m.terrain.cells[m.anchors[0].cell].y);
  assert.ok(m.terrain.cells[m.southApproach.boundaryCell].y>m.terrain.cells[m.anchors[0].cell].y);
  assert.ok(m.caravanStops.every(s=>s.coordinate===null));
  for(const r of m.routes){assert.equal(r.legalEdge,false);checkRoad(m.terrain,r);}
 }
});
test('South Quarry candidates explicitly separate deck and ramps from dry road access; no navigation grants',()=>{
 for(const m of models){
  const a=m.southApproach,c=a.crossing,t=m.terrain;
  assert.equal(a.routeId,'route-brasshaven-south-redstone-road');
  assert.equal(a.stopId,'stop-brasshaven-market-south-road');
  assert.deepEqual(a.coordinate,{x:2,y:4});
  assert.equal(a.direct.status,'construction-or-relocation-needed');
  assert.equal(a.status,'explicit-construction-candidate');
  assert.equal(a.legalEdge,false);
  assert.equal(c.legalEdge,false);assert.equal(c.built,false);
  assert.ok(c.screened&&c.headClearance>=2&&c.deckGrade<=15&&c.deckRaiseMeters<=4);
  assert.ok(c.spanCells.some(i=>t.cells[i].kind==='river'));
  assert.ok(c.groundMargin>=-.01);
  for(const ramp of [c.northRamp,c.southRamp]){
   assert.ok(dry(t.cells[ramp.groundCell])&&dry(t.cells[ramp.abutmentCell]));
   assert.ok(ramp.grade<=15&&ramp.minimumGroundMargin>=-.01);
  }
  checkRoad(t,c.northApproach);checkRoad(t,c.southApproach);
  assert.equal(m.waterfront.status,'roadhead-candidate-landing-unresolved');
  checkRoad(t,m.waterfront.approach);
  assert.equal(m.waterfront.navigation,'not-established');
  assert.equal(m.waterfront.floodClearance,'not-established');
  assert.equal(m.waterfront.legalEdge,false);
  assert.equal(t.cells[m.waterfront.waterCell].kind,'river');
  assert.ok(m.land.farmUnknown>0&&m.land.ranchUnknown>0);
  assert.equal(m.land.farmUnknown+m.land.farmExcluded,t.cells.length);
  assert.equal(m.land.ranchUnknown+m.land.ranchExcluded,t.cells.length);
 }
});
test('regional comparison is deterministic and checked-in map and metrics match generation',()=>{
 const summary=models.map(summarizeApproach);
 assert.deepEqual(summarizeApproach(generateBrasshavenApproachCandidate()),summary[0]);
 const file=name=>readFileSync(new URL('../docs/map-pilots/brasshaven-approach-comparison.'+name,import.meta.url),'utf8');
 assert.deepEqual(JSON.parse(file('json')),summary);
 assert.equal(file('svg'),renderApproachComparison(models)+'\n');
});
