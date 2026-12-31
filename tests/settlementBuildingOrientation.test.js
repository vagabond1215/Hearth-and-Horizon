import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenDetail} from '../scripts/brasshavenDetailPilot.mjs';
import {deriveBuildingOrientation,validateBuildingOrientation} from '../scripts/settlementBuildingOrientation.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
const detail=generateBrasshavenDetail(read('brasshaven-canonical-constraints.json'),read('brasshaven-service-constraints.json'));
const before=JSON.stringify(detail),control=deriveBuildingOrientation(detail,{policy:'axis-control'}),aligned=deriveBuildingOrientation(detail);
for(const plan of [control,aligned]){
 assert.equal(validateBuildingOrientation(detail,plan),true);
 assert.equal(plan.structures.length,24);
 assert.equal(plan.openPlots.length,21);
 assert.equal(plan.interiorGroups.length,2);
 assert.ok(plan.interiorGroups.every(g=>g.attachment===null));
 assert.ok(plan.structures.every(s=>s.occupancy==='unassigned'&&!s.legalEdge&&!s.canonical&&s.entrance.interiorAttachment===null&&s.entrance.physicalOpeningWidthM===null));
 for(const s of plan.structures){
  const p=detail.parcels.find(p=>p.id===s.parcelId);
  assert.deepEqual(s.entrance.sourceApproach,p.access.points);
  assert.deepEqual(s.entrance.point,p.access.doorPoint);
  assert.equal(s.entrance.sourceRouteId,p.access.routeId);
  assert.ok(s.footprint.every(v=>v.every((n,i)=>Math.abs(n-p.access.doorPoint[i])<=.45+1e-6)));
  assert.ok(Math.abs(s.achievedAreaM2-s.requestedAreaM2)<1e-5);
  const a=s.entrance.point,b=p.access.roadPoint,d=b.map((v,i)=>v-a[i]);
  const edge=s.footprint.map((v,i)=>[v,s.footprint[(i+1)%4]]).find(([v,w])=>Math.hypot(...v.map((n,i)=>(n+w[i])/2-a[i]))<1e-6);
  assert.ok(edge);
  const center=s.footprint[0].map((v,i)=>(v+s.footprint[2][i])/2);
  assert.ok(center.reduce((n,v,i)=>n+(v-a[i])*d[i],0)<0);
  if(plan.policy==='approach-aligned')assert.ok(Math.abs(edge[1].reduce((n,v,i)=>n+(v-edge[0][i])*d[i],0))<1e-5);
 }
}
assert.equal(JSON.stringify(detail),before);
assert.deepEqual(deriveBuildingOrientation(detail),aligned);
assert.ok(control.structures.some(s=>s.alignmentErrorDegrees>1));
assert.ok(aligned.structures.every(s=>s.alignmentErrorDegrees===0));
const oblique=control.structures.find(s=>s.alignmentErrorDegrees>1),tight=JSON.parse(JSON.stringify(detail)),p=tight.parcels.find(p=>p.id===oblique.parcelId);
p.polygon=p.footprint.map(v=>[...v]);
const unresolved=deriveBuildingOrientation(tight).structures.find(s=>s.parcelId===p.id);
assert.equal(unresolved.status,'parcel-containment-unresolved');
assert.equal(unresolved.footprint,null);
assert.equal(unresolved.achievedAreaM2,0);
const altered=JSON.parse(JSON.stringify(aligned));altered.structures[0].entrance.interiorAttachment='invented';
assert.throws(()=>validateBuildingOrientation(detail,altered),/Building orientation evidence mismatch/);
const invalid=JSON.parse(JSON.stringify(detail));invalid.parcels.find(p=>p.footprint).footprint[0][0]+=.01;
assert.throws(()=>deriveBuildingOrientation(invalid),/Missing centered entrance wall|Invalid control rectangle|Invalid source entrance geometry/);
const stats=p=>({count:p.structures.length,area:p.structures.reduce((n,s)=>n+s.achievedAreaM2,0),oblique:p.structures.filter(s=>s.alignmentErrorDegrees>1e-6).length,mean:p.structures.reduce((n,s)=>n+s.alignmentErrorDegrees,0)/p.structures.length,max:Math.max(...p.structures.map(s=>s.alignmentErrorDegrees))});
console.log(JSON.stringify({control:stats(control),aligned:stats(aligned),tight:unresolved.parcelId}));
