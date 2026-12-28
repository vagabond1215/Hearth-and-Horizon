import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {estimateLevelPad,screenEarthworks} from '../scripts/ironQuayEarthworksPilot.mjs';
test('nominal level pad balances sample prism volumes',()=>{
 assert.deepEqual(estimateLevelPad([10,12],10),{targetElevationMeters:11,cutM3:100,fillM3:100,maxCutMeters:1,maxFillMeters:1});
 assert.throws(()=>estimateLevelPad([NaN],10));
});
test('earthworks candidates preserve reserves and remain unresolved',()=>{
 const m=JSON.parse(readFileSync(new URL('../docs/map-pilots/iron-quay-staging.json',import.meta.url),'utf8')),before=structuredClone(m),r=screenEarthworks(m);
 assert.deepEqual(m,before);
 assert.equal(r.canonical,false);
 assert.ok(r.pads.some(p=>p.envelopeId.startsWith('staging-1313-')));
 for(const p of r.pads){
  assert.ok(p.cells.every(c=>m.envelopes.find(e=>e.id===p.envelopeId).cells.includes(c)));
  assert.equal(p.legalEdge,false);
  assert.equal(p.cutM3,p.fillM3);
 }
});
