import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenDetail} from '../scripts/brasshavenDetailPilot.mjs';
import {getPointOfInterest} from '../js/text/data/pointsOfInterest.js';
import {getNpcScheduleByPoiId} from '../js/text/data/npcSchedules.js';
import {derivePropertyRelationships,validatePropertyRelationships} from '../scripts/settlementPropertyRelationships.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
const detail=generateBrasshavenDetail(read('brasshaven-canonical-constraints.json'),read('brasshaven-service-constraints.json'));
const ids=detail.groups.flatMap(g=>g.poiIds),source={poiRecords:ids.map(getPointOfInterest),schedules:ids.map(getNpcScheduleByPoiId).filter(Boolean)};
const before=JSON.stringify(detail),sourceBefore=JSON.stringify(source),rows=[];
for(const orientation of ['axis-control','approach-aligned'])for(const reservation of ['equal-rounds','open-space-first']){
 const p=derivePropertyRelationships(detail,source,{orientation,reservation});
 assert.equal(validatePropertyRelationships(detail,source,p),true);
 assert.equal(p.properties.length,45);
 assert.equal(p.contextGroups.length,10);
 assert.equal(p.contextGroups.flatMap(g=>g.contacts).length,19);
 assert.equal(p.unattachedContextGroupIds.length,2);
 assert.equal(p.properties.filter(v=>v.structure).length,24);
 assert.equal(p.properties.filter(v=>v.openFunction).length,4);
 assert.equal(p.properties.filter(v=>v.classification==='authored-address-building-candidate').length,7);
 assert.equal(p.properties.filter(v=>v.classification==='unassigned-building-shell').length,17);
 assert.equal(p.properties.filter(v=>v.classification==='unassigned-open-land').length,17);
 assert.equal(p.properties.filter(v=>v.contextGroupId).length,8);
 assert.equal(new Set(p.properties.filter(v=>v.contextGroupId).map(v=>v.contextGroupId)).size,8);
 assert.ok(p.properties.every(v=>v.ownerId===null&&v.occupancy==='unassigned'&&v.interiorAttachment===null&&v.interiorModel===null&&v.publicAccess===null&&!v.canonical&&!v.legalEdge));
 assert.ok(p.contextGroups.filter(g=>p.unattachedContextGroupIds.includes(g.id)).every(g=>g.parcelId===null&&g.interiorAttachment===null));
 const cells=[...p.properties.flatMap(v=>v.reservation.cells),...p.unresolvedLand.flatMap(v=>v.cells),...p.reservedLand.map(v=>v.cell)];
 assert.equal(cells.length,703);assert.equal(new Set(cells).size,703);
 for(const v of p.properties){
  const q=detail.parcels.find(q=>q.id===v.parcelId);
  assert.ok(v.reservation.cells.includes(q.cell));
  assert.deepEqual(v.approach.protectedCells,q.access.protectedCells);
  assert.equal(v.approach.routeId,q.access.routeId);
  assert.equal(v.contextGroupId,q.groupId);
  if(v.structure){assert.deepEqual(v.structure.entrancePoint,q.access.doorPoint);assert.equal(v.structure.physicalOpeningWidthM,null);}
  assert.ok(Math.abs(v.remainingEnvelopeM2+(v.structure?.areaM2??0)-v.reservation.areaM2)<1e-6);
 }
 rows.push({orientation,reservation,properties:p.properties.length,allocated:p.properties.reduce((n,v)=>n+v.reservation.areaM2,0),footprint:p.properties.reduce((n,v)=>n+(v.structure?.areaM2??0),0),partial:p.properties.filter(v=>v.reservation.unmetCells).length,unresolved:p.unresolvedLand.reduce((n,v)=>n+v.areaM2,0)});
}
const plan=derivePropertyRelationships(detail,source);
assert.deepEqual(derivePropertyRelationships(detail,source),plan);
assert.equal(JSON.stringify(detail),before);assert.equal(JSON.stringify(source),sourceBefore);
const tight=JSON.parse(JSON.stringify(detail)),q=tight.parcels.find(q=>q.id==='parcel-3015');q.polygon=q.footprint.map(v=>[...v]);
const limited=derivePropertyRelationships(tight,source,{orientation:'approach-aligned'}).properties.find(v=>v.parcelId===q.id);
assert.equal(limited.structure.status,'parcel-containment-unresolved');assert.equal(limited.structure.footprint,null);assert.equal(limited.contextGroupId,q.groupId);
const forged=JSON.parse(JSON.stringify(plan));forged.properties[0].ownerId='invented';
assert.throws(()=>validatePropertyRelationships(detail,source,forged),/Property relationship evidence mismatch/);
const attached=JSON.parse(JSON.stringify(plan));attached.properties[0].interiorAttachment='invented';
assert.throws(()=>validatePropertyRelationships(detail,source,attached),/Property relationship evidence mismatch/);
assert.throws(()=>derivePropertyRelationships(detail,{...source,poiRecords:source.poiRecords.slice(1)}),/Missing or mismatched POI context/);
console.log(JSON.stringify(rows));
