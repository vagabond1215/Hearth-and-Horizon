import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {screenStaging} from '../scripts/ironQuayYardScreen.mjs';
test('yard screening uses conditioned Broad Bench and preserves envelopes',()=>{
 const m=JSON.parse(readFileSync(new URL('../docs/map-pilots/iron-quay-staging.json',import.meta.url),'utf8'));
 const before=structuredClone(m),r=screenStaging(m);
 assert.deepEqual(m,before);
 assert.equal(r.results.length,m.envelopes.length);
 assert.equal(r.canonical,false);
 for(const e of r.results){
  const source=m.envelopes.find(s=>s.id===e.id);
  assert.equal(e.dryCells+e.rejectedCells,source.cells.length);
  for(const s of e.squares){assert.equal(s.cells.length,9);assert.ok(s.cells.every(c=>source.cells.includes(c)));}
 }
 assert.deepEqual(screenStaging(m),r);
 assert.throws(()=>screenStaging({...m,alignment:'southern-bend'}));
});

test('eight percent grade excludes steep office envelopes and retains northern options',()=>{
 const m=JSON.parse(readFileSync(new URL('../docs/map-pilots/iron-quay-staging.json',import.meta.url),'utf8'));
 const r=screenStaging(m),count=id=>r.results.find(e=>e.id===id).squares.filter(s=>s.frontageContact).length;
 assert.equal(count('staging-1313-1309'),0);
 assert.equal(count('staging-1313-1315'),0);
 assert.equal(count('staging-262-68'),5);
 assert.equal(count('staging-3033-3225'),1);
 assert.equal(r.assumptions.maxGradePercent,8);
});
