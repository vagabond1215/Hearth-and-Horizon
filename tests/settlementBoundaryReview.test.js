import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewBoundaries} from '../scripts/settlementBoundaryReview.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('boundary provenance reproduces source edges without claiming exact features',()=>{
 const args=['brasshaven-neighborhoods','brasshaven-spatial-projection','brasshaven-frontage-detail','iron-quay-staging','brasshaven-land-use','brasshaven-road-boundaries'].map(read);
 const before=structuredClone(args),m=reviewBoundaries(...args);
 assert.deepEqual(m,read('brasshaven-boundary-provenance'));
 assert.equal(m.featureStatus.riverbank,'unresolved');
 assert.deepEqual(args,before);
});
