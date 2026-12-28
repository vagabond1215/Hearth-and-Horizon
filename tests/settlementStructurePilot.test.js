import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planStructures} from '../scripts/settlementStructurePilot.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('structure candidates reproduce and preserve open plots and entrances',()=>{
 const m=read('brasshaven-plot-candidates'),f=read('brasshaven-frontage-detail'),before=structuredClone([m,f]),out=planStructures(m,f);
 assert.deepEqual(out,read('brasshaven-structure-candidates'));
 assert.equal(out.structures.length+out.openPlots.length,m.plots.length);
 for(const s of out.structures){
  const p=m.plots.find(p=>p.id===s.plotId),q=f.parcels.find(p=>p.id===s.plotId);
  assert.ok(s.areaM2>0&&s.areaM2<p.areaEnvelopeM2);
  assert.equal(s.legalEdge,false);
  const [a,b]=s.footprint,[x,y]=q.access.doorPoint;
  assert.ok(Math.abs((a[0]+b[0])/2-x)<1e-6&&Math.abs((a[1]+b[1])/2-y)<1e-6);
 }
 assert.deepEqual([m,f],before);
});
