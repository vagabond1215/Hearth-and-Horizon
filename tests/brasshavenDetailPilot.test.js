import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenDetail,validateBrasshavenDetail,summarizeBrasshavenDetail,renderBrasshavenDetail} from '../scripts/brasshavenDetailPilot.mjs';
const read=n=>readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8');
const canonical=JSON.parse(read('brasshaven-canonical-constraints.json')),services=JSON.parse(read('brasshaven-service-constraints.json'));
const m=generateBrasshavenDetail(canonical,services);
test('Brasshaven frontage parcels preserve exclusive sectors, infrastructure and foot access reserves',()=>{
 assert.equal(validateBrasshavenDetail(m),true);
 assert.equal(m.canonical,false);
 assert.equal(m.parcels.length,45);
 assert.equal(m.parcels.filter(p=>p.footprint).length,24);
 assert.equal(m.parcels.filter(p=>!p.footprint).length,21);
 const occupied=new Set(m.parcels.map(p=>p.cell));assert.equal(occupied.size,m.parcels.length);
 for(const i of [...m.roadReserveCells,...m.infrastructureReserveCells,...m.accessReserveCells])assert.ok(!occupied.has(i));
 for(const p of m.parcels){
  assert.equal(p.legalEdge,false);assert.equal(p.access.legalEdge,false);
  assert.equal(p.construction,'unbuilt-candidate');assert.equal(p.occupancy,'unassigned');
  assert.ok(p.access.lengthMeters>0&&p.access.lengthMeters<=30&&p.access.maxGrade<=28);
  assert.ok(p.access.protectedCells.every(i=>!occupied.has(i)));
 }
 assert.ok(m.junctions.length===3&&m.junctions.every(j=>!j.legalEdge&&j.status.includes('unresolved')));
 for(const kind of ['market-open-space','industrial-yard','freight-staging-yard','threshold-forecourt'])assert.ok(m.parcels.some(p=>p.kind===kind&&p.footprint===null));
});
test('all existing POIs keep shared canonical addresses; interiors, facilities and transport are not relocated',()=>{
 assert.equal(m.groups.length,10);assert.equal(m.unresolved.length,0);
 assert.equal(m.groups.filter(g=>g.parcelId!==null).length,8);
 assert.deepEqual(m.groups.flatMap(g=>g.poiIds).sort(),canonical.pois.map(p=>p.id).sort());
 for(const p of canonical.pois){const g=m.groups.find(g=>g.poiIds.includes(p.id));assert.equal(g.placeId,p.placeId);assert.deepEqual(g.coordinate,p.coordinate);assert.equal(g.legalEdge,false);}
 const interior=m.groups.filter(g=>g.placeId==='brasshaven-foundry-hall');
 assert.equal(interior.length,2);assert.equal(interior.flatMap(g=>g.poiIds).length,4);
 assert.ok(interior.every(g=>g.parcelId===null&&g.originalApproach.cell===null));
 for(const f of services.facilities)assert.ok(m.groups.find(g=>g.poiIds.includes(f.poiId)).facilityIds.includes(f.id));
 assert.equal(m.spatial.stops.filter(s=>s.placement===null).length,2);
 assert.ok(m.groups.some(g=>g.poiIds.length===4));
 assert.ok(m.groups.some(g=>g.poiIds.includes('poi-bastok-mines-zeruhn-gate')&&m.parcels.find(p=>p.id===g.parcelId).kind==='threshold-forecourt'));
});
test('frontage validator rejects moved road endpoint and occupied reservation',()=>{
 const bad=structuredClone(m);bad.parcels[0].access.roadPoint=[0,0];assert.throws(()=>validateBrasshavenDetail(bad),/Invalid access endpoints/);
 const occupied=structuredClone(m);occupied.infrastructureReserveCells.push(occupied.parcels[0].cell);assert.throws(()=>validateBrasshavenDetail(occupied),/Invalid parcel occupation/);
});
test('frontage and parcel exports reproduce deterministically',()=>{
 const summary=summarizeBrasshavenDetail(m);
 assert.deepEqual(summarizeBrasshavenDetail(generateBrasshavenDetail(canonical,services)),summary);
 assert.deepEqual(JSON.parse(read('brasshaven-frontage-detail.json')),summary);
 assert.equal(read('brasshaven-frontage-detail.svg'),renderBrasshavenDetail(m)+'\n');
});
