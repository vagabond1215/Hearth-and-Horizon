import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {junctionTurns,screenJunctions} from '../scripts/ironQuayJunctionPilot.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p,import.meta.url),'utf8'));
test('fillets require tangent space on both legs',()=>{
 assert.ok(junctionTurns([[0,0],[10,0]],[5,5],10,12).every(t=>t.points));
 assert.ok(junctionTurns([[0,0],[10,0]],[5,.5],10,12).every(t=>!t.points));
});
test('junction diagnostics preserve source geometry and grant no access',()=>{
 const args=[read('iron-quay-staging.json'),read('brasshaven-spatial-projection.json'),read('brasshaven-frontage-detail.json')],before=structuredClone(args);
 const r=screenJunctions(...args);
 assert.deepEqual(args,before);
 assert.equal(r.canonical,false);
 assert.equal(r.results.length,2);
 assert.ok(r.results.flatMap(e=>e.approaches).flatMap(a=>a.turns).every(t=>t.legalEdge===false));
});
