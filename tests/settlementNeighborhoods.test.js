import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {outline,neighborhoods} from '../scripts/settlementNeighborhoods.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
const area=r=>r.slice(1).reduce((a,p,i)=>a+(r[i][0]*p[1]-p[0]*r[i][1])/2,0);
test('outline preserves L shape and hole area',()=>{
 assert.equal(outline([0,1,3],3,10).reduce((a,r)=>a+area(r),0),300);
 const rings=outline([0,1,2,3,5,6,7,8],3,10);
 assert.equal(rings.length,2);assert.equal(rings.reduce((a,r)=>a+area(r),0),800);
});
test('neighborhood envelopes reproduce candidate and preserve area',()=>{
 const m=neighborhoods(...['brasshaven-spatial-projection','brasshaven-frontage-detail','brasshaven-land-use','iron-quay-staging'].map(read));
 assert.deepEqual(m,read('brasshaven-neighborhoods'));
 const cells=m.areas.flatMap(a=>a.cells);assert.equal(new Set(cells).size,cells.length);
 for(const a of m.areas)assert.equal(a.rings.reduce((v,r)=>v+area(r),0),a.areaM2);
});
