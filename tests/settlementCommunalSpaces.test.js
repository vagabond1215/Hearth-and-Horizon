import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenDetail} from '../scripts/brasshavenDetailPilot.mjs';
import {deriveUrbanSubdivision,validateUrbanSubdivision} from '../scripts/settlementUrbanSubdivision.mjs';
import {deriveUrbanFunctions} from '../scripts/settlementUrbanFunctions.mjs';
import {deriveCommunalSpaces,validateCommunalSpaces} from '../scripts/settlementCommunalSpaces.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
const detail=generateBrasshavenDetail(read('brasshaven-canonical-constraints.json'),read('brasshaven-service-constraints.json'));
const before=JSON.stringify(detail),control=deriveCommunalSpaces(detail),priority=deriveCommunalSpaces(detail,{policy:'open-space-first'});
const sum=(a,k)=>a.reduce((n,v)=>n+v[k],0);
assert.deepEqual(control.plan,deriveUrbanFunctions(detail).plan);
assert.deepEqual(priority.plan.parcelTargets,control.plan.parcelTargets);
assert.equal(priority.plan.maxDepth,control.plan.maxDepth);
for(const p of [control,priority]){
 assert.equal(validateCommunalSpaces(detail,p),true);
 assert.equal(validateUrbanSubdivision(detail,p.plan),true);
 assert.equal(p.spaces.length,4);
 assert.equal(p.plan.regions.length,45);
 assert.equal(sum(p.spaces,'requestedCells'),79);
 assert.equal(Object.values(p.plan.parcelTargets).reduce((a,b)=>a+b,0),360);
 assert.ok(p.spaces.every(s=>s.requestedCells===s.achievedCells+s.unmetCells&&s.publicAccess===null&&s.actionIds===null&&s.occupants===null&&!s.legalEdge));
 assert.ok(p.spaces.every(s=>{const v=detail.parcels.find(v=>v.id===s.parcelId);return s.cells.includes(v.cell)&&s.approach.routeId===v.access.routeId&&JSON.stringify(s.approach.protectedCells)===JSON.stringify(v.access.protectedCells)}));
 const all=[...p.plan.regions.flatMap(r=>r.cells),...p.plan.interiors.flatMap(r=>r.cells),...p.plan.reserved.map(r=>r.cell)];
 assert.equal(all.length,703);assert.equal(new Set(all).size,703);
 const blocked=new Set([...detail.roadReserveCells,...detail.infrastructureReserveCells,...detail.accessReserveCells]);
 assert.ok(p.plan.regions.every(r=>r.cells.every(i=>!blocked.has(i))));
 const w=detail.spatial.terrain.width;
 for(const r of p.plan.regions){
  const own=new Set(r.cells),seen=new Map([[r.seedCell,0]]),q=[r.seedCell];
  for(let i=0;i<q.length;i++){const a=q[i];for(const b of [a%w>0?a-1:-1,a%w<w-1?a+1:-1,a-w,a+w])if(own.has(b)&&!seen.has(b)){seen.set(b,seen.get(a)+1);q.push(b)}}
  assert.equal(seen.size,own.size);assert.ok(Math.max(...seen.values())<=p.plan.maxDepth);
 }
}
assert.equal(JSON.stringify(detail),before);
assert.deepEqual(priority,deriveCommunalSpaces(detail,{policy:'open-space-first'}));
assert.ok(sum(priority.spaces,'achievedCells')>=sum(control.spaces,'achievedCells'));
const altered=JSON.parse(JSON.stringify(priority));altered.spaces[0].publicAccess=true;
assert.throws(()=>validateCommunalSpaces(detail,altered),/Communal space evidence mismatch/);
assert.throws(()=>deriveUrbanSubdivision(detail,{priorityParcelIds:['invented']}),/Invalid subdivision priority/);
assert.throws(()=>deriveUrbanSubdivision(detail,{priorityParcelIds:[detail.parcels[0].id,detail.parcels[0].id]}),/Invalid subdivision priority/);
assert.throws(()=>deriveCommunalSpaces(detail,{policy:'invented'}),/Unknown communal reservation policy/);
const stats=p=>({spaces:p.spaces.map(s=>({kind:s.kind,requested:s.requestedCells,achieved:s.achievedCells,scope:s.approach.routeScope})),open:sum(p.spaces,'achievedCells'),allocated:sum(p.plan.regions.map(r=>({n:r.cells.length})),'n'),unresolved:sum(p.plan.interiors.map(r=>({n:r.cells.length})),'n'),partial:p.plan.regions.filter(r=>r.unmetCells).length});
console.log(JSON.stringify({control:stats(control),priority:stats(priority)}));
