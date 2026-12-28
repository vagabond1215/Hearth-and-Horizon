import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {planPlots} from '../scripts/settlementPlotPilot.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('plot envelopes preserve reservations, avoid overlap and protect staging',()=>{
 const s=read('brasshaven-spatial-projection'),f=read('brasshaven-frontage-detail'),t=read('iron-quay-staging'),before=structuredClone([s,f,t]);
 const m=planPlots(s,f,t),cells=m.plots.flatMap(p=>p.cells),protectedCells=new Set(t.envelopes.flatMap(e=>e.cells));
 assert.deepEqual(m,read('brasshaven-plot-candidates'));
 assert.equal(new Set(cells).size,cells.length);
 assert.ok(m.plots.every(p=>p.cells.includes(f.parcels.find(q=>q.id===p.id).cell)&&p.legalEdge===false));
 assert.ok(cells.every(c=>!protectedCells.has(c)));
 assert.deepEqual([s,f,t],before);
});
