import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {refineRoadEdges} from '../scripts/settlementBoundaryRefinement.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('road direction refinement is deterministic and only removes area',()=>{
 const n=read('brasshaven-neighborhoods'),s=read('brasshaven-spatial-projection'),before=structuredClone([n,s]);
 const m=refineRoadEdges(n,s);assert.deepEqual(m,read('brasshaven-road-boundaries'));
 for(const a of m.areas){assert.ok(a.areaM2<=a.originalAreaM2);assert.equal(a.legalEdge,false);}
 assert.deepEqual([n,s],before);
});
