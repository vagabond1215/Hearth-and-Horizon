import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stagingEnvelopes,stagingSvg} from '../scripts/ironQuayStagingPilot.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p,import.meta.url),'utf8'));
test('retained staging envelopes reproduce and preserve inputs',()=>{
 const s=read('brasshaven-spatial-projection.json'),f=read('brasshaven-frontage-detail.json'),before=structuredClone([s,f]);
 const m=stagingEnvelopes(s,f);
 assert.deepEqual(m,read('iron-quay-staging.json'));
 assert.deepEqual([s,f],before);
 assert.equal(m.envelopes.length,14);
 assert.equal(m.envelopes.reduce((n,e)=>n+e.cells.length,0),300);
 assert.equal(m.canonical,false);
 assert.equal(stagingSvg(m),readFileSync(new URL('../docs/map-pilots/iron-quay-staging.svg',import.meta.url),'utf8'));
 assert.throws(()=>stagingEnvelopes({...s,terrainSummary:{width:0}},f));
});
