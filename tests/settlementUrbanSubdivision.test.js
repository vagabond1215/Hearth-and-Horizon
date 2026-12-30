import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generateBrasshavenDetail} from '../scripts/brasshavenDetailPilot.mjs';
import {deriveUrbanBlocks} from '../scripts/settlementUrbanBlocks.mjs';
import {deriveUrbanSubdivision,validateUrbanSubdivision} from '../scripts/settlementUrbanSubdivision.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+n,import.meta.url),'utf8'));
const detail=generateBrasshavenDetail(read('brasshaven-canonical-constraints.json'),read('brasshaven-service-constraints.json'));
const before=JSON.stringify(detail),parent=deriveUrbanBlocks(detail);
const expected=parent.blocks.flatMap(b=>b.cells).sort((a,b)=>a-b);
const blocked=new Set([...detail.roadReserveCells,...detail.infrastructureReserveCells,...detail.accessReserveCells]);
const owner=new Map(detail.spatial.districts.flatMap(d=>d.cells.map(i=>[i,d.id])));
const rows=[];
for(const [maxCells,maxDepth] of [[1,0],[8,2],[16,3],[24,4]]){
 const p=deriveUrbanSubdivision(detail,{maxCells,maxDepth});
 assert.equal(validateUrbanSubdivision(detail,p),true);
 const coverage=[...p.regions.flatMap(v=>v.cells),...p.interiors.flatMap(v=>v.cells),...p.reserved.map(v=>v.cell)].sort((a,b)=>a-b);
 assert.deepEqual(coverage,expected);
 assert.equal(new Set(coverage).size,coverage.length);
 assert.equal(p.regions.length,detail.parcels.length);
 assert.ok(p.regions.every(v=>v.cells.length<=maxCells&&v.cells.includes(v.seedCell)&&v.unmetCells===maxCells-v.cells.length));
 assert.ok(p.regions.every(v=>v.cells.every(i=>!blocked.has(i)&&owner.get(i)===v.districtId)));
 assert.ok(p.interiors.every(v=>v.cells.every(i=>!blocked.has(i)&&owner.get(i)===v.districtId)));
 assert.ok(p.regions.every(v=>detail.parcels.some(a=>a.id===v.seedParcelId&&a.cell===v.seedCell&&a.access.routeId===v.sourceRouteId)));
 assert.ok(p.reserved.every(v=>detail.accessReserveCells.includes(v.cell)&&v.propertyIds.every(id=>detail.parcels.find(a=>a.id===id).access.protectedCells.includes(v.cell))));
 assert.ok([...p.regions,...p.interiors].every(v=>!v.canonical&&!v.legalEdge));
 const w=detail.spatial.terrain.width;
 for(const v of [...p.regions,...p.interiors]){
  const root=v.seedCell??v.cells[0],cells=new Set(v.cells),seen=new Map([[root,0]]),q=[root];
  for(let k=0;k<q.length;k++){const i=q[k];for(const j of [i%w>0?i-1:-1,i%w<w-1?i+1:-1,i-w,i+w])if(cells.has(j)&&!seen.has(j)){seen.set(j,seen.get(i)+1);q.push(j)}}
  assert.equal(seen.size,cells.size);
  if(v.seedCell!==undefined)assert.ok(Math.max(...seen.values())<=maxDepth);
 }
 assert.equal(JSON.stringify(detail),before);
 rows.push({maxCells,maxDepth,regions:p.regions.length,allocated:p.regions.reduce((n,v)=>n+v.cells.length,0),partial:p.regions.filter(v=>v.unmetCells).length,interiors:p.interiors.length,interiorCells:p.interiors.reduce((n,v)=>n+v.cells.length,0),largestInterior:Math.max(0,...p.interiors.map(v=>v.cells.length)),reserved:p.reserved.length,shared:p.reserved.filter(v=>v.propertyIds.length>1).length});
}
const plan=deriveUrbanSubdivision(detail);
assert.deepEqual(deriveUrbanSubdivision(detail),plan);
assert.ok(rows[2].allocated>rows[0].allocated&&rows[2].interiorCells>0);
const tampered=JSON.parse(JSON.stringify(plan));tampered.regions[0].sourceRouteId='invented';
assert.throws(()=>validateUrbanSubdivision(detail,tampered),/Urban subdivision evidence mismatch/);
const consumed=JSON.parse(JSON.stringify(plan));consumed.regions[0].cells.push(detail.accessReserveCells[0]);
assert.ok(detail.accessReserveCells.length>0);
assert.throws(()=>validateUrbanSubdivision(detail,consumed),/Urban subdivision evidence mismatch/);
assert.throws(()=>deriveUrbanSubdivision(detail,{maxCells:0}),/Invalid subdivision limits/);
// Place an additional reservation on an actual eligible unoccupied cell,
// and verify it stays out of all regions and unresolved interiors.
const synthetic=JSON.parse(JSON.stringify(detail)),cell=plan.interiors[0].cells[0];
synthetic.accessReserveCells.push(cell);
const protectedPlan=deriveUrbanSubdivision(synthetic);
assert.ok(protectedPlan.reserved.some(v=>v.cell===cell));
assert.ok([...protectedPlan.regions,...protectedPlan.interiors].every(v=>!v.cells.includes(cell)));
console.log(JSON.stringify({rows,sourceAccess:detail.accessReserveCells.length}));
