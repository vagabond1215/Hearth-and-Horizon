import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {screenExpansion} from '../scripts/settlementExpansion.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../docs/map-pilots/'+p+'.json',import.meta.url),'utf8'));
test('expansion preserves district and protected land',()=>{
 const args=['brasshaven-spatial-projection','brasshaven-frontage-detail','brasshaven-land-use'].map(read),before=structuredClone(args);
 const out=screenExpansion(...args),[sp,f]=args;
 const blocked=new Set([...sp.districts.flatMap(d=>d.cells),...sp.masks.excluded,...sp.masks.reserved,...f.roadReserveCells,...f.infrastructureReserveCells,...f.accessReserveCells]);
 const cells=out.candidates.flatMap(a=>a.groups.flatMap(g=>g.cells));
 assert.ok(cells.length>0);assert.equal(new Set(cells).size,cells.length);assert.ok(cells.every(c=>!blocked.has(c)));assert.equal(out.legalEdge,false);assert.deepEqual(args,before);
 assert.deepEqual(screenExpansion(...args),out);
});

test('retained expansion matches native generator',()=>assert.deepEqual(screenExpansion(...['brasshaven-spatial-projection','brasshaven-frontage-detail','brasshaven-land-use'].map(read)),read('brasshaven-expansion-candidates')));
