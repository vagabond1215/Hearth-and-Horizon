import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nearestRoadPoint,screenStagingAccess} from '../scripts/ironQuayAccessPilot.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p,import.meta.url),'utf8'));
test('nearest point uses continuous segment, not nearest vertex',()=>{
 assert.deepEqual(nearestRoadPoint([3,4],[[0,0],[10,0]]),{point:[3,0],distance:4,segment:0});
 assert.equal(nearestRoadPoint([0,0],[[1,1],[1,1]]),null);
});
test('access diagnostics preserve primary alignment and grant no movement',()=>{
 const m=read('iron-quay-staging.json'),s=read('brasshaven-spatial-projection.json'),before=structuredClone([m,s]),r=screenStagingAccess(m,s);
 assert.deepEqual([m,s],before);
 assert.equal(r.results.length,2);
 assert.ok(r.results.every(e=>e.approaches.length>0&&e.legalEdge===false));
 assert.ok(r.results.flatMap(e=>e.approaches).every(a=>a.legalEdge===false));
});
