import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {localConnections} from '../scripts/settlementLocalConnections.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('local connection screening reproduces candidate without legal access',()=>{const args=['brasshaven-spatial-projection','brasshaven-frontage-detail','brasshaven-expansion-candidates'].map(read),before=structuredClone(args);const out=localConnections(...args);assert.deepEqual(out,read('brasshaven-local-connections'));assert.equal(out.groups.length,2);for(const g of out.groups)assert.equal(g.legalEdge,false);assert.deepEqual(args,before);});
