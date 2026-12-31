import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {getPointOfInterest} from '../js/text/data/pointsOfInterest.js';
import {getNpcScheduleByPoiId} from '../js/text/data/npcSchedules.js';
import {ruralEvaluationMatrix,urbanEvaluationMatrix} from '../scripts/settlementEvaluationMatrix.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
const rural=ruralEvaluationMatrix();
assert.equal(rural.pairs.length,18);
assert.equal(new Set(rural.pairs.map(p=>[p.seed,p.alignment,p.scale].join(':'))).size,18);
for(const p of rural.pairs){
 assert.deepEqual(p.control.requested,p.frontage.requested);
 assert.equal(p.control.eligibleCells,p.frontage.eligibleCells);
 for(const a of [p.control,p.frontage]){
  assert.equal(a.achievedPopulation,null);
  assert.equal(a.assignedFields,0);
  assert.equal(a.lots,a.achieved.coreLots+a.achieved.outerLots);
  assert.equal(a.fields+a.unmetFields,a.requested.fields);
  assert.ok(a.reachableFields<=a.fields&&a.directLots<=a.lots&&a.directFields<=a.fields&&a.achievedParcelCells<=a.requestedParcelCells);
 }
}
assert.deepEqual(rural.byScale.map(v=>[v.control.lots,v.frontage.lots]),[[48,48],[204,204],[468,468]]);
assert.deepEqual(rural.byScale.map(v=>[v.control.directLots,v.frontage.directLots]),[[32,48],[91,166],[144,379]]);
assert.deepEqual(rural.byScale.map(v=>[v.control.accessCells,v.frontage.accessCells]),[[47,1],[225,76],[655,217]]);
assert.deepEqual(rural.byScale.map(v=>[v.control.fields,v.frontage.fields]),[[18,18],[43,44],[34,32]]);
assert.deepEqual(rural.byScale.map(v=>[v.control.achievedParcelCells,v.frontage.achievedParcelCells]),[[185,183],[848,822],[1504,1607]]);
assert.deepEqual(rural.byScale.map(v=>[v.control.meanNearestMeters,v.frontage.meanNearestMeters]),[[96.67,79.44],[54.42,38.86],[62.65,43.75]]);
const loss=rural.pairs.find(p=>p.seed===2026&&p.alignment==='broad-bench'&&p.scale==='town');
assert.equal(loss.control.fields,6);assert.equal(loss.frontage.fields,4);
assert.equal(rural.coverage.coastal.status,'unsupported');assert.equal(rural.coverage.coastal.metrics,null);
assert.ok(rural.coverage.missingApproach.unresolved.includes('missing-approaches'));
assert.ok(rural.coverage.missingApproach.unresolved.includes('no-supported-crossing'));
assert.equal(rural.coverage.unknownMode.unresolved.filter(k=>k==='unresolved-approach').length,2);
const canonical=read('brasshaven-canonical-constraints.json'),services=read('brasshaven-service-constraints.json');
const ids=canonical.pois.map(p=>p.id),source={poiRecords:ids.map(getPointOfInterest),schedules:ids.map(getNpcScheduleByPoiId).filter(Boolean)};
const before=JSON.stringify([canonical,services,source]),urban=urbanEvaluationMatrix(canonical,services,source);
assert.equal(urban.coverage.distinctAuthoredSettlements,1);
assert.deepEqual(urban.cases.map(c=>c.metrics.district.parcels),[45,44,47]);
assert.deepEqual(urban.cases.map(c=>c.functionBudgetMatch),[true,true,false]);
assert.deepEqual(urban.cases.map(c=>[c.metrics.uniform.requested,c.metrics.functional.requested]),[[360,360],[352,352],[376,373]]);
assert.deepEqual(urban.cases.map(c=>[c.metrics.sector.components,c.metrics.district.components]),[[35,7],[37,6],[36,7]]);
assert.deepEqual(urban.cases.map(c=>c.metrics.circulation.scoped),[10,15,10]);
assert.deepEqual(urban.cases.map(c=>[c.structuralRows[0].openM2,c.structuralRows[1].openM2]),[[3000,3500],[3600,4400],[2700,3300]]);
for(const c of urban.cases){
 assert.equal(c.context.groups,10);assert.equal(c.context.pois,19);assert.equal(c.context.unattachedGroups,2);
 assert.equal(c.metrics.circulation.raw,91);assert.equal(c.metrics.circulation.pairs,91);
 assert.ok(c.structuralRows.every(r=>r.owned===0&&r.modeledInteriors===0&&r.unresolvedFootprints===0));
 assert.ok(c.structuralRows.filter(r=>r.orientation==='approach-aligned').every(r=>r.meanErrorDegrees===0));
 assert.equal(c.structuralRows[0].footprintM2,c.structuralRows[2].footprintM2);
 assert.equal(c.canonical,false);assert.equal(c.legalEdge,false);
}
assert.equal(JSON.stringify([canonical,services,source]),before);
