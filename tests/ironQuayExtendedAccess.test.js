import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rampRun,extendedAccess} from '../scripts/ironQuayExtendedAccess.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p,import.meta.url),'utf8'));
test('ramp run uses percent grade and absolute rise',()=>{
 assert.equal(rampRun(-2.4,8),30);
 assert.throws(()=>rampRun(1,0));
});
test('extended entrances retain unresolved authority',()=>{
 const m=read('iron-quay-staging.json'),s=read('brasshaven-spatial-projection.json'),before=structuredClone([m,s]),r=extendedAccess(m,s);
 assert.deepEqual([m,s],before);
 assert.ok(r.results.every(e=>e.extensions.length>0));
 assert.ok(r.results.flatMap(e=>e.extensions).every(a=>a.runMeters>10&&a.legalEdge===false));
 assert.ok(r.results.find(e=>e.stage==='prepared').extensions.some(a=>a.turns.every(t=>t.points)&&a.ramp));
});
