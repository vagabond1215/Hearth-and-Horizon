import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {screen} from '../scripts/settlementLocalConnectionRevision.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('revised corridors preserve protected samples',()=>{const args=['brasshaven-spatial-projection','brasshaven-frontage-detail','brasshaven-expansion-candidates','brasshaven-neighborhoods','iron-quay-staging'].map(read);const before=structuredClone(args),out=screen(...args);assert.deepEqual(out,read('brasshaven-local-connection-revision'));const [s,f,e,n,st]=args;const blocked=new Set([...s.masks.excluded,...s.masks.reserved,...f.infrastructureReserveCells,...f.accessReserveCells,...f.parcels.map(p=>p.cell),...st.envelopes.flatMap(a=>a.cells)]);for(const g of out.groups){assert.ok(g.path.every(c=>!blocked.has(c)));assert.equal(g.legalEdge,false);if(g.path.length)assert.ok(f.roadReserveCells.includes(g.path.at(-1)));}assert.deepEqual(args,before);});
