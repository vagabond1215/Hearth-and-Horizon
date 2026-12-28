import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {allocateNeighborhoods} from '../scripts/settlementNeighborhoodAllocation.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('allocation reproduces candidate and respects district preferences',()=>{
 const args=['brasshaven-neighborhoods','brasshaven-spatial-projection','brasshaven-frontage-detail','brasshaven-land-use'].map(read),before=structuredClone(args);
 const m=allocateNeighborhoods(...args);
 assert.deepEqual(m,read('brasshaven-neighborhood-allocation'));
 for(const a of m.areas){const source=args[0].areas.find(p=>p.id===a.id);assert.ok(a.primary===null||[source.primaryPreference,...source.secondaryPreferences].includes(a.primary));assert.equal(a.legalEdge,false);}
 assert.deepEqual(args,before);
});
