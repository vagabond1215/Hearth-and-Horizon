import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compareStaging} from '../scripts/ironQuayCandidateComparison.mjs';
test('comparison retains natural and prepared options without selecting a site',()=>{
 const m=JSON.parse(readFileSync(new URL('../docs/map-pilots/iron-quay-staging.json',import.meta.url),'utf8')),before=structuredClone(m),r=compareStaging(m);
 assert.deepEqual(m,before);
 assert.equal(r.canonical,false);
 assert.equal(r.rows.length,m.envelopes.length);
 const east=r.rows.find(e=>e.envelopeId==='staging-1313-1315');
 assert.equal(east.naturalOptions,0);
 assert.equal(east.lowestNominalCut.originCell,1794);
 assert.equal(east.lowestNominalCut.cutM3,584.44);
 assert.equal(r.rows.find(e=>e.envelopeId==='staging-262-68').naturalOptions,5);
 assert.ok(r.alternatives.every(a=>a.status==='unselected'));
});
