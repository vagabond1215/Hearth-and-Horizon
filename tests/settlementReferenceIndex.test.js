import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildReferenceIndex,validateReferenceIndex} from '../scripts/settlementReferenceIndex.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p,import.meta.url),'utf8'));
const fixture=()=>read('brasshaven-reference-index.json');
test('reference index reproduces retained candidate without mutating inputs',()=>{
 const s=read('brasshaven-spatial-projection.json'),f=read('brasshaven-frontage-detail.json'),before=structuredClone([s,f]),expected=fixture();
 assert.deepEqual(buildReferenceIndex(s,f,expected),expected);
 assert.deepEqual([s,f],before);
});
test('reference index rejects broken road, duplicate address and authority grant',()=>{
 for(const mutate of [m=>m.entrances[0].roadId='missing',m=>m.addresses.push(m.addresses[0]),m=>m.plots[0].legalEdge=true]){
  const m=fixture();mutate(m);assert.throws(()=>validateReferenceIndex(m));
 }
});
